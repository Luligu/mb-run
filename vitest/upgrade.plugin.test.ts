/**
 * @file vitest/upgrade.plugin.test.ts
 * @description This file contains the tests for upgrading plugin packages.
 * @author Luca Liguori
 */

import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('node:child_process', () => ({ execSync: vi.fn() }));
vi.mock('../src/cache.js', () => ({ resolveWorkspacePackageJsonPaths: vi.fn().mockResolvedValue([]) }));
vi.mock('../src/clean.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/clean.js')>();
  return { ...actual, emptyDir: vi.fn() };
});
vi.mock('../src/helpers.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/helpers.js')>();
  return {
    ...actual,
    isLibrary: vi.fn().mockResolvedValue(false),
    isMonorepo: vi.fn().mockResolvedValue(false),
    isPlugin: vi.fn().mockResolvedValue(true),
  };
});

import { execSync } from 'node:child_process';

import { resolveWorkspacePackageJsonPaths } from '../src/cache.js';
import { isLibrary, isMonorepo, isPlugin } from '../src/helpers.js';
import { removeFrontendMount, runUpgrade } from '../src/upgrade.js';

let rootDir = '';

async function writeFixture(fileName: string, content: string): Promise<void> {
  const filePath = path.join(rootDir, fileName);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, content, 'utf8');
}

describe('upgrade plugin package', () => {
  beforeEach(async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    rootDir = await mkdtemp(path.join(os.tmpdir(), 'mb-run-upgrade-plugin-'));
    await writeFixture(
      'package.json',
      JSON.stringify(
        {
          name: 'upgrade-plugin-fixture',
          version: '1.0.0',
          description: 'A fixture for upgrade tests',
          homepage: 'https://example.com',
          type: 'module',
          main: 'dist/module.js',
          types: 'dist/module.d.ts',
          exports: { '.': './dist/module.js' },
          repository: { type: 'git', url: 'https://example.com/upgrade-plugin-fixture.git' },
          bugs: { url: 'https://example.com/upgrade-plugin-fixture/issues' },
          funding: { type: 'custom', url: 'https://example.com/funding' },
          keywords: ['fixture'],
          engines: { node: '>=20' },
          license: 'Apache-2.0',
          author: 'Fixture Author',
          files: ['dist'],
          automator: { jest: true, vitest: true },
          scripts: { start: 'node existing.js' },
          devDependencies: { jest: '0.0.0', keep: '1.0.0', typescript: '0.0.0', vitest: '0.0.0' },
        },
        null,
        2,
      ),
    );
    await writeFixture('LICENSE', 'fixture license\n');
    await writeFixture('localAgents.md', '## Repository specific instructions\n');
    await writeFixture('.github/agents/matterbridge.agent.md', 'obsolete\n');
    await writeFixture('README.md', 'yellow-button.png src="matterbridge.svg"\n');
    await writeFixture('CHANGELOG.md', 'yellow-button.png build-matterbridge-plugin.yml\n');
    await writeFixture('.devcontainer/devcontainer.json', 'obsolete\n');
    await writeFixture('.devcontainer/postCreateCommand.sh', 'obsolete\n');
    await writeFixture('.devcontainer/postStartCommand.sh', 'obsolete\n');
    for (const fileName of ['yellow-button.png', 'bmc-button.svg', 'matterbridge.svg', 'scripts/runAutomator.mjs']) {
      await writeFixture(fileName, 'obsolete\n');
    }
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    await rm(rootDir, { recursive: true, force: true });
  });

  it.each([true, false])('replaces the legacy runner when CHIP support is %s', async (chip) => {
    const pkg = JSON.parse(await readFile(path.join(rootDir, 'package.json'), 'utf8')) as { automator: { chip?: boolean } };
    pkg.automator.chip = chip;
    await writeFixture('package.json', JSON.stringify(pkg));
    await writeFixture('scripts/run-chip-tests.mjs', 'legacy runner');
    await runUpgrade({ rootDir, isWindows: process.platform === 'win32', dryRun: false });
    expect(existsSync(path.join(rootDir, 'scripts/run-chip-tests.mjs'))).toBe(false);
    expect(existsSync(path.join(rootDir, 'scripts/run-chip-test.mjs'))).toBe(chip);
    const copiedRunner = chip ? await readFile(path.join(rootDir, 'scripts/run-chip-test.mjs'), 'utf8') : undefined;
    const expectedRunner = chip ? await readFile(new URL('../template/scripts/run-chip-test.mjs', import.meta.url), 'utf8') : undefined;
    expect(copiedRunner).toBe(expectedRunner);
  });

  it('upgrades a plugin package with Jest and Vitest', async () => {
    await runUpgrade({ rootDir, isWindows: process.platform === 'win32', dryRun: false, enableJest: true, enableVitest: true });

    const packageJson = JSON.parse(await readFile(path.join(rootDir, 'package.json'), 'utf8')) as {
      devDependencies: Record<string, string>;
      scripts: Record<string, string>;
    };
    const [readme, changelog, agents, claude, gemini, copilot] = await Promise.all([
      readFile(path.join(rootDir, 'README.md'), 'utf8'),
      readFile(path.join(rootDir, 'CHANGELOG.md'), 'utf8'),
      readFile(path.join(rootDir, 'AGENTS.md'), 'utf8'),
      readFile(path.join(rootDir, 'CLAUDE.md'), 'utf8'),
      readFile(path.join(rootDir, 'GEMINI.md'), 'utf8'),
      readFile(path.join(rootDir, '.github/copilot-instructions.md'), 'utf8'),
    ]);

    expect(packageJson.devDependencies).toEqual({ keep: '1.0.0' });
    expect(packageJson.scripts).toMatchObject({
      'start': 'matterbridge',
      'add': 'matterbridge --add .',
      'remove': 'matterbridge --remove .',
      'link': 'npm link --no-fund --no-audit matterbridge',
      'test:vitest': 'vitest run',
    });
    expect(readme).toContain('bmc-button.svg');
    expect(readme).toContain('https://matterbridge.io/assets/matterbridge.svg');
    expect(changelog).toContain('build.yml');
    expect(agents).toContain('.agents/rules/testing.instructions.md');
    expect(agents).toContain('.agents/rules/matterbridge.instructions.md');
    expect(agents).toContain('.agents/rules/chip-tests.instructions.md');
    expect(await readFile(path.join(rootDir, 'SHARED-AGENTS.md'), 'utf8')).toBe(await readFile(new URL('../template/SHARED-AGENTS-PLUGIN.md', import.meta.url), 'utf8'));
    expect(existsSync(path.join(rootDir, 'SHARED-AGENTS-PLUGIN.md'))).toBe(false);
    // localAgents.md is appended to AGENTS.md only: the other entry points reach it through AGENTS.md, so a second copy would duplicate it
    expect(agents).toContain('## Repository specific instructions');
    expect(claude).not.toContain('## Repository specific instructions');
    expect(gemini).not.toContain('## Repository specific instructions');
    expect(copilot).not.toContain('## Repository specific instructions');

    for (const fileName of [
      '.agents/README.md',
      '.agents/rules/testing.instructions.md',
      '.agents/rules/matterbridge.instructions.md',
      '.agents/rules/plugin-frontend.instructions.md',
      '.agents/rules/chip-tests.instructions.md',
      '.agents/skills/verify-agent-context/SKILL.md',
      '.antigravity/settings.json',
      '.claude/settings.json',
      '.claude/rules/matterbridge/matterbridge.instructions.md',
      '.claude/rules/testing/testing.instructions.md',
      '.claude/skills/verify-agent-context/SKILL.md',
      '.devcontainer/bun/devcontainer.json',
      '.devcontainer/node/devcontainer.json',
      '.github/agents/matterbridge-no-delegate.agent.md',
      '.github/agents/matterbridge-orchestrator.agent.md',
      '.github/instructions/matterbridge/matterbridge.instructions.md',
      '.github/instructions/testing/testing.instructions.md',
      '.github/skills/verify-agent-context/SKILL.md',
      'AGENTS.md',
      'CLAUDE.md',
      'GEMINI.md',
      'jest.config.js',
      'vitest.config.ts',
      'CODE_OF_CONDUCT.md',
    ]) {
      expect(existsSync(path.join(rootDir, fileName))).toBe(true);
    }
    for (const fileName of [
      '.devcontainer/devcontainer.json',
      '.devcontainer/postCreateCommand.sh',
      '.devcontainer/postStartCommand.sh',
      '.github/agents/matterbridge.agent.md',
      'yellow-button.png',
      'bmc-button.svg',
      'matterbridge.svg',
      'scripts/runAutomator.mjs',
    ]) {
      expect(existsSync(path.join(rootDir, fileName))).toBe(false);
    }

    expect(vi.mocked(isPlugin)).toHaveBeenCalledWith(rootDir);
    expect(vi.mocked(isLibrary)).toHaveBeenCalledWith(rootDir);
    expect(vi.mocked(isMonorepo)).toHaveBeenCalledWith(rootDir);
    expect(vi.mocked(resolveWorkspacePackageJsonPaths)).toHaveBeenCalledWith(rootDir);
    expect(vi.mocked(execSync)).toHaveBeenCalledWith(expect.stringContaining('keywords[]=matterbridge'), expect.objectContaining({ cwd: rootDir, stdio: 'inherit' }));
    expect(vi.mocked(execSync)).toHaveBeenCalledWith('npm link --no-fund --no-audit matterbridge', expect.objectContaining({ cwd: rootDir, stdio: 'inherit' }));
  });

  it('adds the npm downloads badge script and the workflow of the plugin template', async () => {
    await runUpgrade({ rootDir, isWindows: process.platform === 'win32', dryRun: false, enableJest: false, enableVitest: true });

    expect(await readFile(path.join(rootDir, 'scripts/badges.mjs'), 'utf8')).toBe(await readFile(new URL('../template/scripts/badges.mjs', import.meta.url), 'utf8'));
    expect(await readFile(path.join(rootDir, '.github/workflows/badges.yml'), 'utf8')).toBe(
      await readFile(new URL('../template/.github-plugin/workflows/badges.yml', import.meta.url), 'utf8'),
    );
  });

  describe('apps/frontend/node_modules dev container volume', () => {
    const frontendMount = 'target=${containerWorkspaceFolder}/apps/frontend/node_modules,type=volume';

    it('removes the volume from the node and bun devcontainer.json when the plugin has no frontend', async () => {
      await runUpgrade({ rootDir, isWindows: process.platform === 'win32', dryRun: false, enableJest: false, enableVitest: true });

      for (const runtime of ['node', 'bun']) {
        const devcontainer = await readFile(path.join(rootDir, '.devcontainer', runtime, 'devcontainer.json'), 'utf8');
        expect(devcontainer).not.toContain('apps/frontend/node_modules');
        expect(devcontainer).toContain('/node_modules,type=volume');
        expect(devcontainer).toContain('-cache,target=${containerWorkspaceFolder}/.cache,type=volume');
      }
    });

    it('leaves a missing devcontainer.json and a devcontainer.json without the volume untouched', async () => {
      const missing = path.join(rootDir, 'missing', 'devcontainer.json');
      const withoutMount = path.join(rootDir, 'devcontainer.json');
      await writeFixture('devcontainer.json', '{\n  "mounts": [\n    "source=x,target=/y,type=volume"\n  ]\n}\n');

      expect(removeFrontendMount(missing)).toBe(false);
      expect(removeFrontendMount(withoutMount)).toBe(false);
      expect(await readFile(withoutMount, 'utf8')).toBe('{\n  "mounts": [\n    "source=x,target=/y,type=volume"\n  ]\n}\n');
    });

    it('keeps the volume in the node and bun devcontainer.json when the plugin has a frontend', async () => {
      await writeFixture('apps/frontend/package.json', '{}\n');
      await runUpgrade({ rootDir, isWindows: process.platform === 'win32', dryRun: false, enableJest: false, enableVitest: true });

      for (const runtime of ['node', 'bun']) {
        expect(await readFile(path.join(rootDir, '.devcontainer', runtime, 'devcontainer.json'), 'utf8')).toContain(frontendMount);
      }
    });
  });
});
