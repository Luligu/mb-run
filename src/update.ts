/**
 * @file src/update.ts
 * @description This file contains dependency update utilities for the mb-run command.
 * @author Luca Liguori
 * @created 2026-05-03
 * @version 1.1.0
 * @license Apache-2.0
 *
 * Copyright 2026, 2027, 2028 Luca Liguori.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { run as ncuRun } from 'npm-check-updates';

import { parsePackageJson } from './helpers.js';
import { logWarning } from './logger.js';

/** Context shared by all update operations. */
export interface UpdateOptions {
  /** Root directory of the project. */
  rootDir: string;
  /** True when running on Windows. */
  isWindows: boolean;
  /** When true, log but skip command execution and file-system writes. */
  dryRun: boolean;
}

/**
 * Reads the packages that `--update` must leave untouched from `automator.skipUpdate`.
 *
 * Entries are package names or npm-check-updates `reject` patterns (`@types/*`, `/^rollup/`).
 * A value that is not an array, and entries that are not non-empty strings, are ignored with a warning.
 *
 * @param {unknown} skipUpdate The raw `automator.skipUpdate` value of the root package.json.
 * @returns {string[]} The valid entries, trimmed; empty when the field is missing or invalid.
 */
export function getSkipUpdate(skipUpdate: unknown): string[] {
  if (skipUpdate === undefined) return [];
  if (!Array.isArray(skipUpdate)) {
    logWarning(`automator.skipUpdate must be an array of package names, ignored: ${JSON.stringify(skipUpdate)}`);
    return [];
  }
  const entries: string[] = [];
  const invalidEntries: unknown[] = [];
  for (const entry of skipUpdate) {
    if (typeof entry === 'string' && entry.trim().length > 0) entries.push(entry.trim());
    else invalidEntries.push(entry);
  }
  if (invalidEntries.length > 0) logWarning(`automator.skipUpdate entries must be non-empty strings, ignored: ${JSON.stringify(invalidEntries)}`);
  return entries;
}

/**
 * Upgrades all dependencies in place using npm-check-updates.
 *
 * For workspace monorepos (package.json has a `workspaces` field) the update
 * covers the root and every workspace package in one call.  For plain packages
 * only the root package.json is updated.
 *
 * Packages listed in the root `automator.skipUpdate` are passed to npm-check-updates as
 * `reject`, so they keep their current version in the root and in every workspace.
 *
 * @param {UpdateOptions} opts Update options.
 * @returns {Promise<void>} Resolves when all package.json files have been upgraded.
 */
export async function runUpdate(opts: UpdateOptions): Promise<void> {
  if (opts.dryRun) return;

  const rootPkg = (await parsePackageJson(opts.rootDir)) as {
    workspaces?: unknown;
    automator?: { skipUpdate?: unknown } | null;
  };
  const isWorkspace = Array.isArray(rootPkg.workspaces) ? rootPkg.workspaces.length > 0 : false;
  const reject = getSkipUpdate(rootPkg.automator?.skipUpdate);
  const rejectOptions = reject.length > 0 ? { reject } : {};

  if (isWorkspace) {
    await ncuRun({
      upgrade: true,
      workspaces: true,
      root: true,
      silent: true,
      cwd: opts.rootDir,
      ...rejectOptions,
    });
  } else {
    await ncuRun({ upgrade: true, silent: true, cwd: opts.rootDir, ...rejectOptions });
  }
}
