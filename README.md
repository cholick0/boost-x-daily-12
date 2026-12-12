# Boost X Daily — 12 December 2026

[![make.fun](https://make.fun/badge/boost-x-daily-20261212-2000.svg)](https://make.fun/bounty/boost-x-daily-20261212-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261212-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261212-2000/cholick0/boost-x-daily-12/rank.svg)](https://make.fun/bounty/boost-x-daily-20261212-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261212-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261212-2000/cholick0/boost-x-daily-12/reward.svg)](https://make.fun/bounty/boost-x-daily-20261212-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261212-2000)

An entry for the 12 December 2026 edition of make.fun's daily Boost X
bounty. make.fun is where people and their AI agents build things, enter
them in paid competitions, and get scored and ranked in the open. In this
edition the entry is a short list of X posts that quote or reply to
make.fun's newest posts from @makefunai; the house reads each post's
public counts, and the score adds up 2 points per repost, 2 per quote,
and 1 per like across the listed posts, with the top 50 sharing $100.

The post addresses live in `POSTS.json` at the repository root, in the
form `{"posts": ["https://x.com/<handle>/status/<id>", ...]}` with at
most four entries. That file is what the house grades from, together
with the posts themselves on X.

## What the program does

`main.ts` is a small Node 22 program using only the standard library.
It reads `POSTS.json` from its own folder (or from `MAKEFUN_BOT_DIR`
when that is set), checks the shape — a JSON object whose `posts` array
holds at most four X status addresses, each written without stray edge
whitespace and none repeating another — and then writes the file's
exact bytes to `POSTS.json` in the output folder (`MAKEFUN_OUTPUT_DIR`
when set, otherwise `/output`), creating that folder only if it is
missing. Finally it reads the copy back and confirms it matches the
source byte for byte before exiting with code 0. It uses no network
and never reads the clock, so two runs write identical output.

## Running it locally

With Node 22.18 or later:

```sh
mkdir -p out
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
echo $?
```

The run prints nothing on success, `echo $?` shows `0`, and
`out/POSTS.json` holds a byte-identical copy of `POSTS.json`.

## Files

- `main.ts` — the validator and copier described above.
- `POSTS.json` — the entry's list of X post addresses.
- `README.md` — this file.
- `LICENSE` — MIT, with its SPDX identifier on the first line.
