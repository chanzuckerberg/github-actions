import * as core from '@actions/core';
import * as github from '@actions/github';
import { mintTokens } from './tokens';

if (process.env.NODE_ENV !== 'test') {
  main();
}

export async function main(): Promise<void> {
  try {
    const runnerTemp = process.env.RUNNER_TEMP;
    if (!runnerTemp) {
      throw new Error('RUNNER_TEMP is not set');
    }

    const { secretFiles } = await mintTokens(
      core.getInput('private_repositories', { required: true }),
      github.context.repo.owner,
      {
        apiUrl: process.env.GITHUB_API_URL || 'https://api.github.com',
        appId: core.getInput('github_app_id', { required: true }),
        privateKey: core.getInput('github_private_key', { required: true }),
        runnerTemp,
        // Persist every token minted so far after each mint. The post step
        // (src/post.ts) reads this state at job end and revokes the tokens,
        // so tokens minted before a later failure are still cleaned up.
        saveState: (minted) => core.saveState('privateRepositoryTokens', JSON.stringify(minted)),
        setSecret: (value) => core.setSecret(value),
      },
    );

    core.setOutput('secret_files', secretFiles);
  } catch (e) {
    core.setFailed(`${e}`);
  }
}
