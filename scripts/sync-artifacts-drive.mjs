#!/usr/bin/env node
/**
 * Upload Reels or Website build artifacts to Google Drive cleanly.
 *
 * Usage:
 *   node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>
 *   node ~/repos/skills/scripts/sync-artifacts-drive.mjs file <localFilePath> <driveFolderId>
 *
 * For `reels`, enforces studio hygiene:
 *   - Top-level final `.mp4` files -> <driveReelsFolderId>
 *   - Covers (`*-Cover.png`), Contact Sheets (`*-Contact-Sheet.png`), and audit JSONs -> <driveReelsFolderId>/Storyboards/
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const UPLOAD_SAFE = join(__dirname, 'upload-drive-safe.mjs');

function runSafe(args) {
  const res = spawnSync(process.execPath, [UPLOAD_SAFE, ...args], { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error(res.stderr || res.stdout);
    process.exit(res.status || 1);
  }
  return res.stdout || '';
}

function findOrCreateSubfolder(parentId, folderName) {
  const lsOut = runSafe(['ls', parentId]);
  const line = lsOut
    .split('\n')
    .find((l) => l.includes(folderName) && /\bfolder\b/i.test(l));
  if (line) {
    const id = line.trim().split(/\s+/)[0];
    if (id && id.length > 10) return id;
  }
  const mkOut = runSafe(['mkdir', folderName, parentId]);
  const m = mkOut.match(/PARSED_ID=([A-Za-z0-9_-]+)/);
  if (!m) throw new Error(`Could not parse created folder ID for ${folderName}`);
  return m[1];
}

function main() {
  const [, , mode, localPath, driveFolderId] = process.argv;
  if (!mode || !localPath || !driveFolderId) {
    console.error(
      'Usage:\n' +
        '  node sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>\n' +
        '  node sync-artifacts-drive.mjs file <localFilePath> <driveFolderId>',
    );
    process.exit(1);
  }

  const abs = resolve(localPath);
  if (!existsSync(abs)) {
    console.error(`Path not found: ${abs}`);
    process.exit(1);
  }

  if (mode === 'file') {
    console.log(runSafe(['upload', abs, driveFolderId]).trim());
    return;
  }

  if (mode === 'reels') {
    const entries = readdirSync(abs)
      .map((name) => join(abs, name))
      .filter((p) => statSync(p).isFile());
    const mp4s = entries.filter((p) => p.endsWith('.mp4') && !basename(p).startsWith('.'));

    // Collect supporting artifacts from BOTH top-level <localOutDir> AND <localOutDir>/storyboards/
    const supportingRe = /(-Cover\.png|-Contact-Sheet\.png|-audit\.json|-review\.json|\.pdf)$/i;
    const supportingMap = new Map();
    for (const p of entries) {
      if (supportingRe.test(basename(p))) supportingMap.set(basename(p), p);
    }
    const localSbDir = join(abs, 'storyboards');
    if (existsSync(localSbDir) && statSync(localSbDir).isDirectory()) {
      for (const name of readdirSync(localSbDir)) {
        const p = join(localSbDir, name);
        if (statSync(p).isFile() && supportingRe.test(name)) {
          supportingMap.set(name, p);
        }
      }
    }
    const supporting = [...supportingMap.values()];

    if (mp4s.length > 0) {
      // Auto-archive any existing top-level .mp4 files in <driveFolderId> into <driveFolderId>/Archive/
      // so the main Reels/ folder ALWAYS contains ONLY the latest final versions!
      const lsOut = runSafe(['ls', driveFolderId]);
      const existingMp4Ids = lsOut
        .split('\n')
        .filter((l) => /\.mp4\b/i.test(l) && !/\bfolder\b/i.test(l))
        .map((l) => l.trim().split(/\s+/)[0])
        .filter((id) => id && id.length > 10);
      if (existingMp4Ids.length > 0) {
        const archiveId = findOrCreateSubfolder(driveFolderId, 'Archive');
        console.log(
          `[sync-artifacts-drive] Archiving ${existingMp4Ids.length} older top-level MP4(s) to Archive (${archiveId})...`,
        );
        for (const oldId of existingMp4Ids) {
          spawnSync('gdrive', ['mutate', 'mv', oldId, archiveId], { encoding: 'utf8' });
        }
      }

      console.log(`[sync-artifacts-drive] Uploading ${mp4s.length} final MP4(s) to Drive folder ${driveFolderId}...`);
      console.log(runSafe(['upload-many', driveFolderId, ...mp4s]).trim());
    }
    if (supporting.length > 0) {
      const sbId = findOrCreateSubfolder(driveFolderId, 'Storyboards');
      console.log(`[sync-artifacts-drive] Uploading ${supporting.length} storyboard/cover/report artifact(s) to Storyboards (${sbId})...`);
      console.log(runSafe(['upload-many', sbId, ...supporting]).trim());
    }
    console.log('[sync-artifacts-drive] Done.');
    return;
  }

  console.error(`Unknown mode "${mode}". Use "reels" or "file".`);
  process.exit(1);
}

main();
