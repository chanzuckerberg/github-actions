# Changelog

## [1.8.2](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.8.1...install-happy-v1.8.2) (2026-12-08)


### BugFixes

* pin hashicorp/setup-terraform to a commit SHA ([#694](https://github.com/chanzuckerberg/github-actions/issues/694)) ([c3d0a25](https://github.com/chanzuckerberg/github-actions/commit/c3d0a25972dcc9af93c4c3a4537e881f631fe8c9))

## [1.8.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.8.0...install-happy-v1.8.1) (2026-10-22)


### Misc

* bump baseline-browser-mapping from 2.10.16 to 2.11.25 ([#647](https://github.com/chanzuckerberg/github-actions/issues/647)) ([98e251a](https://github.com/chanzuckerberg/github-actions/commit/98e251ab5fefa5d70c1d50cbb136bac6a4a7830a))

## [1.8.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.7.1...install-happy-v1.8.0) (2026-04-06)


### Features

* migrate off of EOL node20 ([#516](https://github.com/chanzuckerberg/github-actions/issues/516)) ([bb72e26](https://github.com/chanzuckerberg/github-actions/commit/bb72e263a10c158fd742716cf8bf15569e2a1b43))

### [1.7.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.7.0...install-happy-v1.7.1) (2024-02-01)


### Bug Fixes

* set default for version lock file location ([#247](https://github.com/chanzuckerberg/github-actions/issues/247)) ([df86206](https://github.com/chanzuckerberg/github-actions/commit/df86206aa76475f2db3b64682659a253f3a407ef))

## [1.7.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.6.2...install-happy-v1.7.0) (2023-09-01)


### Features

* allow deploy-happy-stack to sync with lock file ([#222](https://github.com/chanzuckerberg/github-actions/issues/222)) ([5f94a46](https://github.com/chanzuckerberg/github-actions/commit/5f94a4601e9548dc20fb9d015ae332b1d314c51d))

### [1.6.2](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.6.1...install-happy-v1.6.2) (2023-08-09)


### Bug Fixes

* ensure happy asset exists when selecting latest release ([#207](https://github.com/chanzuckerberg/github-actions/issues/207)) ([99f597f](https://github.com/chanzuckerberg/github-actions/commit/99f597f118e999f34715ce72d4faf38fb4b36765))

### [1.6.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.6.0...install-happy-v1.6.1) (2023-08-03)


### Bug Fixes

* ghcli pathing ([5a32319](https://github.com/chanzuckerberg/github-actions/commit/5a323192ace4eec4c4f62c912f983b505ad0140b))
* tarball left behind on curl ([ddc5ade](https://github.com/chanzuckerberg/github-actions/commit/ddc5adee380b7032b3f5eda6f288a1027d8e8e7b))
* wrong location for ghcli tar file ([a3a29e8](https://github.com/chanzuckerberg/github-actions/commit/a3a29e8940416871089cc349fe9990831e607339))

## [1.6.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.5.0...install-happy-v1.6.0) (2023-05-30)


### Features

* update how to install gh cli ([#179](https://github.com/chanzuckerberg/github-actions/issues/179)) ([fba5b20](https://github.com/chanzuckerberg/github-actions/commit/fba5b2067236a576c8909d02fbd1a094059a8e8d))

## [1.5.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.4.2...install-happy-v1.5.0) (2023-05-11)


### Features

* add happy dependencies to the install happy script ([#175](https://github.com/chanzuckerberg/github-actions/issues/175)) ([0c33d3c](https://github.com/chanzuckerberg/github-actions/commit/0c33d3c782cb6475fe9e8fbca4046ced74789e4a))

### [1.4.2](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.4.1...install-happy-v1.4.2) (2023-02-06)


### Bug Fixes

* paginate latest happy version lookup ([#165](https://github.com/chanzuckerberg/github-actions/issues/165)) ([5407fc9](https://github.com/chanzuckerberg/github-actions/commit/5407fc98a773d6802b897c8faacca7f734129d78))

### [1.4.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.4.0...install-happy-v1.4.1) (2023-01-26)


### Bug Fixes

* find correct latest happy version ([#160](https://github.com/chanzuckerberg/github-actions/issues/160)) ([d8e43a0](https://github.com/chanzuckerberg/github-actions/commit/d8e43a08f5e1278c255e55107e9afd77924818b9))

## [1.4.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.3.1...install-happy-v1.4.0) (2022-10-26)


### Features

* default to using latest version of happy ([#149](https://github.com/chanzuckerberg/github-actions/issues/149)) ([9ff663d](https://github.com/chanzuckerberg/github-actions/commit/9ff663d7ee1b309cc7040bdd06a9644b825a20d5))

### [1.3.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.3.0...install-happy-v1.3.1) (2022-06-01)


### Bug Fixes

* update version of install-happy ([#103](https://github.com/chanzuckerberg/github-actions/issues/103)) ([ec97286](https://github.com/chanzuckerberg/github-actions/commit/ec972863ddaccd2fdcd872646f975c8ea5f3f284))

### [1.2.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.2.0...install-happy-v1.2.1) (2022-06-01)


### Bug Fixes

* update version of install-happy ([#103](https://github.com/chanzuckerberg/github-actions/issues/103)) ([ec97286](https://github.com/chanzuckerberg/github-actions/commit/ec972863ddaccd2fdcd872646f975c8ea5f3f284))

## [1.2.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.1.0...install-happy-v1.2.0) (2022-06-01)


### Features

* Support installing the happy CLI system-wide ([#96](https://github.com/chanzuckerberg/github-actions/issues/96)) ([f8857aa](https://github.com/chanzuckerberg/github-actions/commit/f8857aa7f28f9514d0e7794e9ec7aec0c623b394))


### Bug Fixes

* version update ([#87](https://github.com/chanzuckerberg/github-actions/issues/87)) ([97ede60](https://github.com/chanzuckerberg/github-actions/commit/97ede60fee4a44fda4d4c697be060043b4cc0ad9))

## [1.1.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.0.2...install-happy-v1.1.0) (2022-05-26)


### Features

* Support installing the happy CLI system-wide ([#96](https://github.com/chanzuckerberg/github-actions/issues/96)) ([f8857aa](https://github.com/chanzuckerberg/github-actions/commit/f8857aa7f28f9514d0e7794e9ec7aec0c623b394))

### [1.0.2](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.0.1...install-happy-v1.0.2) (2022-04-26)


### Bug Fixes

* version update ([#87](https://github.com/chanzuckerberg/github-actions/issues/87)) ([97ede60](https://github.com/chanzuckerberg/github-actions/commit/97ede60fee4a44fda4d4c697be060043b4cc0ad9))

### [1.0.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.0.0...install-happy-v1.0.1) (2022-04-23)


### Bug Fixes

* remove install happy test comment ([6a204e5](https://github.com/chanzuckerberg/github-actions/commit/6a204e599d05f5b5ab8d171912342e77f4967208))

## 1.0.0 (2022-04-23)


### Bug Fixes

* install-happy ([2c14ebb](https://github.com/chanzuckerberg/github-actions/commit/2c14ebb7cab8fecf2d5e24d2ad79befec2adb4d7))

### [1.7.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.7.0...install-happy-v1.7.1) (2022-04-21)


### Bug Fixes

* the test code so that PRs are back to where they were ([#43](https://github.com/chanzuckerberg/github-actions/issues/43)) ([4c53d19](https://github.com/chanzuckerberg/github-actions/commit/4c53d1923a16b14174efc4a749c63ff4cf06004c))

## [1.7.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.6.1...install-happy-v1.7.0) (2022-04-21)


### Features

* Docker Build + Push; Get Github Ref Names ([#22](https://github.com/chanzuckerberg/github-actions/issues/22)) ([09a79d8](https://github.com/chanzuckerberg/github-actions/commit/09a79d869f781d2069e81965d570c1ff1bc5b1b1))
* happy push, docker build+push, install happy ([#17](https://github.com/chanzuckerberg/github-actions/issues/17)) ([62ea2cb](https://github.com/chanzuckerberg/github-actions/commit/62ea2cb4247fd65ae7dec27ffadf58696abd3c29))


### Bug Fixes

* the test code so that PRs are back to where they were ([#43](https://github.com/chanzuckerberg/github-actions/issues/43)) ([4c53d19](https://github.com/chanzuckerberg/github-actions/commit/4c53d1923a16b14174efc4a749c63ff4cf06004c))
* Update internal versions to latest ([#25](https://github.com/chanzuckerberg/github-actions/issues/25)) ([c4b5600](https://github.com/chanzuckerberg/github-actions/commit/c4b5600b452b6a52f89e6e668b3a1acf1dcac63d))

### [1.6.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.6.0...install-happy-v1.6.1) (2022-04-21)


### Bug Fixes

* the test code so that PRs are back to where they were ([#43](https://github.com/chanzuckerberg/github-actions/issues/43)) ([4c53d19](https://github.com/chanzuckerberg/github-actions/commit/4c53d1923a16b14174efc4a749c63ff4cf06004c))

## [1.6.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.5.2...install-happy-v1.6.0) (2022-04-21)


### Features

* Docker Build + Push; Get Github Ref Names ([#22](https://github.com/chanzuckerberg/github-actions/issues/22)) ([09a79d8](https://github.com/chanzuckerberg/github-actions/commit/09a79d869f781d2069e81965d570c1ff1bc5b1b1))
* happy push, docker build+push, install happy ([#17](https://github.com/chanzuckerberg/github-actions/issues/17)) ([62ea2cb](https://github.com/chanzuckerberg/github-actions/commit/62ea2cb4247fd65ae7dec27ffadf58696abd3c29))


### Bug Fixes

* the test code so that PRs are back to where they were ([#43](https://github.com/chanzuckerberg/github-actions/issues/43)) ([4c53d19](https://github.com/chanzuckerberg/github-actions/commit/4c53d1923a16b14174efc4a749c63ff4cf06004c))
* Update internal versions to latest ([#25](https://github.com/chanzuckerberg/github-actions/issues/25)) ([c4b5600](https://github.com/chanzuckerberg/github-actions/commit/c4b5600b452b6a52f89e6e668b3a1acf1dcac63d))

### [1.5.2](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.5.1...install-happy-v1.5.2) (2022-04-20)


### Bug Fixes

* the test code so that PRs are back to where they were ([#43](https://github.com/chanzuckerberg/github-actions/issues/43)) ([4c53d19](https://github.com/chanzuckerberg/github-actions/commit/4c53d1923a16b14174efc4a749c63ff4cf06004c))

### [1.5.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.5.0...install-happy-v1.5.1) (2022-04-15)


### Bug Fixes

* Update internal versions to latest ([#25](https://github.com/chanzuckerberg/github-actions/issues/25)) ([c4b5600](https://github.com/chanzuckerberg/github-actions/commit/c4b5600b452b6a52f89e6e668b3a1acf1dcac63d))

## [1.5.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.4.1...install-happy-v1.5.0) (2022-04-15)


### Features

* Docker Build + Push; Get Github Ref Names ([#22](https://github.com/chanzuckerberg/github-actions/issues/22)) ([09a79d8](https://github.com/chanzuckerberg/github-actions/commit/09a79d869f781d2069e81965d570c1ff1bc5b1b1))
* happy push, docker build+push, install happy ([#17](https://github.com/chanzuckerberg/github-actions/issues/17)) ([62ea2cb](https://github.com/chanzuckerberg/github-actions/commit/62ea2cb4247fd65ae7dec27ffadf58696abd3c29))


### Bug Fixes

* Update internal versions to latest ([#25](https://github.com/chanzuckerberg/github-actions/issues/25)) ([c4b5600](https://github.com/chanzuckerberg/github-actions/commit/c4b5600b452b6a52f89e6e668b3a1acf1dcac63d))

### [1.4.1](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.4.0...install-happy-v1.4.1) (2022-04-06)


### Bug Fixes

* Update internal versions to latest ([#25](https://github.com/chanzuckerberg/github-actions/issues/25)) ([c4b5600](https://github.com/chanzuckerberg/github-actions/commit/c4b5600b452b6a52f89e6e668b3a1acf1dcac63d))

## [1.4.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.3.0...install-happy-v1.4.0) (2022-04-06)


### Features

* Docker Build + Push; Get Github Ref Names ([#22](https://github.com/chanzuckerberg/github-actions/issues/22)) ([09a79d8](https://github.com/chanzuckerberg/github-actions/commit/09a79d869f781d2069e81965d570c1ff1bc5b1b1))

## [1.3.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.2.0...install-happy-v1.3.0) (2022-04-06)


### Features

* Docker Build + Push; Get Github Ref Names ([#22](https://github.com/chanzuckerberg/github-actions/issues/22)) ([09a79d8](https://github.com/chanzuckerberg/github-actions/commit/09a79d869f781d2069e81965d570c1ff1bc5b1b1))
* happy push, docker build+push, install happy ([#17](https://github.com/chanzuckerberg/github-actions/issues/17)) ([62ea2cb](https://github.com/chanzuckerberg/github-actions/commit/62ea2cb4247fd65ae7dec27ffadf58696abd3c29))

## [1.2.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.1.0...install-happy-v1.2.0) (2022-03-10)


### Features

* happy push, docker build+push, install happy ([#17](https://github.com/chanzuckerberg/github-actions/issues/17)) ([62ea2cb](https://github.com/chanzuckerberg/github-actions/commit/62ea2cb4247fd65ae7dec27ffadf58696abd3c29))

## [1.1.0](https://github.com/chanzuckerberg/github-actions/compare/install-happy-v1.0.0...install-happy-v1.1.0) (2022-03-02)


### Features

* Add a GH action to download and install Happy CLI ([#13](https://github.com/chanzuckerberg/github-actions/issues/13)) ([0a179f1](https://github.com/chanzuckerberg/github-actions/commit/0a179f1b1dd6ad84239259e92386d2863c006f56))

## 1.0.0 (2022-03-02)


### Features

* Add a GH action to download and install Happy CLI ([#13](https://github.com/chanzuckerberg/github-actions/issues/13)) ([0a179f1](https://github.com/chanzuckerberg/github-actions/commit/0a179f1b1dd6ad84239259e92386d2863c006f56))
