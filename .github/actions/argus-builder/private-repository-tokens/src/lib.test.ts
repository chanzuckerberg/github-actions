import * as crypto from 'crypto';
import { createAppJWT, normalizeRepositories, secretID } from './lib';

describe('normalizeRepositories', () => {
  it('groups full slugs and defaults bare names to the calling owner', () => {
    const groups = normalizeRepositories(
      'image_agents, chanzuckerberg/dataset-catalog\nother-org/private-tool',
      'ChanZuckerberg',
    );
    expect([...groups.entries()]).toEqual([
      ['chanzuckerberg', ['dataset-catalog', 'image_agents']],
      ['other-org', ['private-tool']],
    ]);
  });

  it.each([
    '',
    '..',
    'bad name',
    '-invalid/repository',
    'owner/repo/extra',
  ])('rejects invalid input %p', (input) => {
    expect(() => normalizeRepositories(input, 'chanzuckerberg')).toThrow();
  });
});

describe('createAppJWT', () => {
  it('creates a signed GitHub App JWT', () => {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
    });
    const token = createAppJWT(
      '123',
      privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
      1_000,
    );
    const [header, payload, signature] = token.split('.');

    expect(JSON.parse(Buffer.from(header, 'base64url').toString())).toEqual({
      alg: 'RS256',
      typ: 'JWT',
    });
    expect(JSON.parse(Buffer.from(payload, 'base64url').toString())).toEqual({
      iat: 940,
      exp: 1540,
      iss: '123',
    });
    expect(crypto.verify(
      'RSA-SHA256',
      Buffer.from(`${header}.${payload}`),
      publicKey,
      Buffer.from(signature, 'base64url'),
    )).toBe(true);
  });
});

describe('secretID', () => {
  it('includes the normalized owner', () => {
    expect(secretID('ChanZuckerberg'))
      .toBe('private_repositories_github_token_chanzuckerberg');
  });
});
