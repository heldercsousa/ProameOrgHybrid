# Pair 7: accessibility, mobile-first and colour evaluation. Evaluation-only plan

> **Evaluation only.** Nothing in the prototype (`v5/`) or the product changes in this pair. Every task produces findings in `task-log.md`. Fixes become separate work that Helder approves afterwards. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Helder wants to know whether v5 holds up for colour-blind users (especially the dark theme, where greens can shift to brown and layers can merge), whether the design is truly mobile-first, and whether the light and dark colour systems are sound.

**Starting facts (Explore, 2026-12-09):**
- CSS is inline in `v5/index.html:19-641`. Theme tokens: light `:25-57`, dark `:58-83`, switched by `data-theme` on `<html>`.
- CSS is **desktop-first**: 5 `max-width` queries (960/720/420) against 1 `min-width` (721). No `forced-colors` query.
- Light page background is plain `#FFFFFF`. Only tonal and code areas are green-tinted (`#EEF5E0`, `#DDEBC6`).
- Dark has 4 same-hue green layers: `#0F1A12` background, `#17241A` surface (same as background-gray), `#203024` surface-2, `#2A3D2E` tonal. Lines and track are `#3A4A3C`. Steps are about 4% lightness.
- Existing checks: `v5/checks/pair1..6-checks.js` (Playwright MCP; strict AA text contrast, non-text contrast, 48 px targets, focus ring). There is no axe, Lighthouse, pa11y or colour-blindness simulation.
- Status chips and notes already carry an icon and text, so they are not colour-only.

## Global Constraints

- No edits to `v5/index.html`, `v5/js/**` or product code. Throw-away CSS overrides are injected in a browser session only.
- No new npm dependency is committed. axe-core, pa11y and Lighthouse run through `npx`.
- Serving: `python -m http.server 8765 --bind 127.0.0.1` from `Docs/Benchmark/prototype`, as in pairs 1–5.
- The runner disables CSS transitions before measuring. Otherwise a theme switch measured mid-transition gives false contrast failures.
- Severity uses `bug-tracking.md` (Critical / Major / Minor). Findings are recommendations; Helder decides.

### Task 1: Overall accessibility test of v5

Automated first; manual only where it cannot be automated.

- [ ] Step 1: Add `v5/checks/pair7-a11y.js`. It injects axe-core and runs it on all 22 routes × light/dark × 390 px and 1280 px, and returns the violations list.
- [ ] Step 2: Re-run `pair1..6-checks.js` in both themes (contrast, targets, focus, overflow) and record the results.
- [ ] Step 3: Run Lighthouse (accessibility category, mobile profile) and pa11y on the key routes, as a second opinion on axe. Run Accessibility Insights for Web "FastPass" for tab stops.
- [ ] Step 4: Colour-blindness, automated. Use CDP `Emulation.setEmulatedVisionDeficiency` (protanopia, deuteranopia, tritanopia, achromatopsia) and take a screenshot of every route in dark and light.
- [ ] Step 5: Colour-blindness, computed. Simulate (Machado matrices) these pairs under each deficiency and report ΔE and luminance contrast:
  - each adjacent layer pair;
  - brand `#A8CF45` against warn `#F2C230`, error and success.
  Flag boundaries below 3:1 where colour is the only separator: cards on background, inputs, chips, tabs, selected nav item, progress track.
- [ ] Step 6: Manual checklist, with tools:
  - keyboard-only pass;
  - NVDA (Windows, free) and TalkBack / VoiceOver on real devices (the MAUI target);
  - 200% and 400% zoom plus text spacing;
  - Windows High Contrast / forced-colors;
  - reduced motion.
  For eyeballing colour blindness: Chrome DevTools → Rendering → "Emulate vision deficiencies", Color Oracle (Windows, free), Sim Daltonism (macOS), Colorblindly extension.
- [ ] Step 7: Write a pass/fail matrix mapped to WCAG 2.1 AA success criteria into `task-log.md`. Commit (docs).

### Task 2: Mobile-first posture audit

- [x] Step 1: List every `max-width` rule in `index.html` and classify it as "desktop default undone for mobile" or "genuine".
- [x] Step 2: For each public and admin page, note whether the mobile layout was designed first or derived (shrunk) from desktop.
- [ ] Step 3: Capture 360×640, 390×844, 768 and 1280 screenshots in light and dark. Check thumb reach of primary actions, 48 px targets, safe-area insets (notches), keyboard overlap on forms, and horizontal scroll. (Partly done: see task-log; full screenshot set not captured.)
- [x] Step 4: Write a recommendation, not applied:
  - author the base CSS for mobile and widen with `min-width` (about 600/960);
  - review each page's mobile design before its desktop one;
  - align with the MudBlazor `xs`-first breakpoints so it survives into the Razor Class Library;
  - propose wording for a `design.md §7` rule (amendment path is Helder's).
- [x] Step 5: Record in `task-log.md`. Commit (docs).

### Task 3: Light theme colour analysis (light-gray background)

- [ ] Step 1: Build a token table of the current white against candidates for background / surface / tonal / outline: neutral gray (about `#F3F4F1` to `#F5F5F2`), green-tinted gray, and current white.
- [ ] Step 2: Per candidate, measure:
  - text contrast on background and on surface (4.5:1 or better);
  - non-text contrast for outlines, inputs and cards (3:1 or better);
  - surface-against-background separation and whether shadows are needed;
  - brand `#A8CF45` fill against the background;
  - logo legibility, photo and PDF-thumbnail framing, glare outdoors;
  - the colour-blindness simulation of each candidate.
- [ ] Step 3: Compare on rendered screenshots, using CSS overrides injected in a throw-away session. Weigh against the MD3 surface-container model. Give a verdict and a recommendation in `task-log.md`. Commit (docs).

### Task 4: Dark theme colour analysis (all-green containers)

- [ ] Step 1: Quantify the 5 greens: relative luminance, L*, hue and chroma, and the contrast ratio between each adjacent pair. Repeat under normal, protan, deutan, tritan and achromat simulation.
- [ ] Step 2: Test the hypotheses:
  - brand `#A8CF45` and warn `#F2C230` converge toward brown or olive for deutan and protan;
  - layers rely on a luminance step of about 1.1:1, so edges vanish.
- [ ] Step 3: Evaluate alternatives (not applied):
  - neutral or charcoal-tinted dark with green only as accent;
  - fewer tiers with stronger steps and 1 px outlines;
  - MD3 tonal elevation derived from a neutral;
  - keep green with wider steps.
  Score each on adjacency contrast, colour-blind robustness, brand identity, OLED battery and the effort to map it to the MudBlazor dark palette.
- [ ] Step 4: List which components depend on colour-only separation. Give a verdict and a recommendation in `task-log.md`. Commit (docs).

### Task 5: Consolidated report

- [ ] Step 1: Add a "Pair 7 evaluation findings" section to `task-log.md`: issues ranked Critical / Major / Minor, recommendations for Helder's decision, and items "carried to final code" (tokens in `src/Proame.UI/Theme/ProameTheme.cs`).
- [ ] Step 2: Stop for Helder's approval. No fix and no spec change happens before it. Commit (docs).
