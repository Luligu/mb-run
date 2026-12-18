/**
 * @file vitest/update.test.ts
 * @description This file contains the tests for the dependency update utilities.
 * @author Luca Liguori
 */

/* oxlint-disable unicorn/no-useless-undefined -- typed vitest mocks require the explicit undefined resolve/return value */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getSkipUpdate, runUpdate } from '../src/update.js';

vi.mock('npm-check-updates', () => ({
  run: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../src/helpers.js', () => ({
  parsePackageJson: vi.fn(),
}));

vi.mock('../src/logger.js', () => ({
  logWarning: vi.fn(),
}));

const { run: ncuRun } = await import('npm-check-updates');
const { parsePackageJson } = await import('../src/helpers.js');
const { logWarning } = await import('../src/logger.js');

const mockNcuRun = vi.mocked(ncuRun);
const mockParsePackageJson = vi.mocked(parsePackageJson);
const mockLogWarning = vi.mocked(logWarning);

const rootDir = '/fake/root';
const baseOpts = { rootDir, isWindows: false, dryRun: false };

describe('update', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockNcuRun.mockClear();
    mockParsePackageJson.mockClear();
    mockLogWarning.mockClear();
    mockNcuRun.mockResolvedValue(undefined);
    mockParsePackageJson.mockResolvedValue({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('runUpdate', () => {
    describe('dryRun: true', () => {
      it('returns early without calling ncuRun', async () => {
        await runUpdate({ ...baseOpts, dryRun: true });
        expect(mockNcuRun).not.toHaveBeenCalled();
      });

      it('returns early without reading package.json', async () => {
        await runUpdate({ ...baseOpts, dryRun: true });
        expect(mockParsePackageJson).not.toHaveBeenCalled();
      });
    });

    describe('plain package (no workspaces field)', () => {
      it('calls ncuRun without workspace options', async () => {
        mockParsePackageJson.mockResolvedValue({
          name: 'my-pkg',
          version: '1.0.0',
        });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledExactlyOnceWith({
          upgrade: true,
          silent: true,
          cwd: rootDir,
        });
      });
    });

    describe('workspace package (workspaces is a non-empty array)', () => {
      it('calls ncuRun with workspaces and root options', async () => {
        mockParsePackageJson.mockResolvedValue({
          name: 'my-ws',
          workspaces: ['packages/*'],
        });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledExactlyOnceWith({
          upgrade: true,
          workspaces: true,
          root: true,
          silent: true,
          cwd: rootDir,
        });
      });

      it('passes the rootDir as cwd', async () => {
        mockParsePackageJson.mockResolvedValue({
          workspaces: ['packages/a', 'packages/b'],
        });
        const customRoot = '/custom/workspace';
        await runUpdate({ ...baseOpts, rootDir: customRoot });
        expect(mockNcuRun).toHaveBeenCalledWith(expect.objectContaining({ cwd: customRoot }));
      });
    });

    describe('empty workspaces array', () => {
      it('treats an empty workspaces array as a plain package', async () => {
        mockParsePackageJson.mockResolvedValue({ workspaces: [] });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledWith({
          upgrade: true,
          silent: true,
          cwd: rootDir,
        });
      });
    });

    describe('non-array workspaces field', () => {
      it('treats a non-array workspaces field as a plain package', async () => {
        mockParsePackageJson.mockResolvedValue({ workspaces: 'packages/*' });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledWith({
          upgrade: true,
          silent: true,
          cwd: rootDir,
        });
      });

      it('treats an object workspaces field as a plain package', async () => {
        mockParsePackageJson.mockResolvedValue({
          workspaces: { packages: ['packages/*'] },
        });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledWith({
          upgrade: true,
          silent: true,
          cwd: rootDir,
        });
      });
    });

    describe('automator.skipUpdate', () => {
      it('passes the skipped packages as reject to ncuRun for a plain package', async () => {
        mockParsePackageJson.mockResolvedValue({ automator: { skipUpdate: ['rollup', '@types/*'] } });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledExactlyOnceWith({
          upgrade: true,
          silent: true,
          cwd: rootDir,
          reject: ['rollup', '@types/*'],
        });
        expect(mockLogWarning).not.toHaveBeenCalled();
      });

      it('passes the skipped packages as reject to ncuRun for a workspace package', async () => {
        mockParsePackageJson.mockResolvedValue({ workspaces: ['packages/*'], automator: { skipUpdate: ['rollup'] } });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledExactlyOnceWith({
          upgrade: true,
          workspaces: true,
          root: true,
          silent: true,
          cwd: rootDir,
          reject: ['rollup'],
        });
      });

      it('omits reject when skipUpdate is empty or automator has no skipUpdate', async () => {
        for (const automator of [{ skipUpdate: [] }, {}, null]) {
          mockNcuRun.mockClear();
          mockParsePackageJson.mockResolvedValue({ automator });
          await runUpdate(baseOpts);
          expect(mockNcuRun).toHaveBeenCalledExactlyOnceWith({
            upgrade: true,
            silent: true,
            cwd: rootDir,
          });
        }
        expect(mockLogWarning).not.toHaveBeenCalled();
      });

      it('ignores a non-array skipUpdate with a warning', async () => {
        mockParsePackageJson.mockResolvedValue({ automator: { skipUpdate: 'rollup' } });
        await runUpdate(baseOpts);
        expect(mockNcuRun).toHaveBeenCalledExactlyOnceWith({
          upgrade: true,
          silent: true,
          cwd: rootDir,
        });
        expect(mockLogWarning).toHaveBeenCalledExactlyOnceWith('automator.skipUpdate must be an array of package names, ignored: "rollup"');
      });
    });
  });

  describe('getSkipUpdate', () => {
    it('returns an empty array when the field is missing', () => {
      expect(getSkipUpdate(undefined)).toEqual([]);
      expect(mockLogWarning).not.toHaveBeenCalled();
    });

    it('trims entries and drops invalid ones with a warning', () => {
      expect(getSkipUpdate([' rollup ', '', '  ', 42, null, 'esbuild'])).toEqual(['rollup', 'esbuild']);
      expect(mockLogWarning).toHaveBeenCalledExactlyOnceWith('automator.skipUpdate entries must be non-empty strings, ignored: ["","  ",42,null]');
    });

    it('ignores a non-array value with a warning', () => {
      expect(getSkipUpdate({ rollup: true })).toEqual([]);
      expect(mockLogWarning).toHaveBeenCalledExactlyOnceWith('automator.skipUpdate must be an array of package names, ignored: {"rollup":true}');
    });
  });
});
