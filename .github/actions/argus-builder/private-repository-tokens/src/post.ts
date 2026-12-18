import * as core from '@actions/core';
import * as github from '@actions/github';
import fs from 'fs';

type TokenRecord = {
  path: string;
};

if (process.env.NODE_ENV !== 'test') {
  post();
}

export async function post(): Promise<void> {
  const state = core.getState('token_records');
  if (!state) return;

  let records: TokenRecord[];
  try {
    records = JSON.parse(state) as TokenRecord[];
  } catch (error) {
    core.warning(`Could not parse private repository token state: ${error}`);
    return;
  }

  for (const record of records) {
    try {
      if (!fs.existsSync(record.path)) continue;
      const token = fs.readFileSync(record.path, 'utf8');
      core.setSecret(token);
      const octokit = github.getOctokit(token, {
        baseUrl: process.env.GITHUB_API_URL,
      });
      await octokit.rest.apps.revokeInstallationAccessToken();
    } catch (error) {
      core.warning(`Could not revoke private repository token from ${record.path}: ${error}`);
    } finally {
      try {
        fs.rmSync(record.path, { force: true });
      } catch (error) {
        core.warning(`Could not remove private repository token file ${record.path}: ${error}`);
      }
    }
  }
}
