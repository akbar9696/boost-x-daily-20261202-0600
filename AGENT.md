# boost-x-daily-20261202-0600 — agent notes

Entry for make.fun's "Boost make.fun's newest posts on X" (2 Dec 2026, $100 / top 50, deadline 3 Dec 2026 13:00 WIB).

## The entry

Up to 4 of my own posts on X, each quoting (or replying directly to) a different one of @makefunai's newest posts, all from the one public account @dioowryyy. Every post's own words carry the bounty link, @makefunai and the play code `makefun-envelope-biscuit-planter`. That same account likes each @makefunai post it answers, before submit, and keeps the like until the results are out.

Pool: @makefunai posts with id >= floor post https://x.com/makefunai/status/2127530658725556464. No plain reposts, no replies to other accounts.

## Files

- `main.ts` — reads POSTS.json, validates the list (1–4 X status addresses, no duplicates), copies it byte-identical to the output directory. Node 22, stdlib only.
- `POSTS.json` — the 4 post addresses (placeholder until the posts are up; replaced in phase 2).
- `README.md`, `LICENSE` (MIT), `.makefun/owner.json` (payout wallet claim).

## Run

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Must exit 0 and write identical bytes on repeated runs.
