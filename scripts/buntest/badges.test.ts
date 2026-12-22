/**
 * @file scripts/buntest/badges.test.ts
 * @description This file contains the tests for badges.
 * @author Luca Liguori
 */

import { afterAll, afterEach, beforeEach, describe, expect, setSystemTime, spyOn, test, vi } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { badgeFileName, formatCount, main } from '../badges.mjs';

type Reply = { status: number; body: unknown; textFails?: boolean };

const log = spyOn(console, 'log').mockImplementation(() => {});
const warn = spyOn(console, 'warn').mockImplementation(() => {});
const error = spyOn(console, 'error').mockImplementation(() => {});

let registryReply: Reply;
let pointReply: (start: string, end: string) => Reply;
let gistReplies: Reply[];
let queue: Reply[];
let gistRequest: { url: string; init: RequestInit } | undefined;

// Every request is mocked, so the tests never reach npm or GitHub.
const fetch = spyOn(globalThis, 'fetch').mockImplementation((async (input: string | URL | Request, init?: RequestInit) => {
  const url = String(input);
  let reply = queue.shift();
  if (!reply) {
    if (url.startsWith('https://registry.npmjs.org/')) {
      reply = registryReply;
    } else if (url.startsWith('https://api.github.com/gists/')) {
      gistRequest = { url, init: init ?? {} };
      reply = gistReplies.shift() ?? { status: 200, body: {} };
    } else {
      const [, start, end] = /\/downloads\/point\/([\d-]+):([\d-]+)\//.exec(url) ?? [];
      reply = pointReply(start, end);
    }
  }
  if (reply.textFails) return { ok: false, status: reply.status, text: async () => Promise.reject(new Error('closed')) } as unknown as Response;
  return new Response(JSON.stringify(reply.body), { status: reply.status });
}) as unknown as typeof globalThis.fetch);

const gistId = '1c0a73ff2310197a1fe370ae884dad54';
const savedEnv = { GIST_ID: process.env.GIST_ID, GIST_TOKEN: process.env.GIST_TOKEN, PATH: process.env.PATH };

let root: string;
let pkgPath: string;

/**
 * Get everything printed to the console.
 *
 * @returns {string} The printed lines, joined by newlines.
 */
function output(): string {
  return log.mock.calls.map((call) => String(call[0])).join('\n');
}

/**
 * Get the URLs requested from npm, in the order they were sent.
 *
 * @returns {string[]} The URLs.
 */
function requested(): string[] {
  return fetch.mock.calls.map((call) => String(call[0]));
}

/**
 * Write a fake `gh` executable and make it the only command found in the PATH.
 *
 * @param {string} body - Body of the shell script.
 */
function fakeGh(body: string): void {
  const bin = path.join(root, 'bin');
  mkdirSync(bin, { recursive: true });
  writeFileSync(path.join(bin, 'gh'), `#!/bin/sh\n${body}\n`);
  chmodSync(path.join(bin, 'gh'), 0o755);
  process.env.PATH = bin;
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'badges-test-'));
  pkgPath = path.join(root, 'package.json');
  writeFileSync(pkgPath, JSON.stringify({ name: '@scope/fixture' }));
  registryReply = { status: 200, body: { time: { created: '2026-08-20T10:11:12.000Z' } } };
  pointReply = (start, end) => ({ status: 200, body: { start, end, package: '@scope/fixture', downloads: 1234567 } });
  gistReplies = [];
  queue = [];
  gistRequest = undefined;
  process.env.GIST_ID = gistId;
  process.env.GIST_TOKEN = 'secret-token';
  setSystemTime(new Date('2026-09-04T12:00:00Z'));
  log.mockClear();
  warn.mockClear();
  error.mockClear();
  fetch.mockClear();
});

afterEach(() => {
  setSystemTime();
  rmSync(root, { recursive: true, force: true });
  for (const key of ['GIST_ID', 'GIST_TOKEN', 'PATH'] as const) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

afterAll(() => {
  log.mockRestore();
  warn.mockRestore();
  error.mockRestore();
  fetch.mockRestore();
});

describe('formatCount', () => {
  test('should format a count with a metric suffix and one decimal', () => {
    expect(formatCount(0)).toBe('0');
    expect(formatCount(950)).toBe('950');
    expect(formatCount(1000)).toBe('1.0k');
    expect(formatCount(693_600)).toBe('693.6k');
    expect(formatCount(999_960)).toBe('1.0M');
    expect(formatCount(1_100_000)).toBe('1.1M');
    expect(formatCount(12_200_000)).toBe('12.2M');
    expect(formatCount(1_000_000_000)).toBe('1.0B');
    expect(formatCount(1_000_000_000_000)).toBe('1000.0B');
  });
});

describe('badgeFileName', () => {
  test('should build npm-<package name>.json, joining the scope of a scoped package with a dash', () => {
    expect(badgeFileName('matterbridge-zigbee2mqtt')).toBe('npm-matterbridge-zigbee2mqtt.json');
    expect(badgeFileName('@scope/name')).toBe('npm-scope-name.json');
  });
});

describe('badges.mjs', () => {
  test('should ship the same badge script in the package and template', () => {
    const script = readFileSync(new URL('../badges.mjs', import.meta.url), 'utf8');
    expect(readFileSync(new URL('../../template/scripts/badges.mjs', import.meta.url), 'utf8')).toBe(script);
  });

  test('should print the version when called with --version or -v', async () => {
    for (const flag of ['--version', '-v']) {
      expect(await main([flag], pkgPath)).toBe(0);
    }
    expect(log).toHaveBeenCalledWith(expect.stringMatching(/^\d+\.\d+\.\d+$/));
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should print the help when called with --help or -h', async () => {
    for (const flag of ['--help', '-h']) {
      expect(await main([flag], pkgPath)).toBe(0);
    }
    expect(log).toHaveBeenCalledWith(expect.stringContaining('Usage:'));
    expect(log).toHaveBeenCalledWith(expect.stringContaining('npm-<package name>.json'));
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should run main when executed directly', () => {
    const result = spawnSync(process.execPath, [path.resolve(import.meta.dirname, '..', 'badges.mjs'), '--version'], { encoding: 'utf8' });
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test('should print the badge without updating the gist with --dry-run or -n', async () => {
    for (const flag of ['--dry-run', '-n']) {
      expect(await main([flag], pkgPath)).toBe(0);
    }
    expect(output()).toContain('npm @scope/fixture: 1234567 downloads -> 1.2M (npm-scope-fixture.json)');
    expect(output()).toContain('[dry-run] Gist not updated');
    expect(gistRequest).toBeUndefined();
  });

  test.skipIf(process.platform === 'win32')('should dry run without a token and without a gist token configured', async () => {
    delete process.env.GIST_TOKEN;
    fakeGh('exit 1');
    expect(await main(['--dry-run'], pkgPath)).toBe(0);
    expect(gistRequest).toBeUndefined();
    expect(error).not.toHaveBeenCalled();
  });

  test('should sum the downloads from the creation day of the package to today and update the gist', async () => {
    expect(await main([], pkgPath)).toBe(0);
    expect(requested()).toEqual([
      'https://registry.npmjs.org/@scope%2Ffixture',
      'https://api.npmjs.org/downloads/point/2026-08-20:2026-09-04/@scope%2Ffixture',
      `https://api.github.com/gists/${gistId}`,
    ]);
    expect(gistRequest?.init.method).toBe('PATCH');
    const headers = gistRequest?.init.headers as Record<string, string>;
    expect(headers.authorization).toBe('Bearer secret-token');
    expect(JSON.parse(String(gistRequest?.init.body))).toEqual({
      files: { 'npm-scope-fixture.json': { content: `${JSON.stringify({ schemaVersion: 1, label: 'downloads', message: '1.2M', color: 'blue' })}\n` } },
    });
    expect(output()).toContain(`Gist ${gistId} updated`);
  });

  test('should sum consecutive windows of at most 540 days', async () => {
    registryReply = { status: 200, body: { time: { created: '2020-01-01T00:00:00.000Z' } } };
    pointReply = (start, end) => ({ status: 200, body: { start, end, package: 'fixture', downloads: 100 } });
    expect(await main(['--dry-run'], pkgPath)).toBe(0);
    const windows = requested()
      .map((url) => /\/downloads\/point\/([\d-]+):([\d-]+)\//.exec(url))
      .filter((match): match is RegExpExecArray => match !== null)
      .map((match) => [match[1], match[2]]);
    const day = 86_400_000;
    const days = (new Date('2026-09-04').getTime() - new Date('2020-01-01').getTime()) / day + 1;
    expect(windows).toHaveLength(Math.ceil(days / 540));
    expect(windows[0]).toEqual(['2020-01-01', '2021-06-23']);
    expect(windows.at(-1)?.[1]).toBe('2026-09-04');
    for (let i = 1; i < windows.length; i += 1) {
      expect(new Date(windows[i][0]).getTime()).toBe(new Date(windows[i - 1][1]).getTime() + day);
    }
    expect(output()).toContain(`${windows.length * 100} downloads`);
  });

  test('should start from the first day npm has data when the registry has no creation time, and count missing downloads as zero', async () => {
    registryReply = { status: 200, body: {} };
    pointReply = () => ({ status: 200, body: {} });
    expect(await main(['--dry-run'], pkgPath)).toBe(0);
    expect(requested()[1]).toContain('/downloads/point/2015-01-10:');
    expect(output()).toContain('npm @scope/fixture: 0 downloads -> 0');
  });

  test.skipIf(process.platform === 'win32')('should use the GitHub CLI token when GIST_TOKEN is not set', async () => {
    delete process.env.GIST_TOKEN;
    fakeGh('echo "gh-token"');
    expect(await main([], pkgPath)).toBe(0);
    expect((gistRequest?.init.headers as Record<string, string>).authorization).toBe('Bearer gh-token');
  });

  test.skipIf(process.platform === 'win32').each([
    ['is not logged in', 'exit 1'],
    ['prints nothing', 'echo ""'],
  ])('should fail without GIST_TOKEN when the GitHub CLI %s', async (_name, script) => {
    delete process.env.GIST_TOKEN;
    fakeGh(script);
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Set GIST_TOKEN or log in with the GitHub CLI'));
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should fail without GIST_ID', async () => {
    delete process.env.GIST_ID;
    expect(await main(['--dry-run'], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Set GIST_ID to the id of the gist holding the badge'));
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should fail when the package.json has no name', async () => {
    writeFileSync(pkgPath, '{}');
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining(`Missing/invalid "name" in ${pkgPath}`));
    writeFileSync(pkgPath, JSON.stringify({ name: '' }));
    expect(await main([], pkgPath)).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should retry with backoff on HTTP 429', async () => {
    const wait = spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void) => {
      fn();
      return 0;
    }) as unknown as typeof setTimeout);
    try {
      queue = [
        { status: 429, body: 'slow down' },
        { status: 429, body: 'slow down' },
      ];
      expect(await main(['--dry-run'], pkgPath)).toBe(0);
      expect(wait.mock.calls.map((call) => call[1])).toEqual([2000, 4000]);
      expect(output()).toContain('1234567 downloads');
    } finally {
      wait.mockRestore();
    }
  });

  test('should give up after six HTTP 429 answers', async () => {
    const wait = spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void) => {
      fn();
      return 0;
    }) as unknown as typeof setTimeout);
    try {
      queue = Array.from({ length: 6 }, () => ({ status: 429, body: 'slow down' }));
      expect(await main(['--dry-run'], pkgPath)).toBe(1);
      expect(error).toHaveBeenCalledWith(expect.stringContaining('HTTP 429 fetching https://registry.npmjs.org/'));
    } finally {
      wait.mockRestore();
    }
  });

  test('should fail on an HTTP error, even when its body cannot be read', async () => {
    registryReply = { status: 503, body: 'unavailable' };
    expect(await main(['--dry-run'], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('HTTP 503 fetching https://registry.npmjs.org/'));
    registryReply = { status: 500, body: null, textFails: true };
    expect(await main(['--dry-run'], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('HTTP 500 fetching'));
  });

  describe('Gist conflicts', () => {
    const delays: number[] = [];

    beforeEach(() => {
      delays.length = 0;
      vi.stubGlobal('setTimeout', (resolve: () => void, delay: number) => {
        delays.push(delay);
        resolve();
      });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    test('should retry only the same PATCH when a conflict clears', async () => {
      gistReplies = [{ status: 409, body: 'Conflict' }];
      expect(await main([], pkgPath)).toBe(0);
      expect(fetch).toHaveBeenCalledTimes(4);
      expect(gistRequest?.init.method).toBe('PATCH');
      expect(fetch.mock.calls[3]).toEqual(fetch.mock.calls[2]);
      expect(delays).toHaveLength(1);
      expect(delays[0]).toBeGreaterThanOrEqual(1000);
      expect(delays[0]).toBeLessThanOrEqual(2000);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('attempt 2/5'));
      expect(output()).toContain(`Gist ${gistId} updated`);
    });

    test('should stop after five PATCH attempts when conflicts persist', async () => {
      const random = spyOn(Math, 'random').mockReturnValue(0.5);
      try {
        gistReplies = Array.from({ length: 5 }, () => ({ status: 409, body: 'Conflict' }));
        expect(await main([], pkgPath)).toBe(1);
        expect(fetch).toHaveBeenCalledTimes(7);
        expect(delays).toEqual([1500, 3000, 6000, 12000]);
        expect(warn).toHaveBeenCalledTimes(4);
        expect(error).toHaveBeenCalledWith(expect.stringContaining(`HTTP 409 updating gist ${gistId}\n"Conflict"`));
      } finally {
        random.mockRestore();
      }
    });
  });

  test('should fail immediately on other gist errors, even when the body cannot be read', async () => {
    gistReplies = [
      { status: 401, body: 'Bad credentials' },
      { status: 500, body: null, textFails: true },
    ];
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining(`HTTP 401 updating gist ${gistId}`));
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining(`HTTP 500 updating gist ${gistId}`));
    expect(fetch).toHaveBeenCalledTimes(6);
    expect(warn).not.toHaveBeenCalled();
  });

  test('should report a failure that is not an Error', async () => {
    fetch.mockImplementationOnce((async () => {
      // oxlint-disable-next-line only-throw-error -- Report errors that are not Error instances too
      throw 'offline';
    }) as unknown as typeof globalThis.fetch);
    expect(await main(['--dry-run'], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith('offline');
  });
});
