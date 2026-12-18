import * as core from '@actions/core';
import * as github from '@actions/github';
import * as fs from 'fs';
import * as path from 'path';
import { createAppJWT, normalizeRepositories, secretID } from './lib';

type TokenRecord = {
  path: string;
};

if (process.env.NODE_ENV !== 'test') {
  main();
}

export async function main(): Promise<void> {
  const tokenRecords: TokenRecord[] = [];
  try {
    const repositories = normalizeRepositories(
      core.getInput('private_repositories', { required: true }),
      core.getInput('default_owner', { required: true }),
    );
    const appID = core.getInput('github_app_id', { required: true });
    const privateKey = core.getInput('github_private_key', { required: true });
    const jwt = createAppJWT(appID, privateKey);
    const octokit = github.getOctokit(jwt, {
      baseUrl: process.env.GITHUB_API_URL,
    });
    const tempDirectory = path.join(
      process.env.RUNNER_TEMP ?? '/tmp',
      'argus-private-repository-tokens',
    );
    fs.mkdirSync(tempDirectory, { recursive: true, mode: 0o700 });

    const secretFiles: string[] = [];
    for (const [owner, ownerRepositories] of repositories) {
      const installation = await octokit.rest.apps.getOrgInstallation({ org: owner });
      const response = await octokit.rest.apps.createInstallationAccessToken({
        installation_id: installation.data.id,
        repositories: ownerRepositories,
        permissions: { contents: 'read' },
      });
      const { token } = response.data;
      core.setSecret(token);

      const id = secretID(owner);
      const tokenPath = path.join(tempDirectory, id);
      fs.writeFileSync(tokenPath, token, { mode: 0o600 });
      tokenRecords.push({ path: tokenPath });
      core.saveState('token_records', JSON.stringify(tokenRecords));
      secretFiles.push(`${id}=${tokenPath}`);
    }

    core.setOutput('secret_files', secretFiles.join('\n'));
  } catch (error) {
    core.setFailed(`${error}`);
  }
}
