#!/usr/bin/env node
/*
 * Guardrail: list raw colours that should live in tokens.css.
 *
 * Default is report-only, so it never blocks an agent mid-creation:
 *
 *   npm run check:tokens          # prints a report, exits 0
 *   npm run check:tokens:strict   # exits 1 when something is reported
 */
const fs = require('node:fs');
const path = require('node:path');

const strict = process.argv.includes('--strict');
const srcDir = path.join(__dirname, '..', 'src');
const ignored = new Set(['tokens.css']);
const allowed = /\b(?:currentColor|transparent|inherit|none)\b/;

const checks = [
  { label: 'hex colour', re: /#[0-9a-fA-F]{3,8}\b/g },
  { label: 'colour function', re: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/g },
  {
    label: 'named colour',
    re: /(?<![\w-])(?:white|black|red|blue|green|yellow|orange|purple|pink|teal|gray|grey|silver|maroon|navy|olive|lime|aqua|fuchsia)(?![\w-])/gi,
  },
];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return full.endsWith('.css') ? [full] : [];
  });
}

let failures = 0;

for (const file of walk(srcDir)) {
  if (ignored.has(path.basename(file))) continue;
  const lines = fs.readFileSync(file, 'utf8').split('\n');

  lines.forEach((line, index) => {
    if (allowed.test(line)) return;
    for (const { label, re } of checks) {
      // `.green {` is a selector, not a colour value.
      if (label === 'named colour' && !line.includes(':')) continue;
      re.lastIndex = 0;
      if (!re.test(line)) continue;
      failures += 1;
      console.error(
        `${path.relative(srcDir, file)}:${index + 1}: ${label} found: ${line.trim()}`
      );
    }
  });
}

if (failures > 0) {
  console.error(
    `\n${failures} raw colour(s) outside tokens.css. Move them to a named token, or keep them here intentionally.`
  );
  if (strict) process.exit(1);
  process.exit(0);
}

console.log('check:tokens OK - no raw colour outside tokens.css.');
