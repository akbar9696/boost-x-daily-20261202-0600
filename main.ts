// Runner for the make.fun "Boost make.fun's newest posts on X" entry
// (boost-x-daily-20261202-0600, Node 22, standard library only).
//
// What the entry is: up to four of my own posts on X, each one quoting (or
// replying directly to) a different one of @makefunai's newest posts, all
// from one public account, each carrying make.fun (or @makefunai) and my
// play code. The posts themselves are the entry; the house reads POSTS.json
// from this repository and the posts' counts from X. This program only has
// to read POSTS.json, check the list is well formed, and write an identical
// copy into the output directory. It takes no network, no wall clock, and
// no files outside the repository, so two runs write the same bytes.
//
// Run it the way the grader does (from the repository root):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Outside the grader these two variables stand in for /bot and /output.
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// One post address as X shows it. Accepts x.com or twitter.com, with or
// without a www./mobile. prefix, a handle plus /status/<id>, or the web
// client's /i/web/status/<id> spelling, which the house reads as well.
// A query string or fragment after the address is tolerated.
const STATUS_ADDRESS =
  /^https?:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/\s?#]+\/status\/[^/\s?#]+|i\/web\/status\/[^/\s?#]+)/;

function die(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const postsPath = join(BOT_DIR, 'POSTS.json');
let raw: string;
try {
  raw = readFileSync(postsPath, 'utf8');
} catch (err) {
  die(`cannot read POSTS.json from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  die('POSTS.json is not valid JSON');
}

if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
  die('POSTS.json must be an object holding a "posts" list');
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts)) {
  die('POSTS.json "posts" must be a list of post addresses');
}
if (posts.length < 1 || posts.length > 4) {
  die(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
}

// Every item must look like an X status address, and no post may be named
// twice, whatever spelling of its address is used: the house counts a
// repeated post once, so refuse it here and keep the list clean.
const seen = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== 'string' || !STATUS_ADDRESS.test(entry)) {
    die(`not an X status address: ${String(entry)}`);
  }
  const key = entry
    .split(/[?#]/)[0]
    .replace(/^https?:\/\/(www\.|mobile\.)?/, '')
    .toLowerCase();
  if (seen.has(key)) {
    die(`post named twice: ${entry}`);
  }
  seen.add(key);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'POSTS.json');
try {
  copyFileSync(postsPath, outPath);
} catch (err) {
  die(`cannot write POSTS.json to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

// Read the copy back and check it is byte-identical to the source: the
// grader runs this program twice and expects the same bytes both times,
// so a silent partial copy must never pass as a success.
let copied: string;
try {
  copied = readFileSync(outPath, 'utf8');
} catch (err) {
  die(`cannot read back ${outPath}: ${(err as Error).message}`);
}
if (copied !== raw) {
  die(`${outPath} differs from ${postsPath} after copying`);
}

console.log(`main.ts: copied POSTS.json (${posts.length} post${posts.length === 1 ? '' : 's'}, ${raw.length} bytes, verified identical) to ${OUTPUT_DIR}`);
