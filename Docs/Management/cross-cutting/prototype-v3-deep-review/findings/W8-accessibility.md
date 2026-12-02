# W8 Accessibility (WCAG 2.2 AA): prototype v3

Report only. Probe scripts: `S/review/w8/p1.py`..`p9.py` (S = session scratchpad). Method: axe-core 4.10.2 (wcag2a/2aa/21a/21aa/22aa + best-practice, all impacts), Playwright keyboard/DOM probes, Chromium only (no screen reader run; announcement findings are DOM-based risks to confirm with NVDA/VoiceOver).

| Severity | Count |
|---|---|
| Critical | 0 |
| Major | 2 |
| Minor | 7 |

## Passed (measured)
- axe, 9 pages x light/dark, 1280 px, all impacts: 0 violations except W8-06 and W8-07. Pages: home, projetos, project detail + signup form, colaborar, transparencia, admin dashboard, inscricoes, project editor, configuracoes (p1.py).
- Skip link first in tab order, visible (solid 2 px, y=8), lands focus on `<main>` (p2.py). Tab order matches DOM; focus ring present on all links/buttons (2.4.7).
- Mobile nav drawer and admin drawer (`role=dialog aria-modal`): focus enters on open, Tab cycles inside (trap holds across 14-20 Tabs), Escape closes and returns focus to the burger (p2.py). `confirmDialog` (native dialog): focus starts inside, trap holds, Escape returns focus to the opener (p8.py, app.js:62-95).
- Reflow: no horizontal overflow at 320 px, 640 px (200 % zoom) and 320x256 (400 % zoom) on the 9 pages (p6.py). Text spacing (1.4.12) override: no clipping except `.sr-only` (expected) (p6.py).
- Target size 2.5.8: no interactive element under 24x24 (p3.py, p9.py). Datetime inputs show the focus ring when keyboard-focused (p4.py).
- Form semantics on signup and colaborar: every control has a label, `aria-required`, `aria-describedby` to hint and error; `aria-invalid` set on invalid inputs; radios inside `role=radiogroup` + `aria-labelledby`; `novalidate` with a custom summary; summary links move focus to the field (p4.py, p5.py).

## Findings

| ID | Area | Measured evidence | WCAG SC | Severity | Proposed fix | Route |
|---|---|---|---|---|---|---|
| W8-01 | Toast with Undo is out of keyboard reach | `#toast` is the 6th child of `<body>`, after `site-footer` (p6.py DOM order). `pages-admin-projects.js:744-745` removes a photo, shows a persistent (ms 0) toast with an Undo button, then moves focus to `#pj-photo`. A keyboard user must Tab through the rest of the page to reach Undo. No close button; Escape does nothing. | 2.1.1, 2.4.3 | Major | After showing a toast with an action, offer a way to reach it: move focus to the Undo button, or add a keyboard shortcut/second Undo next to the photo list; let Escape dismiss; keep it persistent. | fix wave |
| W8-02 | Toast announcement is unreliable | `notify()` (`app.js:44-50`) sets `textContent` and `hidden=false` in the same tick; the MutationObserver log shows `hidden` change and text change at the same ms (p5.py: 1558 ms). A live region that appears with its content is often not announced. Saving twice with the same text ("Configurações salvas.") produces no text change, so no new announcement. A new toast replacing the previous one (W3-04) is the same path. | 4.1.3 | Major | Keep `#toast` always rendered (not `hidden`), toggle via CSS class. Clear the text, then set the new text after ~100 ms (or alternate two regions) so identical and replacing messages are announced. Verify with NVDA and VoiceOver. | fix wave |
| W8-03 | Toast timing | Auto-dismiss 5 s toast, 3 s snackbar (`app.js:52-53`). Hovering the toast for 5.8 s still hides it (p5.py: hidden=True). No pause on hover/focus, no dismiss button. Content is a status confirmation, so 2.2.1 is arguable; a longer message at 3 s is hard to read. | 2.2.1 (advisory) | Minor | Pause the timer on hover and focus-within; raise the snackbar to 5 s; add a close button for toasts longer than ~6 words. | fix wave |
| W8-04 | Error summary announced twice | After an empty submit the summary has `role=alert` and `tabindex=-1` and receives focus (p4.py: activeElement is `DIV.summary-error`). Alert insertion plus focus can announce the text twice. | 4.1.3 | Minor | Keep focus on the summary and drop `role=alert` (give it `role=group` + `aria-labelledby` the heading), or keep the alert and do not move focus. | fix wave |
| W8-05 | Invalid radio groups | Empty submit on colaborar: `role=radiogroup` has `aria-describedby=e-perfil` but `aria-invalid` and `aria-required` are null (p5.py). The error is linked, but the group state is not exposed. | 3.3.1, 1.3.1 | Minor | Set `aria-required="true"` and `aria-invalid="true"` on the radiogroup when it fails. | fix wave |
| W8-06 | Autocomplete tokens | `forms.js:280-282` sets `autocomplete` only for nome, telefone, email. `f-endereco` has none (p4.py: null). Related to the W5 bulk-insert/autofill note; the login form is correct (`username`, `current-password`). | 1.3.5 | Minor | `autocomplete="street-address"` on Endereço; `off`/none on CadÚnico is correct. | fix wave |
| W8-07 | Heading order on Projetos | axe `heading-order` (moderate) on `article:nth-child(1) > h3`, light and dark (p1.py): card `h3` follows an `h1` without an `h2`. | 1.3.1 (best practice) | Minor | Use `h2` for card titles, or add a visually-hidden `h2` for the list. | fix wave |
| W8-08 | Duplicate region in project editor | axe `landmark-unique` (moderate) on `section[aria-labelledby="fb-rules-h-escolaridade"]`, admin/projetos/p-informatica (p1.py). Several `section` regions share the same accessible name. | best practice | Minor | Give each rules section a unique name (include the field label, already in the heading) or drop the `section`/`aria-labelledby` and use a plain `div` with a heading. | fix wave |
| W8-09 | Prototype button covers focus; toast overlap | At 390 px, Tab focus lands on elements hidden under `#proto-fab` (`ProameCast`, `Área do administrador` links; p2.py `ok:false`, cover `proto-fab`). On desktop the toast (x16,y736,162x48) overlaps the FAB (x16,y736,106x48) (p6.py). Prototype-only chrome (`styles.css:830-842`, hidden `.in-frame`). | 2.4.11 | Minor | Add `scroll-padding-bottom` of FAB height + 16 px so focus scrolls clear; move the toast above the FAB (bottom: 16 px + 48 px + 8 px). Not needed in the product. | fix wave (prototype only) |

## Notes
- 48 dp goal: all buttons, links, inputs measure at least 48 px high. Checkboxes and radios render at 24x24 (p9.py); on signup the radio label row is 48 px high (p4.py), so the hit area is met there. Checkbox rows for `f-consent`, `f-possui_celular` and the editor toggles were not hit-tested; if the label is not the click target, the area is 24 px (still above the 2.5.8 minimum).
- Background is not `inert` while the drawer is open (`header/main/footer` inert=no). The script trap and `aria-modal` cover it; no action.
- No decision for Helder, no brand-manual conflict.
