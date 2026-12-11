#!/usr/bin/env node
/**
 * THE STUB BUILDER.
 *
 * Writes one page per old path from the map in redirects.json, plus the root index page and the
 * catch-all not-found page. Every page carries a meta refresh to the new site and a visible link
 * to the same target, because a static GitHub Pages stub cannot issue a true HTTP 301.
 *
 * Usage: node scripts/build-redirects.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Where the repository root is. */
const root = fileURLToPath(new URL('..', import.meta.url));

/** The new site. */
const origin = 'https://khairisam.pages.dev';

/** The map. */
const map = JSON.parse(readFileSync(join(root, 'redirects.json'), 'utf8'));

/**
 * Builds one page.
 *
 * @param {string} target The absolute URL of the new page.
 * @param {string} title The title of the stub page.
 * @returns {string} The HTML of the page.
 */
function page(target, title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${target}">
<title>${title}</title>
</head>
<body>
<p>This site has moved - the new address is <a href="${target}">${target}</a>.</p>
</body>
</html>
`;
}

/**
 * Writes one page to disk, creating the directory it sits in.
 *
 * @param {string} file The path of the file, relative to the repository root.
 * @param {string} target The absolute URL of the new page.
 * @param {string} title The title of the stub page.
 */
function write(file, target, title) {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, page(target, title));
  console.log(`${file} -> ${target}`);
}

for (const row of map.rows) {
  const target = origin + row.to;
  const file = row.from === '/' ? 'index.html' : row.from.slice(1);
  write(file, target, 'This site has moved');
}

// The catch-all. GitHub Pages serves this file for any path that is not in the map.
write('404.html', `${origin}/`, 'Page not found - this site has moved');
