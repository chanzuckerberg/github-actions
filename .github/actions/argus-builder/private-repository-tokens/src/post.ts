import * as core from '@actions/core';
import { cleanupTokens, MintedToken } from './tokens';

if (process.env.NODE_ENV !== 'test') {
  post();
}

// post revokes every token recorded in state by main (src/main.ts) and
// deletes its file. It never fails the job: revocation is best effort (see
// cleanupTokens), and the token files must be removed regardless.
export async function post(): Promise<void> {
  const state = core.getState('privateRepositoryTokens');
  if (!state) {
    return;
  }

  let minted: MintedToken[];
  try {
    minted = JSON.parse(state) as MintedToken[];
  } catch {
    core.warning(`Could not parse privateRepositoryTokens state; skipping token revocation: ${state}`);
    return;
  }

  await cleanupTokens(minted, {
    apiUrl: process.env.GITHUB_API_URL || 'https://api.github.com',
    warning: (message) => core.warning(message),
  });
}
