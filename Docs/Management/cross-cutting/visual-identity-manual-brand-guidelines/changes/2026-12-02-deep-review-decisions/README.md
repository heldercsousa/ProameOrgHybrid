# Change: deep-review decisions (manual v1.1 open items)

**Date:** 2026-12-02 · **Item:** `prototype-v3-decisions-d1-d24-applied` · **Why a change folder:** manual v1.1 has shipped, so it is not edited in place.

**Result:** Helder decided every deep-review row D1–D24 with the recommended option (`prototype-v3-deep-review/design.md § 7`). The decisions below close or re-scope manual §11 open items and correct two sections. Where this note and `manual.md` disagree, this note wins.

## Decisions affecting the manual

| # | Manual place | Was (v1.1) | Now | Why (decision) |
|---|---|---|---|---|
| 1 | §11 item 1 · accent | A / B / C unconfirmed | **Accent B (blue-violet) ships.** A and C stay only as preview switches in the prototype. | D1: works as text and fill; no flag-colour reading |
| 2 | §11 item 2 · heading font | Fraunces vs Source Serif 4 open | **Source Serif 4** is the heading font | D2: sober, legible; Fraunces stays a preview switch |
| 3 | §11 item 5 · C flag reading | open, only if C | **Closed**: C is not shipped | D1 |
| 4 | §11 item 6 · Fraunces legibility | open | **Closed**: Fraunces is not shipped | D2 |
| 5 | §11 item 4 · logo minimum | 120 px full / 24 px symbol proposed | **120 px wide full logo** confirmed (prototype raised from 107 px); 24 px symbol unchanged | D3 |
| 6 | §3.2 · 60-30-10 and §11 item 3 | 60-30-10 stated as a rule | **Measured guidance**: the screens measure about 94 % neutral / 5 % brand / 0.2 % accent. Colour is not added just to reach a ratio. | D4 |
| 7 | §11 item 7 · body on phones | open | **17 px body below 600 px** (`html{font-size:106.25%}`), with a 360 px overflow check | D5 |
| 8 | §4.1 · scale label | "major third, 1.25 ratio" | **"Rounded steps, about 1.2–1.25"**: the table values stay as they are | D6 (conflict, docs only) |
| 9 | §11 item 10 · generator gaps | Generator to gain spacing, shape, motion, focus and accent-state tokens | **For the prototype, `Docs/Benchmark/prototype/v3/DESIGN.md` §5 is the source of the non-colour tokens.** Extending the generator moves to the real build's theme task. | D7 |
| 10 | §4 scale and hex values · M3 roles | — | **Unchanged**: the reviewer's 1.333 scale and OKLCH ramp were not adopted | D9 (conflict, no action) |
| 11 | §11 item 14 · MudBlazor MCP 9.5.0 | re-check in the theme task | **Verify by compiling against 9.14.0 at the first `src/` task**; re-point the MCP once a 9.14 index exists | D21 |

Items 8, 9, 11, 12 and 13 of §11 are unchanged.
