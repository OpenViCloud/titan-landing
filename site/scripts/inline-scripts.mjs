// Writes the hash of every inline script of dist/ into security-headers.conf.template, in place: the page policy runs an
// inline script only by its hash (titan-ops architecture/security-headers.md#security-headers). Astro and Starlight decide
// which scripts are inline, so the list is read from the build. Runs in the image build, after `npm run build`.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMain } from './check-dist.mjs';

const PLACEHOLDER = '@INLINE_SCRIPTS@';

export function inlineScriptHashes(pages) {
  const hashes = new Set();
  for (const page of pages) {
    for (const [, attributes, body] of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)) {
      if (/\bsrc=/.test(attributes)) continue;
      hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
    }
  }
  return [...hashes].sort();
}

export function fillTemplate(template, hashes) {
  if (!template.includes(PLACEHOLDER)) throw new Error(`no ${PLACEHOLDER} in the template`);
  // Starlight's pages always have some: none means the pages were not read.
  if (hashes.length === 0) throw new Error('no inline script found in dist/');
  return template.replace(PLACEHOLDER, hashes.join(' '));
}

if (isMain(process.argv[1], import.meta.url)) {
  const dist = fileURLToPath(new URL('../dist', import.meta.url));
  const path = fileURLToPath(new URL('../security-headers.conf.template', import.meta.url));
  const pages = readdirSync(dist, { recursive: true })
    .filter((name) => name.endsWith('.html'))
    .map((name) => readFileSync(join(dist, name), 'utf8'));
  const hashes = inlineScriptHashes(pages);
  writeFileSync(path, fillTemplate(readFileSync(path, 'utf8'), hashes));
  console.log(`inline-scripts: ${hashes.length} hashes from ${pages.length} pages`);
}
