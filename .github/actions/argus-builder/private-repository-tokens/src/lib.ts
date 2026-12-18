import * as crypto from 'crypto';

const ownerPattern = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const repositoryPattern = /^[A-Za-z0-9_.-]+$/;

export type RepositoriesByOwner = Map<string, string[]>;

export function normalizeRepositories(
  input: string,
  defaultOwner: string,
): RepositoriesByOwner {
  const repositoriesByOwner: RepositoriesByOwner = new Map();

  input.split(/[,\n]/).map((entry) => entry.trim()).filter(Boolean).forEach((entry) => {
    const segments = entry.split('/');
    if (segments.length > 2) {
      throw new Error(`Private repository must be a name or owner/name slug: ${entry}`);
    }

    const owner = (segments.length === 2 ? segments[0] : defaultOwner).toLowerCase();
    const repository = segments.length === 2 ? segments[1] : segments[0];
    if (!ownerPattern.test(owner)) {
      throw new Error(`Invalid GitHub repository owner: ${owner}`);
    }
    if (
      !repositoryPattern.test(repository)
      || repository === '.'
      || repository === '..'
      || repository.length > 100
    ) {
      throw new Error(`Invalid GitHub repository name: ${repository}`);
    }

    const repositories = repositoriesByOwner.get(owner) ?? [];
    if (!repositories.includes(repository)) repositories.push(repository);
    repositoriesByOwner.set(owner, repositories);
  });

  if (repositoriesByOwner.size === 0) {
    throw new Error('private_repositories did not contain a repository');
  }
  for (const repositories of repositoriesByOwner.values()) repositories.sort();
  return new Map([...repositoriesByOwner.entries()].sort(([left], [right]) => left.localeCompare(right)));
}

export function createAppJWT(
  appID: string,
  privateKey: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  const encode = (value: string | Buffer): string => Buffer.from(value).toString('base64url');
  const header = encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = encode(JSON.stringify({
    iat: nowSeconds - 60,
    exp: nowSeconds + 540,
    iss: appID,
  }));
  const unsignedToken = `${header}.${payload}`;
  const signature = crypto.sign('RSA-SHA256', Buffer.from(unsignedToken), privateKey);
  return `${unsignedToken}.${encode(signature)}`;
}

export function secretID(owner: string): string {
  return `private_repositories_github_token_${owner.toLowerCase()}`;
}
