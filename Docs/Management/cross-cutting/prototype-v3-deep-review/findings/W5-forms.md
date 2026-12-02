# W5 - Forms and field-type logic (prototype v3)

read: ~/.claude/plugins/cache/teslasoft-skills/ux/1.0.0/skills/interaction-design/SKILL.md (full)
read: ~/.claude/plugins/cache/teslasoft-skills/ux/1.0.0/skills/interaction-design/references/principles.md (full)
read: ~/.claude/plugins/cache/teslasoft-skills/ux/1.0.0/skills/interaction-design/references/artifacts.md (full)
read: ~/.claude/plugins/cache/teslasoft-skills/ux/1.0.0/skills/interaction-design/references/emerging.md (full)
read: ~/.claude/plugins/cache/teslasoft-skills/ux/1.0.0/skills/interaction-design/references/examples.md (full)

Method: Python Playwright against http://127.0.0.1:8777/v3/index.html at 1280 and 390 wide, plus source reads of field-rules.js and forms.js (full) and round-4 design.md §2-§3.5. New cases: scratchpad/review/w5/adversarial.py (and bad_input.py). Existing harnesses rules_test (141/141), t3a (27/27), t3b (30/30), t4a (20/20), t4b (111/111), t5 (16/16) all pass unmodified. Nielsen pass: error prevention, recognition over recall, error recovery.

Adversarial result: 46 rule cases and 2 viewport passes run. Passing: config conflicts C-1, C-17 and interval-window impossibility are blocked with a message; 31/02, 29/02 non-leap, 24:00, 23:60, partial datetime, equal ends, fim-before-ini, per-end required, rule none across midnight; every seed project field passes checkConfig (0 block); error summary receives focus (`form-summary`), aria-invalid and aria-describedby are wired, no horizontal scroll at 390 and 1280. Failing: W5-01 to W5-06 below. Not verified: `validity.badInput` on a half-typed native date (Chromium did not reproduce a bad-input state with typed digits; the 5-digit year case is rejected correctly).

| Severity | Count |
|---|---|
| Major | 2 |
| Minor | 4 |
| Polish | 1 |

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|---|---|---|---|---|---|---|
| W5-01 | Money/number input: "." read as thousands separator | field-rules.js:190-196 `parseNumber` strips every ".". Probe: parseNumber("1.5")=15, "12.34.56"=123456. UI at 1280 and 390: typing/inserting "12.50" in a money field gives "1.250" (100x), no message. | Nielsen error prevention; design R4 §3.1 (pt-BR only, but the audience also types US decimals) | Major | When the text has no "," and exactly one "." followed by 1-2 digits (decimal/money) treat it as the decimal point, or reject the character and show the format hint. Add the case to rules_test. | Fix wave |
| W5-02 | Paste/typing "1,234.56" silently truncated | Probe: formatLive("1,234.56") gives "1,"; UI input shows "1,23". forms.js:115-125 handles paste only for integer fields containing ",". Decimal and money have no paste handler. | Nielsen error recovery (silent data change) | Major | Add a paste handler for number/money: normalise pasted text (strip R$, spaces, detect US vs pt-BR by last separator) before formatLive, or refuse and show the hint. | Fix wave |
| W5-03 | Very large values | Probe: checkConfig(number max 1e21) = no issue; money max 1e15 = no issue; formatNumber(1e21) = "1e+21"; validateValue(integer, 1e21) = null (accepted). | Nielsen error prevention | Minor | Cap min/max magnitude in checkConfig (new block C-code, e.g. beyond 999.999.999.999,99) and reject values above it in validateValue. | Fix wave |
| W5-04 | checkConfig with non-numeric limit | Probe: min "abc", max 5 gives only C-3 "Use números inteiros" (misleading); Infinity also C-3. No NaN guard. Likely unreachable from the admin number inputs, reachable from imported/stored data. | Nielsen error recovery (message names the wrong problem) | Minor | Guard `Number.isFinite` before C-1..C-4 and report "Informe um número válido". | Fix wave |
| W5-05 | Text minLength counts whitespace | Probe: text minLength 3 with value "  a " returns null (valid). | Nielsen error prevention | Minor | Compare `value.trim().length` against minLength, and treat whitespace-only as empty for required. | Fix wave |
| W5-06 | validateValue accepts month 13 | Probe: validateValue(date, "2026-13-01") = null; 02/31 and non-leap 02/29 are rejected, so only the month is unchecked (`isRealDate`). Native pickers prevent it, so reachable only through data not entered via the picker. | Nielsen error prevention | Minor | Check month 1-12 in `isRealDate`. | Fix wave |
| W5-07 | Redundant config messages | Probe: date-range lt with min=max returns C-2 warn and C-17 block together; text minLength>maxLength returns C-1 block and C-8 warn together. | Nielsen recognition (one clear message) | Polish | Suppress the warn when its block fires. | Fix wave |
