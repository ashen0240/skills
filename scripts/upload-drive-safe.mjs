#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

/**
 * Rate-limit-safe Google Drive CLI wrapper for `studio-pipeline` (v7.0).
 * Prevents 403/429 burst quota failures when uploading multiple QA/Turn-N bot PDFs + step PDFs,
 * adds a 1.5s pacing pause, retries automatically (5s -> 15s -> 30s -> 45s) on quota errors,
 * and prints clean parsed IDs.
 *
 * Usage:
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "<FolderName>" <parentFolderId>
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs upload <localFilePath> <parentFolderId>
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs update <existingFileId> <localFilePath>
 *   node ~/repos/skills/scripts/upload-drive-safe.mjs ls <folderId>
 */

const BACKOFF_SECONDS = [5, 15, 30, 45];
const PACING_MS = 1500;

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
    const res = spawnSync('gdrive', args, { encoding: 'utf8' });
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
  const [, , action, arg1, arg2] = process.argv;
  if (!action || !arg1) {
    console.error(
      'Usage:\n' +
        '  node upload-drive-safe.mjs mkdir "<Name>" <parentFolderId>\n' +
        '  node upload-drive-safe.mjs upload <localFile> <parentFolderId>\n' +
        '  node upload-drive-safe.mjs update <fileId> <localFile>\n' +
        '  node upload-drive-safe.mjs ls <folderId>',
    );
    process.exit(1);
  }

  if (action === 'mkdir') {
    if (!arg2) throw new Error('mkdir requires <Name> and <parentFolderId>');
    const out = runGdriveWithRetry(['mutate', 'mkdir', arg1, '--parent', arg2]);
    const id = extractId(out);
    console.log(out);
    if (id) console.log(`PARSED_ID=${id}`);
    return;
  }

  if (action === 'upload') {
    if (!arg2) throw new Error('upload requires <localFile> and <parentFolderId>');
    const out = runGdriveWithRetry(['mutate', 'upload', arg1, '--parent', arg2]);
    const id = extractId(out);
    console.log(out);
    if (id) console.log(`PARSED_ID=${id}`);
    return;
  }

  if (action === 'update') {
    if (!arg2) throw new Error('update requires <fileId> and <localFile>');
    const out = runGdriveWithRetry(['mutate', 'update', arg1, arg2]);
    console.log(out);
    return;
  }

  if (action === 'ls') {
    const out = runGdriveWithRetry(['readonly', 'ls', arg1]);
    console.log(out);
    return;
  }

  throw new Error(`Unknown action "${action}". Expected mkdir | upload | update | ls.`);
}

main();
