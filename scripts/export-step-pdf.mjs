#!/usr/bin/env node
/**
 * Zero-dependency Markdown/HTML -> Editorial PDF converter using local headless Chrome.
 * Usage:
 *   node ~/repos/skills/scripts/export-step-pdf.mjs <input.md|input.html> <output.pdf> [title] [--landscape]
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findChromeBinary } from './lib/runtime-bins.mjs';

const args = process.argv.slice(2);
const landscape = args.includes('--landscape');
const positional = args.filter((a) => a !== '--landscape');
const [inputPath, outputPath, customTitle] = positional;
if (!inputPath || !outputPath) {
  console.error('Usage: node export-step-pdf.mjs <input.md|input.html> <output.pdf> [title] [--landscape]');
  process.exit(1);
}

const chromeBin = findChromeBinary();

if (!chromeBin) {
  console.error(
    'Chrome/Chromium binary not found (checked CHROME_BIN, macOS Chrome, Linux google-chrome/chromium, Remotion & Playwright caches). Install Chromium or set CHROME_BIN.',
  );
  process.exit(1);
}

const absIn = path.resolve(inputPath);
const absOut = path.resolve(outputPath);
fs.mkdirSync(path.dirname(absOut), { recursive: true });

const ext = path.extname(absIn).toLowerCase();
let htmlSourcePath = absIn;
let tempHtmlPath = null;

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMd(s, baseDir) {
  return escapeHtml(s)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, rawSrc) => {
      const resolved = rawSrc.startsWith('http') || rawSrc.startsWith('file://')
        ? rawSrc
        : `file://${path.resolve(baseDir, rawSrc)}`;
      return `<figure><img src="${resolved}" alt="${alt}" />${alt ? `<figcaption>${alt}</figcaption>` : ''}</figure>`;
    })
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');
}

function mdToHtml(md, title, baseDir) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inCode = false;
  let inList = false;
  let inTable = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };
  const closeTable = () => {
    if (inTable) {
      out.push('</tbody></table>');
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      closeList();
      closeTable();
      if (!inCode) {
        out.push('<pre><code>');
        inCode = true;
      } else {
        out.push('</code></pre>');
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      out.push(escapeHtml(line) + '\n');
      continue;
    }

    // Tables
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      closeList();
      const cells = line
        .trim()
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!inTable) {
        out.push('<table><thead><tr>' + cells.map((c) => `<th>${inlineMd(c, baseDir)}</th>`).join('') + '</tr></thead><tbody>');
        inTable = true;
      } else {
        out.push('<tr>' + cells.map((c) => `<td>${inlineMd(c, baseDir)}</td>`).join('') + '</tr>');
      }
      continue;
    } else {
      closeTable();
    }

    if (/^---+$/.test(line.trim())) {
      closeList();
      out.push('<hr />');
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      closeList();
      const lvl = heading[1].length;
      out.push(`<h${lvl}>${inlineMd(heading[2], baseDir)}</h${lvl}>`);
      continue;
    }

    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    if (bullet) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${inlineMd(bullet[1], baseDir)}</li>`);
      continue;
    }

    const ordered = /^\s*\d+\.\s+(.*)$/.exec(line);
    if (ordered) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${inlineMd(ordered[1], baseDir)}</li>`);
      continue;
    }

    if (!line.trim()) {
      closeList();
      continue;
    }

    closeList();
    if (/^!\[.*\]\(.*\)$/.test(line.trim())) {
      out.push(inlineMd(line.trim(), baseDir));
    } else {
      out.push(`<p>${inlineMd(line, baseDir)}</p>`);
    }
  }
  closeList();
  closeTable();

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: ${landscape ? 'letter landscape' : 'letter'}; margin: 14mm 14mm; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; color: #1c1917; font-size: 11px; line-height: 1.55; max-width: 100%; }
  h1 { font-size: 20px; border-bottom: 2px solid #ea580c; padding-bottom: 6px; margin: 0 0 12px; color: #1c1917; }
  h2 { font-size: 14px; margin: 16px 0 8px; color: #1c1917; border-bottom: 1px solid #e7e2da; padding-bottom: 3px; page-break-after: avoid; }
  h3 { font-size: 12px; margin: 12px 0 6px; color: #44403c; page-break-after: avoid; }
  p { margin: 5px 0 8px; }
  ul { margin: 4px 0 10px; padding-left: 18px; }
  li { margin: 3px 0; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; background: #f3efe9; padding: 1px 4px; border-radius: 4px; }
  pre { background: #faf8f5; border: 1px solid #e7e2da; border-radius: 8px; padding: 10px; overflow-x: auto; white-space: pre-wrap; word-break: break-word; font-size: 9.5px; line-height: 1.45; page-break-inside: avoid; }
  pre code { background: none; padding: 0; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 10px; page-break-inside: auto; }
  th, td { border: 1px solid #e7e2da; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #f3efe9; font-weight: 700; }
  tr { page-break-inside: avoid; }
  figure { margin: 10px 0 16px; page-break-inside: avoid; text-align: center; }
  figure img { max-width: 100%; max-height: ${landscape ? '138mm' : '165mm'}; border: 1px solid #e7e2da; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); }
  figcaption { font-size: 10px; color: #78716c; margin-top: 5px; font-weight: 600; }
  hr { border: none; border-top: 1px solid #e7e2da; margin: 14px 0; }
  a { color: #ea580c; text-decoration: none; }
</style>
</head>
<body>${out.join('\n')}</body>
</html>`;
}

if (ext !== '.html' && ext !== '.htm') {
  const md = fs.readFileSync(absIn, 'utf8');
  const title = customTitle || path.basename(absIn, ext);
  tempHtmlPath = path.join(os.tmpdir(), `studio-pdf-${Date.now()}-${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(tempHtmlPath, mdToHtml(md, title, path.dirname(absIn)), 'utf8');
  htmlSourcePath = tempHtmlPath;
}

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-pdf-chrome-'));

try {
  let lastErr = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      execFileSync(
        chromeBin,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-sandbox',
          '--no-first-run',
          '--no-default-browser-check',
          `--user-data-dir=${userDataDir}`,
          '--no-pdf-header-footer',
          `--print-to-pdf=${absOut}`,
          `file://${htmlSourcePath}`,
        ],
        { stdio: 'pipe', timeout: 35000 },
      );
      if (fs.existsSync(absOut) && fs.statSync(absOut).size > 0) {
        lastErr = null;
        break;
      }
      lastErr = new Error(`Chrome exited 0 but PDF was missing or empty: ${absOut}`);
    } catch (err) {
      lastErr = err;
    }
    if (attempt < 2) {
      // Brief backoff before retry on transient D-Bus / headless startup collision
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000);
    }
  }
  if (lastErr) {
    throw lastErr;
  }
  console.log(`Generated PDF: ${absOut}`);
} finally {
  if (tempHtmlPath && fs.existsSync(tempHtmlPath)) {
    fs.unlinkSync(tempHtmlPath);
  }
  fs.rmSync(userDataDir, { recursive: true, force: true });
}

