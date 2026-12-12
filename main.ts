// Boost X Daily, 12 December 2026 edition.
//
// The entry itself is the list of X post addresses in POSTS.json; the
// house reads that file straight from the repository. This program has
// one small job at grading time: check the list is shaped the way the
// bounty expects, then place an untouched copy of the file into the
// output folder. It opens no sockets and never looks at the clock, so
// running it twice yields exactly the same bytes both times.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Where POSTS.json lives: the folder the harness points at, else the
// folder this file sits in. An empty variable counts as unset, since
// joining paths onto "" would silently mean the working directory.
const botDir = process.env.MAKEFUN_BOT_DIR;
const sourceDir = botDir !== undefined && botDir !== "" ? botDir : import.meta.dirname;
const sourcePath = join(sourceDir, "POSTS.json");

// Read the file once as raw bytes. The copy written later must match
// these bytes exactly, so nothing is re-serialised on the way through.
const raw = readFileSync(sourcePath);

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch {
  throw new Error("POSTS.json is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  throw new Error("POSTS.json must hold a JSON object");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  throw new Error("POSTS.json must carry a posts array");
}
if (posts.length > 4) {
  throw new Error(`posts holds ${posts.length} entries; at most 4 are allowed`);
}

// An entry is the address of one X post: https, the x.com host (the
// twitter.com spelling counts too, with an optional www. or mobile.
// prefix), a handle, then /status/ and the numeric id. A query string
// or fragment may trail behind; the house reads past both.
const addressPattern =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/[A-Za-z0-9_]{1,15}\/status\/(\d+)(?:[?#]\S*)?$/;

const seenIds = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string") {
    throw new Error("every posts entry must be a string address");
  }
  if (entry !== entry.trim()) {
    throw new Error(`posts entry has stray edge whitespace: ${JSON.stringify(entry)}`);
  }
  const match = addressPattern.exec(entry);
  if (match === null) {
    throw new Error(`posts entry is not an X status address: ${JSON.stringify(entry)}`);
  }
  const id = match[1];
  if (seenIds.has(id)) {
    throw new Error(`posts entry repeats post id ${id}`);
  }
  seenIds.add(id);
}

// An empty list is fine here: the addresses are filled in once the
// posts exist, and the shape checks above already passed.

// The output folder may arrive as a mounted volume, so it is created
// only when missing and never removed or recreated.
const outputEnv = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir = outputEnv !== undefined && outputEnv !== "" ? outputEnv : "/output";
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

const outputPath = join(outputDir, "POSTS.json");
writeFileSync(outputPath, raw);

// Read the copy back and insist it is byte-for-byte the file we read.
const copied = readFileSync(outputPath);
if (!copied.equals(raw)) {
  throw new Error("the POSTS.json copy in the output folder differs from the source");
}
