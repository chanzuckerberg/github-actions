import * as core from '@actions/core';
import * as github from '@actions/github';
import fs from 'fs';
import { post } from './post';

jest.mock('@actions/core');
jest.mock('@actions/github');

const mockedCore = jest.mocked(core);
const mockedGitHub = jest.mocked(github);
const existsSync = jest.spyOn(fs, 'existsSync');
const readFileSync = jest.spyOn(fs, 'readFileSync');
const rmSync = jest.spyOn(fs, 'rmSync').mockImplementation();

describe('post', () => {
  const revokeInstallationAccessToken = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    mockedCore.getState.mockReturnValue(JSON.stringify([{ path: '/tmp/token' }]));
    existsSync.mockReturnValue(true);
    readFileSync.mockReturnValue('installation-token');
    mockedGitHub.getOctokit.mockReturnValue({
      rest: {
        apps: { revokeInstallationAccessToken },
      },
    } as unknown as ReturnType<typeof github.getOctokit>);
    revokeInstallationAccessToken.mockResolvedValue(undefined);
  });

  it('revokes the token and removes its file', async () => {
    await post();

    expect(mockedCore.setSecret).toHaveBeenCalledWith('installation-token');
    expect(revokeInstallationAccessToken).toHaveBeenCalledTimes(1);
    expect(rmSync).toHaveBeenCalledWith('/tmp/token', { force: true });
  });

  it('removes the file when revocation fails', async () => {
    revokeInstallationAccessToken.mockRejectedValue(new Error('revoke failed'));

    await post();

    expect(mockedCore.warning).toHaveBeenCalled();
    expect(rmSync).toHaveBeenCalledWith('/tmp/token', { force: true });
  });
});
