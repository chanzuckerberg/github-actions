import { createSign } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

// ---- Parsing ----------------------------------------------------------------

export type RepositoryGroup = {
  owner: string;
  repositories: string[];
};

export type MintedToken = {
  owner: string;
  tokenPath: string;
};

// GitHub logins: alphanumeric or single hyphens, no leading/trailing hyphen,
// at most 39 characters.
const OWNER_PATTERN = /^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const REPOSITORY_PATTERN = /^[A-Za-z0-9_.-]+$/;

// groupPrivateRepositories parses the comma/newline-delimited input into one
// group per owner. Bare names inherit defaultOwner; owners are lowercased
// because GitHub logins are case-insensitive. Groups are sorted by owner so
// the action's outputs are deterministic.
export function groupPrivateRepositories(input: string, defaultOwner: string): RepositoryGroup[] {
  const byOwner = new Map<string, string[]>();

  input.split(/[,\n]/).forEach((raw) => {
    const entry = raw.trim();
    if (!entry) {
      return;
    }

    let owner = defaultOwner.toLowerCase();
    let repository = entry;
    if (entry.includes('/')) {
      const match = /^([^/]+)\/([^/]+)$/.exec(entry);
      if (!match) {
        throw new Error(`private repository must be a name or owner/name slug: ${entry}`);
      }
      owner = match[1].toLowerCase();
      [, , repository] = match;
    }

    if (!OWNER_PATTERN.test(owner)) {
      throw new Error(`invalid GitHub repository owner: ${owner}`);
    }
    if (!REPOSITORY_PATTERN.test(repository) || repository === '.' || repository === '..' || repository.length > 100) {
      throw new Error(`invalid private repository: ${entry}`);
    }

    const repositories = byOwner.get(owner) ?? [];
    repositories.push(repository);
    byOwner.set(owner, repositories);
  });

  if (byOwner.size === 0) {
    throw new Error('private_repositories did not contain a repository');
  }

  return [...byOwner.keys()].sort().map((owner) => ({
    owner,
    repositories: byOwner.get(owner) as string[],
  }));
}

// ---- GitHub App JWT -----------------------------------------------------------

// createAppJwt signs a GitHub App JWT (RS256) in memory. iat is backdated 60s
// for clock drift and exp is 9 minutes out, within GitHub's 10-minute cap.
export function createAppJwt(appId: string, privateKey: string, nowSeconds: number): string {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    iat: nowSeconds - 60,
    exp: nowSeconds + 540,
    iss: appId,
  })).toString('base64url');
  const unsigned = `${header}.${payload}`;
  const signature = createSign('RSA-SHA256')
    .update(unsigned)
    .sign(privateKey.replace(/\\n/g, '\n'), 'base64url');
  return `${unsigned}.${signature}`;
}

// ---- Minting ------------------------------------------------------------------

export type MintTokensOptions = {
  apiUrl: string;
  appId: string;
  privateKey: string;
  runnerTemp: string;
  fetchFn?: typeof fetch;
  writeFile?: (filePath: string, content: string) => void;
  // Called after every successful mint with the tokens minted so far, so a
  // caller persisting this (e.g. into action state for a post step) always
  // knows about every live token even if a later mint fails.
  saveState?: (minted: MintedToken[]) => void;
  setSecret?: (value: string) => void;
  nowSeconds?: () => number;
};

function defaultWriteFile(filePath: string, content: string): void {
  fs.writeFileSync(filePath, content, { mode: 0o600 });
}

async function apiJson(
  fetchFn: typeof fetch,
  url: string,
  jwt: string,
  init: RequestInit = {},
): Promise<Record<string, unknown>> {
  const response = await fetchFn(url, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${jwt}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub API request to ${url} failed with HTTP ${response.status}`);
  }
  return response.json() as Promise<Record<string, unknown>>;
}

// mintTokens mints one contents-read installation token per owner and writes
// each to runnerTemp/private_repositories_github_token_<owner>. Returns the
// newline-separated "id=path" secret_files string consumed by docker-build.
export async function mintTokens(
  input: string,
  defaultOwner: string,
  opts: MintTokensOptions,
): Promise<{ minted: MintedToken[]; secretFiles: string }> {
  const {
    apiUrl,
    appId,
    privateKey,
    runnerTemp,
    fetchFn = fetch,
    writeFile = defaultWriteFile,
    saveState,
    setSecret,
    nowSeconds = () => Math.floor(Date.now() / 1000),
  } = opts;

  const groups = groupPrivateRepositories(input, defaultOwner);
  const jwt = createAppJwt(appId, privateKey, nowSeconds());

  const minted: MintedToken[] = [];
  const secretFiles: string[] = [];

  for (const { owner, repositories } of groups) {
    const installation = await apiJson(fetchFn, `${apiUrl}/orgs/${owner}/installation`, jwt);
    if (typeof installation.id !== 'number') {
      throw new Error(`GitHub App installation for ${owner} did not return an id`);
    }

    const created = await apiJson(fetchFn, `${apiUrl}/app/installations/${installation.id}/access_tokens`, jwt, {
      method: 'POST',
      body: JSON.stringify({ repositories, permissions: { contents: 'read' } }),
    });
    const { token } = created;
    if (typeof token !== 'string') {
      throw new Error(`GitHub App token creation for ${owner} did not return a token`);
    }

    setSecret?.(token);
    const tokenPath = path.join(runnerTemp, `private_repositories_github_token_${owner}`);
    writeFile(tokenPath, token);
    minted.push({ owner, tokenPath });
    saveState?.([...minted]);
    secretFiles.push(`private_repositories_github_token_${owner}=${tokenPath}`);
  }

  return { minted, secretFiles: secretFiles.join('\n') };
}

// ---- Cleanup (post step) ------------------------------------------------------

export type CleanupTokensOptions = {
  apiUrl: string;
  fetchFn?: typeof fetch;
  readFile?: (filePath: string) => string | undefined;
  deleteFile?: (filePath: string) => void;
  warning?: (message: string) => void;
};

function defaultReadFile(filePath: string): string | undefined {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return undefined;
  }
}

function defaultDeleteFile(filePath: string): void {
  fs.rmSync(filePath, { force: true });
}

// cleanupTokens revokes each minted token (DELETE /installation/token) and
// deletes its file. Revocation is best effort: failures only warn, because an
// already expired or revoked token cannot be revoked again, and an
// unrevocable token still expires within an hour of minting.
export async function cleanupTokens(minted: MintedToken[], opts: CleanupTokensOptions): Promise<void> {
  const {
    apiUrl,
    fetchFn = fetch,
    readFile = defaultReadFile,
    deleteFile = defaultDeleteFile,
    warning,
  } = opts;

  for (const { tokenPath } of minted) {
    const token = readFile(tokenPath)?.trim();
    if (token) {
      try {
        const response = await fetchFn(`${apiUrl}/installation/token`, {
          method: 'DELETE',
          headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${token}`,
            'X-GitHub-Api-Version': '2022-11-28',
          },
        });
        if (!response.ok) {
          warning?.(`Could not revoke private repository token from ${tokenPath}: HTTP ${response.status}`);
        }
      } catch (e) {
        warning?.(`Could not revoke private repository token from ${tokenPath}: ${e}`);
      }
    }
    deleteFile(tokenPath);
  }
}
