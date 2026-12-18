import { createVerify, generateKeyPairSync } from 'crypto';
import {
  cleanupTokens,
  createAppJwt,
  groupPrivateRepositories,
  mintTokens,
  MintedToken,
} from './tokens';

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const privateKeyPem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const publicKeyPem = publicKey.export({ type: 'pkcs1', format: 'pem' }).toString();

type FetchCall = { url: string; init?: RequestInit };

function jsonResponse(body: object, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

// fakeGitHub records calls and serves installation/token responses keyed by
// owner, or fails for owners listed in failOwners.
function fakeGitHub(failOwners: string[] = []) {
  const calls: FetchCall[] = [];
  const fetchFn = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const installation = /\/orgs\/([^/]+)\/installation/.exec(url);
    if (installation) {
      if (failOwners.includes(installation[1])) {
        return jsonResponse({ message: 'Not Found' }, 404);
      }
      return jsonResponse({ id: installation[1] === 'org-a' ? 1 : 2 });
    }
    if (url.endsWith('/access_tokens')) {
      const body = JSON.parse((init?.body as string) ?? '{}') as { repositories: string[] };
      return jsonResponse({ token: `token-for-${body.repositories.join('-')}` });
    }
    throw new Error(`unexpected fetch: ${url}`);
  }) as typeof fetch;
  return { calls, fetchFn };
}

const baseOpts = {
  apiUrl: 'https://api.github.test',
  appId: '12345',
  privateKey: privateKeyPem,
  runnerTemp: '/tmp/runner',
  nowSeconds: () => 1_700_000_000,
};

// ---- groupPrivateRepositories -------------------------------------------------

describe('groupPrivateRepositories', () => {
  it('groups bare names under the lowercased default owner and slugs under their owner', () => {
    expect(groupPrivateRepositories('frontend, Other-Org/backend', 'MyOrg')).toEqual([
      { owner: 'myorg', repositories: ['frontend'] },
      { owner: 'other-org', repositories: ['backend'] },
    ]);
  });

  it('trims whitespace, skips empty entries, and accepts newlines', () => {
    expect(groupPrivateRepositories(' a ,,\n b \n', 'org')).toEqual([
      { owner: 'org', repositories: ['a', 'b'] },
    ]);
  });

  it('sorts owners for deterministic output', () => {
    expect(groupPrivateRepositories('z-org/a, a-org/b', 'org').map((g) => g.owner)).toEqual(['a-org', 'z-org']);
  });

  it.each([
    ['owner/team/repo', 'name or owner/name slug'],
    ['/repo', 'name or owner/name slug'],
    ['owner/', 'name or owner/name slug'],
    ['..', 'invalid private repository'],
    ['bad_owner/repo', 'invalid GitHub repository owner'],
  ])('rejects %j', (entry, message) => {
    expect(() => groupPrivateRepositories(entry, 'org')).toThrow(message);
  });

  it('rejects input with no repositories', () => {
    expect(() => groupPrivateRepositories(' , \n', 'org')).toThrow('did not contain a repository');
  });
});

// ---- createAppJwt ---------------------------------------------------------------

describe('createAppJwt', () => {
  it('produces a verifiable RS256 JWT with GitHub App claims', () => {
    const jwt = createAppJwt('12345', privateKeyPem, 1_700_000_000);
    const [header, payload, signature] = jwt.split('.');

    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${header}.${payload}`);
    expect(verifier.verify(publicKeyPem, signature, 'base64url')).toBe(true);

    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      iss: string; iat: number; exp: number;
    };
    expect(claims.iss).toBe('12345');
    expect(claims.iat).toBe(1_700_000_000 - 60);
    expect(claims.exp - claims.iat).toBe(600);
  });
});

// ---- mintTokens -----------------------------------------------------------------

describe('mintTokens', () => {
  it('mints one token per owner, writes files, and saves state incrementally', async () => {
    const { calls, fetchFn } = fakeGitHub();
    const written: Array<{ path: string; content: string }> = [];
    const saved: MintedToken[][] = [];

    const result = await mintTokens('org-b/shared, lib', 'org-a', {
      ...baseOpts,
      fetchFn,
      writeFile: (p, c) => { written.push({ path: p, content: c }); },
      saveState: (minted) => { saved.push(minted); },
    });

    expect(result.minted).toEqual([
      { owner: 'org-a', tokenPath: '/tmp/runner/private_repositories_github_token_org-a' },
      { owner: 'org-b', tokenPath: '/tmp/runner/private_repositories_github_token_org-b' },
    ]);
    expect(result.secretFiles).toBe(
      'private_repositories_github_token_org-a=/tmp/runner/private_repositories_github_token_org-a\n'
      + 'private_repositories_github_token_org-b=/tmp/runner/private_repositories_github_token_org-b',
    );
    expect(written.map((w) => w.content)).toEqual(['token-for-lib', 'token-for-shared']);

    // Access tokens are scoped to bare repository names with contents: read.
    const tokenCalls = calls.filter((c) => c.url.endsWith('/access_tokens'));
    expect(tokenCalls.map((c) => JSON.parse(c.init?.body as string))).toEqual([
      { repositories: ['lib'], permissions: { contents: 'read' } },
      { repositories: ['shared'], permissions: { contents: 'read' } },
    ]);

    // State was saved after each mint, not only at the end.
    expect(saved.map((s) => s.length)).toEqual([1, 2]);
  });

  it('keeps earlier mints in state when a later owner fails', async () => {
    const { fetchFn } = fakeGitHub(['org-b']);
    const saved: MintedToken[][] = [];

    await expect(mintTokens('org-b/shared, lib', 'org-a', {
      ...baseOpts,
      fetchFn,
      writeFile: () => {},
      saveState: (minted) => { saved.push(minted); },
    })).rejects.toThrow('org-b');

    expect(saved).toEqual([
      [{ owner: 'org-a', tokenPath: '/tmp/runner/private_repositories_github_token_org-a' }],
    ]);
  });
});

// ---- cleanupTokens --------------------------------------------------------------

describe('cleanupTokens', () => {
  const minted: MintedToken[] = [
    { owner: 'org-a', tokenPath: '/tmp/runner/tok-a' },
    { owner: 'org-b', tokenPath: '/tmp/runner/tok-b' },
  ];

  it('revokes each token and deletes its file, skipping missing files', async () => {
    const calls: FetchCall[] = [];
    const deleted: string[] = [];
    const fetchFn = (async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      return jsonResponse({}, 204);
    }) as typeof fetch;

    await cleanupTokens(minted, {
      apiUrl: 'https://api.github.test',
      fetchFn,
      readFile: (p) => (p.endsWith('tok-a') ? 'token-a' : undefined),
      deleteFile: (p) => { deleted.push(p); },
    });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.github.test/installation/token');
    expect(calls[0].init?.method).toBe('DELETE');
    expect((calls[0].init?.headers as Record<string, string>).Authorization).toBe('Bearer token-a');
    expect(deleted).toEqual(['/tmp/runner/tok-a', '/tmp/runner/tok-b']);
  });

  it('warns instead of throwing when revocation fails, and still deletes the file', async () => {
    const warnings: string[] = [];
    const deleted: string[] = [];
    const fetchFn = (async () => jsonResponse({ message: 'Unauthorized' }, 401)) as typeof fetch;

    await expect(cleanupTokens([minted[0]], {
      apiUrl: 'https://api.github.test',
      fetchFn,
      readFile: () => 'expired-token',
      deleteFile: (p) => { deleted.push(p); },
      warning: (m) => { warnings.push(m); },
    })).resolves.toBeUndefined();

    expect(warnings).toHaveLength(1);
    expect(deleted).toEqual(['/tmp/runner/tok-a']);
  });
});
