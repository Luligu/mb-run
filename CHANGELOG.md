# <img src="https://matterbridge.io/assets/matterbridge.svg" alt="Matterbridge Logo" width="64px" height="64px">&nbsp;&nbsp;&nbsp;Matterbridge command line executor

[![npm version](https://img.shields.io/npm/v/mb-run.svg)](https://www.npmjs.com/package/mb-run)
[![npm downloads](https://img.shields.io/endpoint?url=https://gist.githubusercontent.com/Luligu/b21088ab9c9f2b119b42c33f0fef218d/raw/npm-mb-run.json)](https://www.npmjs.com/package/mb-run)
![Node.js CI](https://github.com/Luligu/mb-run/actions/workflows/build.yml/badge.svg)
![CodeQL](https://github.com/Luligu/mb-run/actions/workflows/codeql.yml/badge.svg)
[![codecov](https://codecov.io/gh/Luligu/mb-run/branch/main/graph/badge.svg)](https://codecov.io/gh/Luligu/mb-run)
[![tested with Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18.svg?logo=vitest&logoColor=white)](https://vitest.dev)
[![styled with Oxc](https://img.shields.io/badge/styled_with-Oxc-9BE4E0.svg?logo=oxc&logoColor=white)](https://oxc.rs/docs/guide/usage/formatter.html)
[![linted with Oxc](https://img.shields.io/badge/linted_with-Oxc-9BE4E0.svg?logo=oxc&logoColor=white)](https://oxc.rs/docs/guide/usage/linter.html)
[![TypeScript Native](https://img.shields.io/badge/TypeScript_Native-3178C6?logo=typescript&logoColor=white)](https://github.com/microsoft/typescript-go)
[![ESM](https://img.shields.io/badge/ESM-Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![matterbridge.io](https://img.shields.io/badge/matterbridge.io-online-brightgreen)](https://matterbridge.io)

---

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

If you like this project and find it useful, please consider giving it a star on [GitHub](https://github.com/Luligu/mb-run) and sponsoring it.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="120"></a>

## [1.1.16] - Dev branch

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.15] - 2027-01-02

### Changed

- [template]: Remove `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md`: every agent now reads `AGENTS.md` natively, the template docs say so, and `--upgrade` deletes the legacy files.
- [agents]: Update `.claude/settings.json` to v.1.0.14.
- [agents]: Update `.agents/rules/testing.instructions.md`, `.claude/rules/testing/testing.instructions.md` and `.github/instructions/testing/testing.instructions.md` to v.1.0.9.
- [agents]: Update `.claude/settings.json` to v.1.0.13.
- [codex]: Update `.codex/config.toml` to v.1.0.10.
- [vscode]: Update `.vscode/settings.json` to v.1.0.23.
- [package]: Bump `javascript-obfuscator` to v.5.12.6.
- [package]: Bump `oxfmt` to v.0.85.0.
- [package]: Bump `oxlint` to v.1.100.0.
- [agents]: Update `.agents/README.md` to v.1.0.8.
- [config]: Update `.github/agents/matterbridge-no-delegate.agent.md` to v.1.0.1.
- [config]: Update `.github/agents/matterbridge-orchestrator.agent.md` to v.1.0.2.
- [vscode]: Update `.vscode/extensions.json` to v.1.0.6.
- [agents]: Remove `CLAUDE.md`.
- [agents]: Remove `GEMINI.md`.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.2.
- [config]: Update `bunfig.toml` to v.1.0.3.

### Fixed

- [scripts]: Retry HTTP 409 conflicts on shared Gist updates in `badges.mjs` v.1.0.2 for both the package and template.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.14] - 2026-12-19

### Changed

- [template]: Update Claude settings to v.1.0.13: allow the Docker Hub hosts (`hub.docker.com`, `auth.docker.io`, `registry-1.docker.io`, `production.cloudfront.docker.com`) in the sandbox.
- [template]: Update Codex config to v.1.0.10: allow the same Docker Hub hosts in the restricted permission profile.
- [template]: Update `.vscode/settings.json` to v.1.0.23: auto-approve the same Docker Hub hosts for chat tools.
- [template]: Update the testing rule to v.1.0.9 from matterbridge with the Bun 1.5.0 differences from Vitest: `.rejects` / `.resolves` need `await`, `vi` now covers the Vitest API, `mock.module` also swaps the modules already imported, `mockReset` differs between `vi.fn` and `mock()`, coverage ignore comments do nothing, `vi.stubGlobal` cannot replace `Bun`, and `ws` behaves as in Node.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.13] - 2026-12-18

### Added

- [update]: Add `automator.skipUpdate`, a list of packages (names or `ncu` reject patterns) that `--update` leaves at their current version.

### Changed

- [package]: Freeze `rollup` at v.4.71.0 with `automator.skipUpdate`: `rollup-plugin-dts` does not support Rollup 5 yet.
- [package]: Bump `javascript-obfuscator` to v.5.12.1.
- [package]: Bump `@typescript/native` to v.npm:typescript@7.1.2.
- [package]: Bump `oxfmt` to v.0.83.0.
- [package]: Bump `oxlint` to v.1.98.0.
- [package]: Bump `oxlint-tsgolint` to v.7.1.2000.
- [package]: Bump `typescript` to v.7.1.2.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.12] - 2026-12-14

### Changed

- [package]: Bump `rollup` to v.4.71.0.
- [codex]: Update `.codex/config.toml` to v.1.0.9.
- [styleguide]: Update `STYLEGUIDE.md` to v.1.2.0.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.11] - 2026-12-12

### Added

- [template]: Add the `chip-tool` skill to the plugin template (`.agents-plugin`, `.claude-plugin` and `.github-plugin`), v.1.0.0.
- [template]: Add the `chip-tool` preflight script (`scripts/preflight.mjs`), which returns the status `NO_CHIP_TOOL`, `NOT_RUNNING`, `RUNNING` or `READY` with settings, plugins, devices and the full `/api/matter` response (pairing codes included) as JSON.
- [template]: Update `run-chip-test.mjs` (v1.6.0) to support `factoryResetBefore` in regular and `--plugin` Matterbridge CHIP test containers, and to leave the host node storage and build leftovers out of the `--native` copy.
- [template]: Document the pairing and reset keys of `chipTests.json` (`factoryResetBefore` included) in the `chip-tests` rule v.1.0.2.
- [template]: Document project instructions and permissions for Bionic, LM Studio and Ollama chats and for integrated coding agents in `SHARED-AGENTS.md` (v.1.0.1), `SHARED-AGENTS-PLUGIN.md` (v.1.0.2), `.agents/README.md` (v.1.0.7) and `.agents-plugin/README.md` (v.1.0.8).

### Changed

- [agents]: Update `AGENTS.md` to v.1.0.15.
- [config]: Update `.agents-plugin/README.md` to v.1.0.7.
- [config]: Update `SHARED-AGENTS-PLUGIN.md` to v.1.0.1.
- [template]: Sync the non-plugin Copilot agents with the plugin ones: `matterbridge-orchestrator.agent.md` v.1.0.1 (`gpt-6.2-sol`) and `matterbridge-no-delegate.agent.md` v.1.0.0.
- [package]: Bump `rollup` to v.4.70.2.
- [package]: Bump `oxfmt` to v.0.82.0.
- [package]: Bump `oxlint` to v.1.97.0.
- [agents]: Update `.agents/README.md` to v.1.0.7.
- [config]: Update `.github/agents/matterbridge-no-delegate.agent.md` to v.1.0.0.
- [config]: Update `.github/agents/matterbridge-orchestrator.agent.md` to v.1.0.1.
- [vscode]: Update `.vscode/settings.json` to v.1.0.22.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.1.
- [package]: Bump `javascript-obfuscator` to v.5.12.0.
- [package]: Bump `@types/node` to v.26.6.12.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.10] - 2026-11-29

### Changed

- [template]: Add the `Update badges` workflow (`.github/workflows/badges.yml`) to the plugin and non-plugin templates, skipped instead of failing when the `GIST_ID` variable or the `GIST_TOKEN` secret is not set. A package with `private: true` or `automator.skipPublishWorkflow` does not get it, and a private package does not get `scripts/badges.mjs` either.
- [package]: Bump `cross-spawn` to v.8.0.0.
- [workflows]: Add `.github/workflows/badges.yml`.
- [scripts]: Add `badges.mjs` v.1.0.1 with its tests to the package and the template: write the all time npm downloads of the package to the `npm-<package name>.json` endpoint badge in a gist, the same in every repository.
- [scripts]: Update `downloads.mjs` to v.2.3.0 in the package and the template: add the total of the last 18 months and the all time total, and rewrite its tests for 100% coverage.
- [package]: Bump `rollup` to v.4.69.0.
- [package]: Remove `@types/cross-spawn`.
- [agents]: Update `AGENTS.md` to v.1.0.13.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.0.
- [config]: Update `src/spawn.ts`.
- [config]: Update `vitest/build.test.ts`.
- [config]: Update `vitest/fixtures/library.ts`.
- [config]: Update `vitest/pack.library.test.ts`.
- [config]: Update `vitest/spawn.test.ts`.
- [config]: Update `vitest/workspace.test.ts`.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.9] - 2026-11-28

### Changed

- [template]: Add the Copilot `Matterbridge No Delegate` and `Matterbridge Orchestrator` agents to plugin and non-plugin repositories, and remove stale `matterbridge.agent.md` files during upgrades.
- [chip-test]: Replace the template runner with `run-chip-test.mjs`, update plugin startup and CI, and remove the legacy runner during upgrades.
- [scripts]: Update `bun-bundle.mjs` to v.2.1.0: resolve the declarations of `exports` subpath patterns (e.g. `./clusters/*`), keep `node-ansi-logger` external and read `automator.esbuild.bundle` / `automator.esbuild.external` like `mb-run --esbuild`.
- [scripts]: Add `bun-bundle.mjs` and `esbuild.mjs` with their tests to the repository scripts.
- [package]: Bump `rollup` to v.4.68.9.
- [package]: Bump `oxfmt` to v.0.79.0.
- [package]: Bump `oxlint` to v.1.94.0.
- [vscode]: Update `.vscode/settings.json` to v.1.0.21.
- [agents]: Update `AGENTS.md` to v.1.0.12.
- [package]: Bump `@vitest/coverage-v8` to v.5.1.2.
- [package]: Bump `oxlint-tsgolint` to v.7.0.2009.
- [package]: Bump `vitest` to v.5.1.2.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.0.
- [scripts]: Remove `scripts/bun-bundle.mjs`.
- [scripts]: Remove `scripts/esbuild.mjs`.
- [config]: Add `.github/agents/matterbridge-no-delegate.agent.md`.
- [config]: Add `.github/agents/matterbridge-orchestrator.agent.md`.
- [package]: Bump `javascript-obfuscator` to v.5.11.0.
- [package]: Bump `@types/node` to v.26.6.11.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.8] - 2026-11-13

### Changed

- [template]: Allow all domains in the Codex online permission profile and RFC Editor/IETF in the restricted profile.
- [template]: Update VS Code settings to v.1.0.20 (workspace TypeScript SDK path, chat tool URL auto-approve, agent sandbox) and extensions to v.1.0.6 (LM Studio Copilot provider).
- [template]: Update Claude settings to v.1.0.12 (sandbox with allowed domains, extra Git and bun rules).
- [template]: Update Codex config to v.1.0.8 (sandbox restricted, online and offline permission profiles) and rules to v.1.0.8 (extra Git and bun rules).
- [template]: Update Antigravity settings comment (v.1.0.6).
- [template]: Update `AGENTS.md` and `AGENTS.plugin.md` to 1.0.9: add a Context And Reading section so agents read only the files the request needs.
- [template]: Update `AGENTS.md` and `AGENTS.plugin.md` to 1.0.10: add Bionic / LM Studio skill invocation (`@<name>`) and ask Bionic to read the global `~/.agents/AGENTS.md`.
- [template]: Update `AGENTS.md` and `AGENTS.plugin.md` to v.1.0.11: require every agent to read and apply the global `~/.agents/AGENTS.md` before doing anything in the repo.
- [template]: Update `AGENTS.md` and `AGENTS.plugin.md` to v.1.0.12: add the Git HARD RULES and authorization procedure, drop the read-global-instructions line.
- [template]: Version `SHARED-AGENTS.md` and `SHARED-AGENTS-PLUGIN.md` (v.1.0.0).
- [template]: Document Bionic / LM Studio in `SHARED-AGENTS.md`, `SHARED-AGENTS-PLUGIN.md` and `.agents/README.md` (v.1.0.5).
- [template]: Add names to all shared rules, update both agent README files to v.1.0.6, and synchronize rule versions with their pointers.
- [template]: Update the `verify-agent-context` skill to v.1.0.6: report the global instruction file, the global `~/.agents/AGENTS.md` master and global settings, and group skills by source.
- [package]: Bump `javascript-obfuscator` to v.5.10.1.
- [package]: Bump `rollup` to v.4.68.2.
- [package]: Bump `vitest` and `@vitest/coverage-v8` to v.5.1.0.
- [package]: Bump `oxfmt` to v.0.78.0.
- [package]: Bump `oxlint` to v.1.93.0.
- [package]: Bump `oxlint-tsgolint` to v.7.0.2006.
- [agents]: Update `.agents/README.md` to v.1.0.6: document shared rule names and refresh the testing examples.
- [agents]: Update testing instructions to v.1.0.8: add `name` to the shared rule and synchronize Claude and Copilot pointer versions.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.7] - 2026-11-01

### Changed

- [template]: Move `git commit` and `git push` from `deny` to `ask` in the Claude Code settings.
- [template]: Change `git commit` and `git push` from `forbidden` to `prompt` in the Codex rules.
- [template]: Move `git commit` and `git push` from `deny` to `ask` in the Antigravity settings.
- [template]: Branch protection ruleset targets all branches except `claude/**`, `codex/**` and `copilot/**`.
- [template]: Branch protection ruleset requires the `Analyze` and `Run tests and collect coverage` checks and extra approval for unattributed changes.
- [template]: Add the Tag protection ruleset.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.6] - 2026-11-01

### Changed

- [package]: Bump `rollup` to v.4.67.3.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.5] - 2026-10-30

### Added

- [upgrade]: Add `TOOLCHAIN.md` to the template and copy it to the destination repository.
- [upgrade]: Add `SHARED-AGENTS.md` to the template and copy it to the destination repository.
- [upgrade]: Select the expanded shared-agent guide for plugins and Matterbridge; clarify shared guidance and tool-specific configuration.

### Changed

- [package]: Bump `rollup` to v.4.66.0.
- [package]: Bump `@types/node` to v.26.6.6.
- [agents]: Update `AGENTS.md` to v.1.0.8 with commit sign-off guidance.
- [vscode]: Update `.vscode/settings.json` to v.1.0.17.
- [scripts]: Update `downloads.mjs` to v.2.2.0 in the package and the template: report that npm has no download data yet, instead of failing, when the npm API answers 404 for a newly published package.
- [template]: Enable `git.alwaysSignOff` in VS Code settings and update commit message instructions to v.1.0.1 so Git adds the sign-off at commit time.
- [template]: Update `AGENTS.md` and `AGENTS.plugin.md` to 1.0.8: agents must not add a `Signed-off-by:` trailer or any personal email to commit messages.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.4] - 2026-10-28

### Changed

- [upgrade]: Install jsdom in root devDependencies when `automator.frontend` is true.
- [upgrade]: Align frontend package scripts with the frontend template when `automator.frontend` is true.
- [upgrade]: Copy frontend TypeScript and Vitest configuration from the template when `automator.frontend` is true.
- [template]: Update `.vscode/tasks.json` to 1.0.8: add `local` after `--pack` in the `Pack`, `Pack Minify` and `Pack Obfuscate` tasks.
- [template]: Update the plugin frontend guide to v.1.0.1: build API URLs from Vite's base URL to preserve Home Assistant Ingress paths.
- [package]: Bump `rollup` to v.4.65.1.
- [package]: Bump `oxfmt` to v.0.75.0.
- [package]: Bump `oxlint` to v.1.90.0.

### Fixed

- [scripts]: Update `downloads.mjs` to v.2.1.0 in the package and the template: query an explicit 30-day date range instead of the npm `last-month` period, which returns stale data.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.3] - 2026-10-24

### Added

- [template]: Add the Copilot `Matterbridge` custom agent (`.github/agents/matterbridge.agent.md`) to the plugin template.
- [scripts]: Add the Bun tests of the scripts from matterbridge-native in `scripts/buntest`, run by `npm run test:bun`. The `prepublish-clean` tests cover v.2.2.0.
- [upgrade]: When the package has `scripts/buntest`, remove the `'**/scripts/**'` ignore patterns from `bunfig.toml`, so Bun runs the script tests and measures their coverage.
- [upgrade]: Add `automator.minify`, which adds `minify` to the `prepublishOnly` esbuild step when `automator.bundle` is enabled.
- [template]: Update `.vscode/tasks.json` to 1.0.6 with the `Bundle`, `Minify` and `Obfuscate` tasks (`mb-run --esbuild`, with `minify` and `minify obfuscate`) and the `Pack`, `Pack Minify` and `Pack Obfuscate` tasks (`mb-run --pack`, with `minify` and `minify obfuscate`), plus the `Docker: Ubuntu Install`, `Docker: Debian Install` and `Docker: Alpine Install` tasks.

### Changed

- [upgrade]: Remove the `bundle` and `obfuscate` scripts, replaced by the `Bundle`, `Minify` and `Obfuscate` VS Code tasks.
- [upgrade]: Drop `npm pkg delete devDependencies scripts automator` from `prepublishOnly`: `scripts/prepublish-clean.mjs` now deletes those fields.
- [upgrade]: With `automator.bundle`, `prepublishOnly` builds with `npx --yes mb-run@latest --esbuild` (plus `minify`/`obfuscate` when enabled) instead of `npm run cleanBuildProduction`.
- [upgrade]: Stop installing `esbuild`, `javascript-obfuscator`, `rollup`, `rollup-plugin-dts` and `@typescript/typescript6` as devDependencies (mb-run ships them), and remove them from packages that have them.
- [upgrade]: Run `npm-check-updates@latest` in the `checkDependencies` and `updateDependencies` scripts (also in the frontend template), so npx never reuses a stale cached version.
- [upgrade]: Always remove `scripts/esbuild.mjs` from packages, since `mb-run --esbuild` supersedes it; the template keeps it.
- [template]: Update the testing rule to 1.0.6 from matterbridge (run `bun test` only through `npm run test:bun`, new Bun vs Vitest section).
- [template]: Update `CLAUDE.md` (1.0.6), `GEMINI.md` (1.0.1) and `copilot-instructions.md` (1.0.7) from matterbridge, dropping the hardcoded `/verify-agent-context` skill example.
- [template]: Align `.codex/rules/default.rules` to 1.0.7 and `.agents/README.md` to 1.0.3 with matterbridge (note that skill mirrors also offer the skill through their `description`).
- [template]: Update `AGENTS.md` and `AGENTS.plugin.md` to 1.0.6 with the generic wording from matterbridge (oxfmt formatting, TypeScript and ESM, documentation beyond README.md).
- [template]: Update the plugin `verify-agent-context` skill to 1.0.4 (reports folder, worktree and branch first) and align every skill mirror description.
- [template]: Update the plugin `matterbridge.instructions.md` rule to 1.0.3 from matterbridge (Chapter 16 Camera devices from `matterbridge/devices/camera`).
- [template]: Update `AGENTS.md`, `AGENTS.plugin.md` and `CLAUDE.md` to 1.0.7 (run `npm run lint:fix` only when asked, matching the agent deny lists; `bun test` only through `npm run test:bun`; clearer `matterbridge` rule bullet).
- [template]: Update the testing rule to 1.0.7 (also names `*.spec.ts`, matching the globs of its Claude and Copilot pointers).
- [template]: Update `.agents/README.md` to 1.0.4 (where Copilot instruction and skill pointers keep their version, pointer file naming) and the `verify-agent-context` skill to 1.0.5 (mirrors defer to every step of the check).
- [upgrade]: Run `scripts/git-sync-dev.mjs` in the `git:merge:dev` and `git:rebase:dev` scripts (timestamped backup branch instead of the fixed `dev-backup-001`).
- [upgrade]: Drop Node.js 20 from `engines.node` (`>=22.13.0 <23.0.0 || >=24.0.0 <25.0.0 || >=26.0.0 <27.0.0`), matching matterbridge 3.11.0 and Vitest 5.
- [template]: Drop Node.js 20.19 from the supported versions in `AGENTS.md`/`AGENTS.plugin.md` and from the `build.yml` comment.
- [template]: Update `.codex/config.toml` to 1.0.6 with a comment that the `:workspace` default is intentional and the `matterbridge_safe`/`matterbridge_unsafe` profiles are opt-in.
- [template]: Update `.vscode/tasks.json` to 1.0.7: the Docker install tasks download the install script to a file and run it only after a complete download, instead of `curl | bash`.
- [package]: Bump `rollup` to v.4.65.0.
- [package]: Bump `oxfmt` to v.0.74.0.
- [package]: Bump `oxlint` to v.1.89.0.
- [package]: Bump `oxlint-tsgolint` to v.7.0.2005.

### Fixed

- [scripts]: Update `scripts/git-sync-dev.mjs` and its template to v.2.1.0: stop before the backup when `origin/dev` has commits that the local `dev` lacks, since the force push after the rebase dropped them (the fetch made `--force-with-lease` always pass), and add `--force-if-includes`.
- [upgrade]: Skip OS junk files (`.DS_Store`, `Thumbs.db`, `desktop.ini`) when copying template folders, so they no longer leak into packages.
- [template]: Fix `CODEOWNERS` to `* @Luligu`: the bare `@Luligu` line assigned no owner to any file.
- [scripts]: Update `scripts/prepublish-clean.mjs` and its template to v.2.2.0: reject unknown arguments (a mistyped `--dry-run` no longer deletes) and log every removed path with a final summary, like `clean.mjs` and `deep-clean.mjs`. Removal errors are warnings, so they never block the publish.
- [scripts]: `scripts/prepublish-clean.mjs` v.2.2.0 also deletes `devDependencies`, `scripts` and `automator` from package.json (and from every workspace with `--workspaces`, where the root also loses `workspaces`). It reads the workspaces before deleting the field.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.2] - 2026-10-18

### Added

- [esbuild]: Add the `obfuscate` keyword to `--esbuild`, which obfuscates every bundled JavaScript file with `javascript-obfuscator` (same settings as the vendored `scripts/esbuild.mjs`), keeping bin launcher shebangs.
- [pack]: Add the `obfuscate` keyword to `--pack`, passed through to the esbuild step.

### Changed

- [dts]: Bundle library declarations again with `rollup` and `rollup-plugin-dts` after the declaration-only emit, using `@typescript/typescript6` for the compiler API that TypeScript 7 removed.
- [package]: Add the `@typescript/native` alias of `typescript` 7 so `node_modules/.bin/tsc` runs TypeScript 7 instead of the TypeScript 6 pulled in by `@typescript/typescript6`.
- [esbuild]: Remove the per-file declarations superseded by the bundled declaration entries, so `dist` holds only bundled output.
- [pack]: Exclude the redirected source bin launchers from `files`, so they no longer ship in the tarball.
- [scripts]: Update `scripts/prepublish-clean.mjs` and its template to v.2.1.0: also remove `bun.lock`.
- [scripts]: Update `scripts/deep-clean.mjs` and its template to v.2.1.0: also remove the `tmp` directory.

### Fixed

- [pack]: Generate the shipped `npm-shrinkwrap.json` in an isolated temporary directory, so workspace links (npm 10) and `npm link` symlinks in `node_modules` no longer leak into it.
- [dts]: Bundle all declaration entries in one Rollup run with shared chunks in `dist/_chunks/`, so classes exported from several subpaths are declared once and stay assignable across them.
- [esbuild]: Keep every package import external unless it is a workspace package or listed in `automator.esbuild.bundle`, and warn about imported packages no `package.json` declares, instead of bundling a second copy of them.
- [dts]: Drop `--composite` (rejected by `tsc --build`, TS5094) and add `--force` to the monorepo declaration build, so monorepo libraries bundle again.
- [pack]: Keep the final newline when restoring `package.json` and `tsconfig*.json` files.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.1] - 2026-10-17

### Changed

- [template]: Update `vitest.config.ts` to 2.0.9 with a JUnit reporter writing `.cache/vitest/junit.xml`.
- [template]: Update `bunfig.toml` to 1.0.3 with `/**` directory ignore patterns and a JUnit reporter writing `.cache/bun/junit.xml`.

### Fixed

- [template]: Install optional frontend dependencies before plugin lint in CI, coverage and publish workflows.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.1.0] - 2026-10-16

### Added

- [upgrade]: Add the `bundle` and `obfuscate` scripts (esbuild, with `--declaration` for libraries) when `automator.bundle` / `automator.obfuscate` are enabled.
- [template]: Update `scripts/esbuild.mjs` to 2.0.0 with `--external`, `--entry-points`, `--dry-run`, `--version` and `--help` options.

### Changed

- [template]: Rename `.gitignore.txt`, `.oxfmtrc.root.json` and `.oxlintrc.root.json` to `.gitignore.template`, `.oxfmtrc.json.template` and `.oxlintrc.json.template`.
- [upgrade]: Merge `automator.ignore.git`, `automator.ignore.oxfmt`, `automator.ignore.oxlint` and `automator.ignore.vitest` into `.gitignore`, `.oxfmtrc.json`, `.oxlintrc.json` and `vitest.config.ts`.
- [upgrade]: Update `.vscode/tasks.json` between the `DO NOT EDIT` markers from `template/.vscode/tasks.json` when `.vscode/tasks.json` already exists.
- [upgrade]: Remove `scripts/bun-bundle.mjs` when `automator.bun` is not enabled.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.4] - 2026-10-03

### Changed

- [upgrade]: Replace the legacy `vite.config.ts` with `vitest.config.ts` and update test-runner detection.
- [template]: Rename the bundled vendor directory to template and update runtime paths, package files and exclusions.
- [upgrade]: Merge local `.oxfmtignore` and `.oxlintignore` patterns into the generated configurations.

### Fixed

- [devcontainer]: Remove the `apps/frontend/node_modules` volume from the plugin `devcontainer.json` files (node and bun) when the plugin has no `apps/frontend/package.json`, so Docker no longer creates an empty `apps/frontend` in the workspace.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.3] - 2026-10-02

### Added

- [scripts]: Sync the own and vendored `scripts/*.mjs` to v.2.0.0 from matterbridge-native (adds `--help`, `--version` and `--dry-run` to `git-sync-dev.mjs`) and add `bun-bundle.mjs`.

### Fixed

- [oxc]: Exclude `scripts` directories from the vendored root lint and format configs.
- [upgrade]: Drop the npm-only `--no-fund --no-audit` flags from `bun link matterbridge` in the plugin `softReset:bun` script.
- [scripts]: Bump the vendored `scripts/clean.mjs` and `scripts/deep-clean.mjs` to v.1.3.1, which warn on unreadable paths instead of silently skipping them.
- [scripts]: Sync the own and vendored `scripts/*.mjs` with the latest versions from matterbridge-native (`clean.mjs` and `deep-clean.mjs` v.1.4.0, `prepublish-clean.mjs` v.1.2.0, the others v.1.1.0).
- [vendor]: Add the matterbridge-native exclusions (`artifacts`, `chip`, `tmp`, `.hutch`, `.cottontail-tmp`, plus `xmls` for oxc) to the vendored `.gitignore` v.1.0.4, `.oxfmtrc.json` v.1.0.8 and `.oxlintrc.json` v.1.0.20.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.2] - 2026-09-29

### Added

- [devcontainer]: Add [`Dev Container`](.devcontainer/README.md) v.2.2.0 with dual Node and Bun runtime support.
- [agents]: Add a [`shared setup`](.agents/README.md) for all agents: OpenAI Codex, Claude Code, GitHub Copilot and Google Gemini / Antigravity.
- [upgrade]: Add `automator.skipPublishWorkflow` to remove `.github/workflows/publish.yml` after the copy, for repositories that are never published to npm.
- [vscode]: Add `.github/commit-message-instructions.md` and point the VS Code Copilot "Generate Commit Message" button to it (`settings.json` v.1.0.13) for Conventional Commits.
- [styleguide]: Link the Conventional Commits spec and `.github/commit-message-instructions.md` in section 13 of the vendored `STYLEGUIDE.md`.
- [styleguide]: Add a Changelog section to the vendored `STYLEGUIDE.md`: Keep a Changelog format and Semantic Versioning, as stated in every fleet `CHANGELOG.md`.
- [version]: Add `--version` and `-v` to print the mb-run version. It works outside a package root and never changes any file.
- [scripts]: Bump the vendored `scripts/clean.mjs` and `scripts/deep-clean.mjs` to v.1.3.0, which log every removed path and a final summary with the elapsed time, add `--help` and `--version`, and reject unknown arguments.
- [upgrade]: Install `@typescript/typescript6`, `rollup` and `rollup-plugin-dts` alongside `esbuild` when `automator.bundle` is set. `rollup-plugin-dts` bundles the declarations through the legacy compiler API that TypeScript 7 (tsgo) removed, and its optional peer `@typescript/typescript6` supplies that API next to the `typescript` 7 used for the build.

### Fixed

- [styleguide]: Bump the vendored `STYLEGUIDE.md` to v.1.1.0 and audit it against the fleet config: fix the lux example (`+ 1`, no negative values), the import order, align commit types, JSDoc and file headers with lint and apply-style, replace the Copilot hints with an Agents section, and scope Matterbridge-only rules.
- [esbuild]: Bump the vendored `scripts/esbuild.mjs` to v.1.0.2, which logs each obfuscated file. With the declaration bundling dependencies now installed, `npm run bundle` and `npm run obfuscate` work again under tsgo.
- [upgrade]: Install `@types/node` unpinned again. DefinitelyTyped no longer lets the last published Node.js line take over the `latest` dist-tag, so the `@types/node@24` pin on the LTS major is obsolete and was already being superseded by the `ncu -u` pass of `--update`.
- [upgrade]: Select the Matterbridge rules by package name instead of by `isMonorepo`. Any repository with a `workspaces` field was treated as the Matterbridge monorepo and received the plugin variants of `.agents`, `.claude`, `.github` and `AGENTS.md`, pulling the `matterbridge`, `plugin-frontend` and `chip-tests` rules, the plugin workflows and the plugin issue template into unrelated monorepos.
- [upgrade]: Keep the scripts of a workspace package when it sets `automator.skipPackageJson`. Workspace packages that own their scripts, such as an Electron app with its `electron-builder` targets, lost them on every upgrade.

### Changed

- [antigravity]: Bump the vendored `.antigravity/settings.json` to v.1.0.5: count the removed sandboxing comments and allow the read-only git commands already approved in `.vscode/settings.json`.
- [vscode]: Bump the vendored `.vscode/settings.json` to v.1.0.14: ask before dependency installs and removals and approve `npm run test:watch` and `npm run test:verbose`, in sync with `.antigravity/settings.json`.
- [scripts]: Remove the obsolete `eslint-disable` comments from the vendored `scripts/*.mjs` and bump each touched script's patch version.
- [scripts]: Make the vendored `scripts/*.mjs` pass oxlint: file-level `no-console` disables, behavior-preserving fixes, and local disables where a fix would change runtime behavior.
- [esbuild]: Make the vendored `scripts/esbuild.mjs` pass oxlint: file-level `no-console` disable, JSDoc descriptions and an optional chain.
- [oxlint]: Bump the vendored `.oxlintrc.root.json` to v.1.0.19: lint `scripts/` and `bin/`, and ignore `docs/**`, `**/tmp/**` and `**/bun.lock`.
- [oxfmt]: Bump the vendored `.oxfmtrc.root.json` to v.1.0.7: ignore `docs/**`, `**/tmp/**` and `**/bun.lock`, and drop the `scripts/*.html` and `eslint.config.js` ignores.
- [scripts]: Remove the unused vendored `scripts/run-automator.mjs`, which every upgrade deleted right after copying it.
- [upgrade]: Delete the obsolete `scripts/install-experimental.mjs` from upgraded repositories.
- [version]: Breaking change: rename `--version [tag]` to `--set-version [tag]`, so `--version` no longer rewrites `package.json`. The old `mb-run --version <tag>` form exits with an error pointing to `--set-version`.
- [package]: Upgrade package.
- [package]: Bump `oxfmt` to v.0.71.0.
- [package]: Bump `oxlint` to v.1.86.0.
- [package]: Bump `oxlint-tsgolint` to v.7.0.2003.
- [package]: Bump `vitest` to v.5.0.2.
- [package]: Bump `@vitest/coverage-v8` to v.5.0.2.
- [package]: Bump `@types/node` to v.26.6.3.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.1] - 2026-09-12

### Added

- [agents]: Add the shared agent stack to the vendor directory: `.agents` is now the single source of truth (`.agents/README.md`, `.agents/rules/<topic>.instructions.md`, `.agents/skills/<name>/SKILL.md`), with `.agents-plugin` and `.claude-plugin` holding the plugin variants next to the existing `.github-plugin`.
- [agents]: Add the `verify-agent-context` skill, mirrored as a pointer in `.claude/skills` and `.github/skills`.
- [agents]: Add Gemini / Antigravity support with `GEMINI.md` and `.antigravity/settings.json` v.1.0.0.

### Fixed

- [upgrade]: Pin `@types/node` to the active Node.js LTS major (`@types/node@24`) instead of installing it unpinned. DefinitelyTyped maintains several Node.js lines in parallel and publishes them newest first, so the oldest maintained line is published last and takes over the `latest` dist-tag: resolving `latest` returned a different line depending on the day, and `--save-exact` froze that arbitrary value into every repository.

### Changed

- [agents]: Turn `.claude/rules`, `.claude/skills`, `.github/instructions` and `.github/skills` into pointers to `.agents`, so guidance is written once and never copied.
- [agents]: Turn `CLAUDE.md` v.1.0.3, `GEMINI.md` and `.github/copilot-instructions.md` v.1.0.3 into thin entry points that read `AGENTS.md` v.1.0.3.
- [agents]: Require an explicit confirmation for `mb-run` in every shape (`mb-run`, `npx mb-run`, `bunx mb-run`) across `.claude/settings.json` v.1.0.8, `.codex/rules/default.rules` v.1.0.5, `.antigravity/settings.json` v.1.0.1 and `.vscode/settings.json` v.1.0.12: it rewrites vendored files and `package.json`.
- [agents]: Add the hard rule that `tsc`, `vitest`, `oxlint` and `oxfmt` are never invoked directly, and enforce it in `.claude/settings.json` v.1.0.7, `.codex/rules/default.rules` v.1.0.4, `.antigravity/settings.json` and `.vscode/settings.json` v.1.0.11.
- [vscode]: Enable `chat.useAgentsMdFile` and `chat.useNestedAgentsMdFiles` in `.vscode/settings.json` so VS Code loads `AGENTS.md` as always-on instructions, and align `chat.tools.terminal.autoApprove` with the other agents.
- [upgrade]: Select the plugin or the plain variant of `.agents` and `.claude` instead of copying one set and deleting the extra files afterwards, and remove the files left over from the previous layout.
- [agents]: Scope the Matterbridge endpoint rule to `src/module.ts` (`paths:` for Claude Code, `applyTo:` for Copilot) so it auto-loads on a plugin's entry point: it was the only rule with no trigger declared, which left it never applied now that the mirrors are pointers.
- [upgrade]: Append `localAgents.md` to `AGENTS.md` only. `CLAUDE.md` and `GEMINI.md` now read it through `@AGENTS.md` and Copilot loads `AGENTS.md` natively, so the previous extra appends to `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md` would duplicate the repository-local guidance.
- [github]: Quote the `.github/ISSUE_TEMPLATE` front matter with single quotes so it matches what oxfmt produces. The plain copies used double quotes while the `.github-plugin` copies already used single quotes, so every non-plugin repository was handed files the formatter rewrote on arrival.
- [vscode]: Rename the vendored `.vscode/settings.native.json` and `.vscode/extensions.native.json` to `settings.json` and `extensions.json`, and drop the stale eslint/prettier copies they shadowed: only the native pair was ever copied.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.0] - 2026-08-29

### Added

- [bun]: Add Bun version, install, binary, cache, and global module information to `--info`, including the related environment variable values.
- [self]: Check npm in a background worker for newer mb-run releases and log a warning when an update is available.
- [install]: Extract dependency installation and Matterbridge plugin linking into `runInstall()`.
- [devcontainer]: Add Dev Container (Bun and Node) v.2.0.0.

### Changed

- [devcontainer]: Bump Dev Container config to v.1.2.0.
- [dts]: Replace third-party declaration bundling with TypeScript declaration-only emit while TypeScript 7-compatible bundlers are unavailable.
- [build]: Drop the `tsgo` native preview compiler; `--build`, `--typecheck`, and `--watch` now always use `tsc`.
- [lint]: Bump the Oxc toolchain (`oxlint`, `oxfmt`, `oxlint-tsgolint`) and disable the new `node/no-top-level-await` rule, since the Matterbridge ecosystem is pure ESM with no `require(esm)` consumers.
- [package]: Bump `oxfmt` to v.0.65.0.
- [package]: Bump `oxlint` to v.1.80.0.
- [package]: Bump `@types/node` to v.26.4.0.
- [package]: Bump `esbuild` to v.0.28.2.
- [package]: Bump `npm-check-updates` to v.23.1.0.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.5] - 2026-07-12

### Added

- [automator]: Add `app` flag to signal an app package, skipping the `scripts` folder copy, tsconfig modifications, script field setup, and the required `engines` field warning.
- [automator]: Add `skipPackageJson` flag to skip package.json script field setup and `npm pkg set` updates.
- [automator]: Add `skipTsconfig` flag to skip tsconfig file modifications.
- [automator]: Add `skipDevContainer` flag to skip the `.devcontainer` copy.
- [automator]: Add `private` flag to skip the required package.json field warnings (homepage, main, types, exports, bugs, funding, keywords) and the CODE_OF_CONDUCT.md, CONTRIBUTING.md, and LICENSE copy for private packages.
- [automator]: Add `jestTypes` and `vitestTypes` flags to install `@types/jest` and `vitest` type packages independently of the Jest/Vitest test runners.
- [automator]: Add `bundle` and `obfuscate` overrides to enable bundling and obfuscation from package.json.

### Changed

- [automator]: Workspace packages now run `npm install`/`npm prune` from the monorepo root instead of installing devDependencies per package.
- [package]: Update agents instructions.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.4] - 2026-07-08

### Added

- [typescript]: Hold typescript to 6.0.3 for other packages compatibility and keep tsgo.

### Changed

- [package]: Update agents instructions.
- [package]: Update dependencies.
- [package]: Upgrade package.
- [codex]: Update codex configuration.
- [vscode]: Update vscode extensions.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.3] - 2026-07-06

### Added

- [copilot]: Update VS Code settings to version 1.0.7 and add terminal auto-approve configurations.
- [claude]: Update Claude settings to version 1.0.4 and add terminal auto-approve configurations.
- [package]: Apply style.

### Changed

- [package]: Update dependencies.
- [workflows]: Set node-version matrix back to: [22.x, 24.x, 26.x].
- [package]: Add vendor to files.

### Fix

- [claude]: Fix malformed settings.json.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.2] - 2026-07-01

### Added

- [upgrade]: Add bun and buntest to upgrade.

### Changed

- [package]: Update dependencies.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.1] - 2026-06-27

- [package]: Initial release.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>
