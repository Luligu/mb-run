/**
 * @file scripts/buntest/downloads.test.ts
 * @description This file contains the tests for downloads.
 * @author Luca Liguori
 */

import { afterAll, afterEach, beforeEach, describe, expect, setSystemTime, spyOn, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { main } from '../downloads.mjs';

type Reply = { status: number; body: unknown };
type Main = (args?: string[], pkgPath?: string) => Promise<number>;

const log = spyOn(console, 'log').mockImplementation(() => {});
const error = spyOn(console, 'error').mockImplementation(() => {});

let rangeReply: Reply;
let registryReply: Reply;
let pointReply: (start: string, end: string) => Reply;

// Every request is mocked, so the tests never reach the npm registry.
const fetch = spyOn(globalThis, 'fetch').mockImplementation((async (input: string | URL | Request) => {
  const url = String(input);
  let reply: Reply;
  if (url.startsWith('https://registry.npmjs.org/')) {
    reply = registryReply;
  } else if (url.includes('/downloads/point/')) {
    const [, start, end] = /\/downloads\/point\/([\d-]+):([\d-]+)\//.exec(url) ?? [];
    reply = pointReply(start, end);
  } else {
    reply = rangeReply;
  }
  return new Response(JSON.stringify(reply.body), { status: reply.status });
}) as unknown as typeof globalThis.fetch);

let root: string;
let pkgPath: string;

/**
 * Build a range response with the given daily downloads, starting on 2026-09-01.
 *
 * @param {number[]} counts - Downloads of each day.
 * @returns {unknown} The range response.
 */
function rangeOf(counts: number[]): unknown {
  const days = counts.map((downloads, i) => ({ day: `2026-09-${String(i + 1).padStart(2, '0')}`, downloads }));
  return { start: '2026-09-01', end: days.at(-1)?.day ?? '2026-09-01', package: '@scope/fixture', downloads: days };
}

/**
 * Get everything printed to the console.
 *
 * @returns {string} The printed lines, joined by newlines.
 */
function output(): string {
  return log.mock.calls.map((call) => String(call[0])).join('\n');
}

/**
 * Get the URLs requested from the npm registry, in the order they were sent.
 *
 * @returns {string[]} The URLs.
 */
function requested(): string[] {
  return fetch.mock.calls.map((call) => String(call[0]));
}

/**
 * Get the [start, end] days of the all time windows requested from the npm downloads API (the 18 months total is not included).
 *
 * @returns {string[][]} The windows, in the order they were requested.
 */
function allTimeWindows(): string[][] {
  return requested()
    .map((url) => /\/downloads\/point\/([\d-]+):([\d-]+)\//.exec(url))
    .filter((match): match is RegExpExecArray => match !== null && match[1] !== '2025-03-04')
    .map((match) => [match[1], match[2]]);
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'downloads-test-'));
  pkgPath = path.join(root, 'package.json');
  writeFileSync(pkgPath, JSON.stringify({ name: '@scope/fixture' }));
  rangeReply = {
    status: 200,
    body: {
      start: '2026-09-01',
      end: '2026-09-04',
      package: '@scope/fixture',
      downloads: [
        { day: '2026-09-02', downloads: 30 },
        { day: '2026-09-01', downloads: 10 },
        { day: '2026-09-04', downloads: 20 },
        { day: '2026-09-03', downloads: 0 },
      ],
    },
  };
  registryReply = { status: 200, body: { time: { created: '2026-08-20T10:11:12.000Z' } } };
  pointReply = (start, end) => ({ status: 200, body: { start, end, package: '@scope/fixture', downloads: 1000 } });
  setSystemTime(new Date('2026-09-04T12:00:00Z'));
  log.mockClear();
  error.mockClear();
  fetch.mockClear();
});

afterEach(() => {
  setSystemTime();
  rmSync(root, { recursive: true, force: true });
});

afterAll(() => {
  log.mockRestore();
  error.mockRestore();
  fetch.mockRestore();
});

describe('downloads.mjs', () => {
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
    expect(log).toHaveBeenCalledWith(expect.stringContaining('all time total'));
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should not query the npm registry with --dry-run or -n', async () => {
    for (const flag of ['--dry-run', '-n']) {
      expect(await main([flag], pkgPath)).toBe(0);
    }
    expect(log).toHaveBeenCalledWith('[dry-run] Would fetch the npm downloads of @scope/fixture');
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should run main when executed directly', () => {
    const result = spawnSync(process.execPath, [path.resolve(import.meta.dirname, '..', 'downloads.mjs'), '--version'], { encoding: 'utf8' });
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test('should query explicit date ranges and print the sorted days and the summary', async () => {
    expect(await main([], pkgPath)).toBe(0);
    expect(fetch).toHaveBeenCalledTimes(4);
    const urls = requested();
    expect(urls).toContain('https://api.npmjs.org/downloads/range/2026-08-05:2026-09-04/%40scope%2Ffixture');
    expect(urls).toContain('https://api.npmjs.org/downloads/point/2025-03-04:2026-09-04/%40scope%2Ffixture');
    expect(urls).toContain('https://registry.npmjs.org/@scope%2Ffixture');
    expect(urls).toContain('https://api.npmjs.org/downloads/point/2026-08-20:2026-09-04/%40scope%2Ffixture');
    expect(fetch).toHaveBeenCalledWith(urls[0], { headers: { accept: 'application/json' } });
    const text = output();
    expect(text).toContain('npm downloads (last 30 days + today)');
    expect(text).toContain('Package: @scope/fixture');
    expect(text).toContain('Range:   2026-09-01 .. 2026-09-04');
    expect(text.indexOf('2026-09-01')).toBeLessThan(text.indexOf('2026-09-02'));
    expect(text).toMatch(/2026-09-04\s+20/);
    expect(text).toMatch(/Total:\s+60/);
    expect(text).toMatch(/Avg\/day:\s+15/);
    expect(text).toContain('(2026-09-03)');
    expect(text).toContain('(2026-09-02)');
    expect(text).toMatch(/Last 18m:\s+1,?000 \(2025-03-04 \.\. 2026-09-04\)/);
    expect(text).toMatch(/All time:\s+1,?000 \(2026-08-20 \.\. 2026-09-04\)/);
    expect(text).not.toContain('pending');
  });

  test('should query the registry of an unscoped package', async () => {
    writeFileSync(pkgPath, JSON.stringify({ name: 'fixture' }));
    expect(await main([], pkgPath)).toBe(0);
    expect(requested()).toContain('https://registry.npmjs.org/fixture');
  });

  test('should mark at most two trailing zero days as pending and leave them out of the summary', async () => {
    rangeReply = { status: 200, body: rangeOf([10, 30, 0, 0]) };
    expect(await main([], pkgPath)).toBe(0);
    let text = output();
    expect(text).toMatch(/2026-09-03\s+pending/);
    expect(text).toMatch(/2026-09-04\s+pending/);
    expect(text).toContain('npm has not published the count of 2026-09-03, 2026-09-04 yet');
    expect(text).toMatch(/Total:\s+40/);

    log.mockClear();
    rangeReply = { status: 200, body: rangeOf([10, 0, 0, 0]) };
    expect(await main([], pkgPath)).toBe(0);
    text = output();
    expect(text).toMatch(/2026-09-02\s+0/);
    expect(text).toContain('npm has not published the count of 2026-09-03, 2026-09-04 yet');
    expect(text).toContain('Min:      0 (2026-09-02)');
  });

  test('should handle an empty range', async () => {
    rangeReply = { status: 200, body: { start: '2026-08-05', end: '2026-09-04', package: '@scope/fixture', downloads: [] } };
    expect(await main([], pkgPath)).toBe(0);
    const text = output();
    expect(text).toContain('Range:   2026-08-05 .. 2026-09-04');
    expect(text).toContain('Min:      0 (-)');
  });

  test('should sum consecutive 18 months windows from the first day npm has data', async () => {
    registryReply = { status: 200, body: { time: { created: '2014-06-01T00:00:00.000Z' } } };
    expect(await main([], pkgPath)).toBe(0);
    const windows = allTimeWindows();
    expect(windows).toHaveLength(8);
    expect(windows[0]).toEqual(['2015-01-10', '2016-07-09']);
    expect(windows.at(-1)?.[1]).toBe('2026-09-04');
    for (let i = 1; i < windows.length; i += 1) {
      const previousEnd = new Date(`${windows[i - 1][1]}T00:00:00Z`);
      expect(windows[i][0]).toBe(new Date(previousEnd.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    }
    expect(output()).toMatch(/All time:\s+8,?000 \(2015-01-10 \.\. 2026-09-04\)/);
  });

  test('should clamp the end of a window to the last day of a shorter month', async () => {
    registryReply = { status: 200, body: { time: { created: '2020-08-31T00:00:00.000Z' } } };
    expect(await main([], pkgPath)).toBe(0);
    const windows = allTimeWindows();
    expect(windows[0]).toEqual(['2020-08-31', '2022-02-27']);
    expect(windows[1][0]).toBe('2022-02-28');
  });

  test('should not add an empty window when the package is exactly 18 months old', async () => {
    registryReply = { status: 200, body: { time: { created: '2025-03-05T00:00:00.000Z' } } };
    expect(await main([], pkgPath)).toBe(0);
    expect(allTimeWindows()).toEqual([['2025-03-05', '2026-09-04']]);
  });

  test('should print a zero all time total when the package was created after today', async () => {
    registryReply = { status: 200, body: { time: { created: '2026-09-05T00:00:00.000Z' } } };
    expect(await main([], pkgPath)).toBe(0);
    expect(allTimeWindows()).toEqual([]);
    expect(output()).toMatch(/All time:\s+0 \(2026-09-05 \.\. 2026-09-04\)/);
  });

  test('should count a window without data as zero', async () => {
    pointReply = (start, end) => (start === '2025-03-04' ? { status: 200, body: { start, end, package: '@scope/fixture', downloads: 500 } } : { status: 404, body: { error: 'not found' } });
    expect(await main([], pkgPath)).toBe(0);
    expect(output()).toMatch(/Last 18m:\s+500 /);
    expect(output()).toMatch(/All time:\s+0 \(2026-08-20 \.\. 2026-09-04\)/);
    expect(error).not.toHaveBeenCalled();
  });

  test('should leave out the 18 months total when npm has no data for it', async () => {
    pointReply = (start, end) => (start === '2025-03-04' ? { status: 404, body: { error: 'not found' } } : { status: 200, body: { start, end, package: '@scope/fixture', downloads: 700 } });
    expect(await main([], pkgPath)).toBe(0);
    expect(output()).not.toContain('Last 18m:');
    expect(output()).toMatch(/All time:\s+700 /);
  });

  test('should leave out the all time total when the package is not in the registry', async () => {
    registryReply = { status: 404, body: { error: 'Not found' } };
    expect(await main([], pkgPath)).toBe(0);
    expect(output()).toMatch(/Last 18m:\s+1,?000 /);
    expect(output()).not.toContain('All time:');
    expect(error).not.toHaveBeenCalled();
  });

  test('should fail when the registry has no creation time', async () => {
    registryReply = { status: 200, body: { time: {} } };
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Missing creation time in https://registry.npmjs.org/@scope%2Ffixture'));
    registryReply = { status: 200, body: {} };
    expect(await main([], pkgPath)).toBe(1);
  });

  test('should fail when the package.json is not an object or has no name', async () => {
    writeFileSync(pkgPath, 'null');
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining(`Unexpected JSON in ${pkgPath}`));
    writeFileSync(pkgPath, '{}');
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining(`Missing/invalid "name" in ${pkgPath}`));
    expect(fetch).not.toHaveBeenCalled();
  });

  test('should report no download data when npm does not know the package yet', async () => {
    rangeReply = { status: 404, body: { error: 'package @scope/fixture not found' } };
    expect(await main([], pkgPath)).toBe(0);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('npm has no download data for @scope/fixture yet'));
    expect(error).not.toHaveBeenCalled();

    log.mockClear();
    rangeReply = { status: 200, body: null };
    expect(await main([], pkgPath)).toBe(0);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('npm has no download data for @scope/fixture yet'));
  });

  test('should fail on an HTTP error, even when its body cannot be read', async () => {
    rangeReply = { status: 503, body: 'unavailable' };
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('HTTP 503 fetching https://api.npmjs.org/downloads/'));
    fetch.mockResolvedValueOnce({ ok: false, status: 500, text: async () => Promise.reject(new Error('closed')) } as unknown as Response);
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('HTTP 500 fetching'));
  });

  test('should fail on an unexpected range response shape', async () => {
    rangeReply = { status: 200, body: { downloads: 'none' } };
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Unexpected response shape from https://api.npmjs.org/downloads/range/'));
  });

  test('should fail on an unexpected point response shape', async () => {
    pointReply = () => ({ status: 200, body: { downloads: 'none' } });
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Unexpected response shape from https://api.npmjs.org/downloads/point/'));
  });

  test('should report a failure that is not an Error', async () => {
    fetch.mockImplementationOnce((async () => {
      // oxlint-disable-next-line only-throw-error -- Report errors that are not Error instances too
      throw 'offline';
    }) as unknown as typeof globalThis.fetch);
    expect(await main([], pkgPath)).toBe(1);
    expect(error).toHaveBeenCalledWith('offline');
  });

  describe('colors', () => {
    const scriptUrl = new URL('../downloads.mjs', import.meta.url).href;
    // The colors are decided when the module is evaluated and bun test shares one instance per file, so each case runs the script in its own process.
    const childCode = `
      globalThis.fetch = async (url) => {
        const u = String(url);
        const body = u.includes('registry') ? { time: { created: '2026-08-20' } } : u.includes('point') ? { downloads: 1 } : { package: 'p', start: 'a', end: 'b', downloads: [{ day: '2026-09-01', downloads: 3 }] };
        return new Response(JSON.stringify(body));
      };
      process.stdout.isTTY = process.env.TEST_TTY === 'true';
      const { main } = await import(${JSON.stringify(scriptUrl)});
      process.exitCode = await main([], process.env.TEST_PKG);
    `;

    /**
     * Run the script in a child process with the given terminal settings.
     *
     * @param {boolean} tty - Whether stdout is reported as a terminal.
     * @param {Record<string, string>} env - Color related environment variables.
     * @returns {string} What the script printed.
     */
    function printWith(tty: boolean, env: Record<string, string>): string {
      const childEnv: NodeJS.ProcessEnv = { ...process.env, TERM: 'xterm-256color', TEST_TTY: String(tty), TEST_PKG: pkgPath, ...env };
      if (!('NO_COLOR' in env)) delete childEnv.NO_COLOR;
      if (!('FORCE_COLOR' in env)) delete childEnv.FORCE_COLOR;
      const result = spawnSync(process.execPath, ['-e', childCode], { encoding: 'utf8', env: childEnv });
      expect(result.status).toBe(0);
      return result.stdout;
    }

    test('should style the output on a color terminal', () => {
      expect(printWith(true, {})).toContain('\u001b[1m');
    });

    test('should not style the output when NO_COLOR, TERM=dumb or FORCE_COLOR=0 is set or stdout is not a terminal', () => {
      expect(printWith(true, { NO_COLOR: '1' })).not.toContain('\u001b[');
      expect(printWith(true, { TERM: 'dumb' })).not.toContain('\u001b[');
      expect(printWith(true, { FORCE_COLOR: '0' })).not.toContain('\u001b[');
      expect(printWith(false, {})).not.toContain('\u001b[');
    });
  });
});
