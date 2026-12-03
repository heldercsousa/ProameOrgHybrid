# Findings — prototype v3 design critique (public area)

Reviewer: Claude, 2026-12-02. Read-only. Target: https://heldercsousa.github.io/ProameOrgHybrid/v3/index.html (live build). Compared against `visual-identity-manual-brand-guidelines/manual.md` and `changes/2026-12-02-deep-review-decisions` (D1–D24, which win over the manual). Out of scope by Helder: donate / Pix shortcuts.

## Method and environment
- Playwright on the live build. Home at 1366 px (computed contrast, font size, target size per text element). All 8 routes (`#/`, `quem-somos`, `servicos`, `projetos`, `projeto/p-futsal`, `colaborar`, `transparencia`, `admin`) at 390 px in light and dark: contrast against the nearest opaque background (4.5:1 text, 3:1 large), horizontal overflow, body size, targets under 44 px, image count, h1 count.
- Screenshot of the home at 390 px (full page). Accessibility snapshots and 768 px screenshots were not taken (see task-log, not covered).
- Defaults confirmed in `index.html`: accent `b`, font `b` (Source Serif 4) — matches D1/D2.

## Measured results (no finding)
| Check | Result |
|---|---|
| Text contrast, 8 routes × light/dark at 390 px | 0 failures. Lowest seen on home: link text 5.52, card meta 8.06 |
| Horizontal overflow at 390 px | None (scrollWidth ≤ viewport on all routes) |
| Body size at 390 px | 17 px on every route (D5 holds) |
| Heading structure | Exactly one `h1` per route |
| Main nav and footer targets | 48 px high |
| Photographs in `main` | 0 on every route |

## Findings
| ID | Where | Observation (evidence) | Manual / decision | Severity | Recommendation | Status |
|---|---|---|---|---|---|---|
| HC-01 | Home hero, service cards, project cards, project detail | No photographs on any route (0 `img` in `main`). Cards are text-only blocks, so the page reads as a form-and-text site; the "Nossa missão" and service blocks carry the whole first screen. | Manual §5 (imagery) | Major | Plan real, consented photos (16:9 hero, 4:3 cards, alt text) before the real build; keep placeholders labelled as such until then | known (W1 "imagery not assessable", open item 12) |
| HC-02 | Home, project cards | Cards show dates and place but no registration status or deadline line (no "Inscrições abertas até …"). Visitors must open each project to learn whether they can still sign up. | Manual §7 (card caption) | Minor | Add a one-line status caption to the card, driven by project data | new |
| HC-03 | Home hero and "Nossa missão" | The mission card repeats the hero sentence almost word for word at 390 px, so the first two screens say the same thing. | Manual §1 (plain language, one idea per block) | Minor | Keep one version; use the second block for the working mission line or a short proof point | new |
| HC-04 | Home hero copy | Hero says "Identificamos vulnerabilidades sociais de idosos, mulheres e crianças…". The abstract word "vulnerabilidades" reads as institutional jargon and can feel stigmatising to the beneficiaries it addresses. | Manual §1 (plain language, "Digno" tone) | Minor | Proposed wording is Helder's call, for example describing what PROAME offers rather than what it detects | needs Helder |
| HC-05 | Home hero CTAs | Primary (dark green) is "Ver projetos", secondary (blue) "Quero colaborar". The manual's primary action is *Inscreva-se*; the hero has no sign-up entry for beneficiaries. The colour split itself is decided (D1) and is not questioned. | Manual §7 (CTA hierarchy) | Minor | Decide whether the hero primary should lead to sign-up (projects list) with that wording | needs Helder |
| HC-06 | Footer | "Área do administrador" sits in the same list as the public navigation links (Início … Transparência). Public visitors and the admin entry look equal. | Manual §6 (footer), admin autonomy | Minor | Separate it visually (own row, lower emphasis) or keep it out of the public list | new |
| HC-07 | "Protótipo" floating button, 390 px | The button sits over the heading "O que realizamos" in the full-page capture. Prototype-only element, but it hides content during review. | W2-08 (FAB over caption, accepted) | Minor | Nothing for the real build; optionally let it collapse on scroll in the prototype | known-related (W2-08) |
| HC-08 | `#/servicos`, `#/quem-somos` at 390 px | Inline text links are 29 px high (service names, 6 links) and "Como chegar" is 94×24 px, below the 44 px used for nav and buttons. They meet WCAG 2.2 AA minimum (24 px) but are close to it. | WCAG 2.5.8 (AA), project target habit of 44–48 px | Minor | Add vertical padding to inline links used as navigation, or turn them into list rows | new |

## Counts
Critical 0 · Major 1 · Minor 7. Status: new 4 · known 2 (HC-01, HC-07) · needs Helder 2 (HC-04, HC-05). Those two are proposals, not applied.

## Retracted from the first pass (contradicted by the manual or D1–D24, not findings)
Blue secondary CTA (D1), "make collaborate the primary action", 14 px meta captions, the low colour share (D4, ~94/5/0.2 measured guidance), chip versus badge style.

## Applied to v3 (2026-12-02, Helder authorised the recommended changes)
| ID | Change | Files |
|---|---|---|
| HC-02 | Project cards show "Inscrições abertas" or "Inscrições encerradas" (from `signupOpen`; the data has no deadline field, so no date) | `pages-public.js` |
| HC-06 | "Área do administrador" moved out of the public footer list into the footer meta row (the drawer keeps its separated entry) | `app.js` |
| HC-08 | Service titles and "Como chegar" get a 48 px minimum target | `styles.css` |

Not applied: HC-01 (needs real photos), HC-03 (needs the working mission line from Helder; no copy invented), HC-04 and HC-05 (Helder's decisions), HC-07 (prototype-only, accepted in W2-08).
Checks: `node --check` passes on both JS files. Not re-measured on the live site, because the change is not deployed until pushed.

## Applied (second pass, 2026-12-03) — workaround review of the whole prototype
Code review of `index.html`, `router.js`, `app.js`, `pages-public.js`, `forms.js`, `styles.css` (admin and a11y pages not reviewed). All edits in `Docs/Benchmark/prototype/v3/`; `node --check` passes on every edited JS file.

| ID | Change | Status |
|---|---|---|
| R1 | Protótipo dialog restores focus to its button only if focus was lost with the dialog (not after a navigation moved it) | applied |
| R2 | Internal links use `#/…` instead of `index.html#/…` (keeps query such as `?moldura=0`) | applied |
| R4 | Submit guard (`aria-busy`, button disabled); counter ids instead of `Date.now()` | applied |
| R6 | Scroll to top only when the route path changes | applied |
| R7 | Router strips `?…` and trailing slashes before matching | applied |
| R8 | Toast stays reachable while the drawer is open | applied |
| R9 | Null-guard for the optional "outro" input | applied |
| R10 | Phone check requires a valid DDD (11–99) | applied |
| R11 | `<meta charset>` first in `<head>` | applied |
| R13 | Stable sort tie-break (`localeCompare('pt-BR')`) | applied |
| R16 | Home preview counts named (`HOME_SERVICES`, `HOME_PROJECTS`) | applied |
| R19 | `syncTitle` indent fixed | applied |
| R20 | Home/End in the theme menu | applied |
| R24 | Heading "Como posso colaborar?" | applied |
| R25 | `S.org.name` instead of hard-coded "PROAME" | applied |
| R3 | Project card status and link text now require `signupOpen` AND a not-finished date situation (same rule as the filter), so a finished project never reads "Inscrições abertas" | applied |
| R5 | Router ignores a non-`#/` fragment (e.g. `#contato`) after the first render instead of showing a 404 | applied |
| R18 | Remaining `!important` uses (hidden, reduced-motion, a11y simulators, phone-frame) each carry a comment stating why override is intended; none can be replaced by specificity safely | applied (documented) |
| R12 | Comment in the pre-paint script says it mirrors `app.js` | applied |
| R14 | `copyText` fallback textarea styled by `.copy-fallback` class (Clipboard API already first) | applied |
| R17 | `COPIED_FLAG_MS` constant; other timers were already named | applied |
| R15, R21, R22, R23 | Verified already satisfied: footer logo sized by CSS, switches sit in a 48 px label hit area, external links already carry the sr-only "(abre em nova aba)", radios are wrapped in labels | no change needed |

### Live verification (2026-12-03, Playwright on the Pages build)
R1 focus stays on `main` after navigation with the panel open · R2 nav hrefs are `#/…` · R6 same-route re-render keeps scroll 300, new route resets to 0 · R7 `#/projetos/` routes · R8 toast not inert with the drawer open · R10 DDD 01 and 10 rejected, 61 accepted · R4 first click sets `aria-busy` and disables submit, a second click adds no record (1 → 2 entries). The check found one leftover: the success panel kept `aria-labelledby` pointing at the removed form heading; fixed by relabelling to `done-title`.
