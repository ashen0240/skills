#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { findGdriveBinary } from './lib/runtime-bins.mjs';

const GDRIVE_BIN = findGdriveBinary();

/**
 * Rate-limit-safe Google Drive CLI wrapper for `studio-pipeline` (v7.1).
 *
 * Usage:
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "<FolderName>" <parentFolderId>
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs upload <localFilePath> <parentFolderId>
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs upload-many <parentFolderId> <file1> <file2> ...
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs update <existingFileId> <localFilePath>   (auto-swaps if reversed!)
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs ls <folderId>
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs trash <fileId>
 */

const BACKOFF_SECONDS = [6, 15, 25, 35, 65];
const PACING_MS = 2200;

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function isRateLimitError(combinedOutput) {
  return /rateLimitExceeded|Quota exceeded|userRateLimitExceeded|429|Too Many Requests|backendError|503/i.test(
    combinedOutput,
  );
}

function runGdriveWithRetry(args) {
  sleep(PACING_MS);
  for (let attempt = 0; attempt <= BACKOFF_SECONDS.length; attempt++) {
    const res = spawnSync(GDRIVE_BIN, args, { encoding: 'utf8' });
    const stdout = res.stdout || '';
    const stderr = res.stderr || '';
    const combined = `${stdout}\n${stderr}`;

    if (res.status === 0) {
      return stdout.trim();
    }

    if (attempt < BACKOFF_SECONDS.length && isRateLimitError(combined)) {
      const waitSec = BACKOFF_SECONDS[attempt];
      console.error(
        `[upload-drive-safe] Google Drive rate limit hit (attempt ${attempt + 1}). Backing off ${waitSec}s before retry...`,
      );
      sleep(waitSec * 1000);
      continue;
    }

    console.error(combined.trim());
    process.exit(res.status || 1);
  }
}

function extractId(output) {
  const parenMatch = output.match(/\(ID:\s*([A-Za-z0-9_-]+)\)/i);
  if (parenMatch) return parenMatch[1];
  const idLine = output.match(/\bID:\s*([A-Za-z0-9_-]+)/i);
  if (idLine) return idLine[1];
  return null;
}

function main() {
  const [, , action, ...rest] = process.argv;
  const [arg1, arg2] = rest;
  if (!action || !arg1) {
    console.error(
      'Usage:\n' +
        '  node upload-drive-safe.mjs mkdir "<Name>" <parentFolderId>\n' +
        '  node upload-drive-safe.mjs upload <localFile> <parentFolderId>\n' +
        '  node upload-drive-safe.mjs upload-many <parentFolderId> <file1> <file2> ...\n' +
        '  node upload-drive-safe.mjs update <fileId> <localFile>\n' +
        '  node upload-drive-safe.mjs ls <folderId>\n' +
        '  node upload-drive-safe.mjs trash <fileId>',
    );
    process.exit(1);
  }

  if (action === 'mkdir') {
    if (!arg2) throw new Error('mkdir requires "<Name>" and <parentFolderId>');
    const out = runGdriveWithRetry(['mutate', 'mkdir', arg1, '--parent', arg2]);
    const id = extractId(out);
    console.log(out);
    if (id) console.log(`PARSED_ID=${id}`);
    return;
  }

  if (action === 'upload') {
    if (!arg2) throw new Error('upload requires <localFile> and <parentFolderId>');
    const localFile = existsSync(arg1) ? arg1 : existsSync(arg2) ? arg2 : arg1;
    const parentId = localFile === arg1 ? arg2 : arg1;
    const out = runGdriveWithRetry(['mutate', 'upload', localFile, '--parent', parentId]);
    const id = extractId(out);
    console.log(out);
    if (id) console.log(`PARSED_ID=${id}`);
    return;
  }

  if (action === 'upload-many') {
    const [parentId, ...files] = rest;
    if (!parentId || files.length === 0) {
      throw new Error('upload-many requires <parentFolderId> <file1> [file2 ...]');
    }
    for (const file of files) {
      const out = runGdriveWithRetry(['mutate', 'upload', file, '--parent', parentId]);
      const id = extractId(out);
      console.log(out);
      if (id) console.log(`PARSED_ID=${id}`);
    }
    return;
  }

  if (action === 'update') {
    if (!arg2) throw new Error('update requires <fileId> and <localFile>');
    // Auto-detect argument order if caller passed <localPath> <fileId>
    const [fileId, localPath] = existsSync(arg1) && !existsSync(arg2) ? [arg2, arg1] : [arg1, arg2];
    const out = runGdriveWithRetry(['mutate', 'update', fileId, localPath]);
    console.log(out);
    return;
  }

  if (action === 'ls') {
    const extra = rest.slice(1);
    console.log(runGdriveWithRetry(['readonly', 'ls', arg1, ...extra]));
    return;
  }

  if (action === 'download') {
    if (!arg2) throw new Error('download requires <fileId> and <destPath>');
    mkdirSync(dirname(arg2), { recursive: true });
    const out = runGdriveWithRetry(['readonly', 'download', arg1, '--output', arg2]);
    if (out) console.log(out);
    console.log(`DOWNLOADED=${arg2}`);
    return;
  }

  if (action === 'trash') {
    console.log(runGdriveWithRetry(['mutate', 'trash', arg1]));
    return;
  }

  throw new Error(`Unknown action "${action}". Expected mkdir | upload | upload-many | update | ls | download | trash.`);
}

main();
