# W3 - Flows and interaction (prototype v3)

read: .claude/skills/ux/interaction-design/SKILL.md (full)
read: references/artifacts.md (full)
read: references/emerging.md (full)
read: references/examples.md (full)
read: references/principles.md (full)

Method: Python Playwright against http://127.0.0.1:8766/v3/index.html at 1280 and 390 wide, plus source reads. Scripts: scratchpad/review/w3/*.py.

| Severity | Count |
|---|---|
| Critical | 1 |
| Major | 1 |
| Minor | 4 |

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|---|---|---|---|---|---|---|
| W3-01 | F2 Collaborate, "Outro" | Chose Outro in perfil and colaboracao, typed the required "Qual?" text, submitted. Saved record in `proame-v3-offers` has only `profile:"Outro"` and `contribution:"Outro"`. `offerAnswers` (pages-public.js:355-361) reads only `perfil`/`colaboracao`; the `*_outro` fields (forms.js:168-170) are never persisted. admin/ofertas shows only "Outro" (pages-admin-inbox.js:275-277 prints `observation`, not the Qual? text). | Nielsen 5 (error prevention), 9; data loss per W3 rubric | Critical | Store `perfil_outro` / `colaboracao_outro` in the offer and show them in admin/ofertas; add a regression check. | fix wave |
| W3-02 | F11/F6 Ofertas admin | admin/ofertas has 0 buttons/selects. Status is plain text and always "Nova" for new offers (pages-admin-inbox.js:281). No detail view or status change, unlike inscricoes (detail dialog + "Salvar status"). | Nielsen 7, 3; CLAUDE.md admin autonomy ("review signups/offers") | Major | Add status control and detail (incl. observation) to ofertas, same pattern as inscricoes. | Helder decision (confirm DESIGN scope) |
| W3-03 | F4 Login | Guard visit to `#/admin/editais`, valid login, final URL `#/admin` (Painel). Source has 0 matches for redirect/returnTo/next. DESIGN F4 step 3 says return to the requested route. | DESIGN F4 step 3; Nielsen 7 | Minor | Keep the requested route in the guard and use it after step 2. | fix wave |
| W3-04 | F5 Photo removal | Click "Remover foto": photos 2 -> 1 instantly; dialog count 0; `#toast` empty; no undo. Field removal, by contrast, has a confirm dialog (focus on "Manter campo", returns to opener on Esc). | Nielsen 1, 3, 5; DESIGN F10 destructive rules | Minor | Announce "Foto removida" in the toast, with an undo until Salvar, or confirm like fields. | fix wave |
| W3-05 | F6 Inscricao detail dialog | On open, focus lands on the first status radio ("Nova"), not the title or Fechar. Reveal CadÚnico works and writes an audit row ("CadÚnico revelado: inscrição s-2"); focus returns to "Ver" on close. | Nielsen 6; IX focus guidance | Minor | Focus the dialog heading or first read-only content; keep radios for Tab. | fix wave |
| W3-06 | F3 Editais public | "Baixar edital" is a `<button>`, not a link; the file is a TXT sample. Toast "Download iniciado" clears after 5 s. | Nielsen 4 (convention) | Minor | Use an anchor with `download`. | fix wave |

## Checks without issues
- Public area does not persist the theme: a fresh home load wrote nothing; only `proame-v3-signups` after submit.
- Dialogs: native `<dialog>`, labelled, Esc closes, focus returns to the opener (term, remove field, delete edital, CadÚnico detail).
- Over-cap upload: dialog "Arquivo acima de 2 MB" names the file size and the Root route. Wrong type: inline "Escolha um arquivo PDF.". Valid upload: toast "Edital enviado. Ele ainda não está publicado." with SHA-256 shown in the row.
- Edital delete confirm: safe button focused, "Esta ação não pode ser desfeita."
- Last-Root guard: inline alert "Deve haver pelo menos um Root ativo." (no toast, acceptable). Root-temporary dialog opens correctly.
- F9: non-Root (Pedro) sees configurations read-only (0 editable inputs). Root has all inputs.
- "Copiar campos de outro projeto" (not "Copiar de projeto"): dialog lists source projects, previews fields, offers "Substituir campos atuais" and "Adicionar ao final". Label differs from the brief; function PASS.
- Admin autonomy: páginas/contato, projetos and fields, editais, administradores, configurações (SMTP, cap, term) are editable. Services text lives inside the Páginas form as one "Texto" field.
- 390 wide: no horizontal scroll and no undersized targets on 13 admin and public routes (scan only, see not walked).
- `snackbar()` is defined (app.js:42-52) but never called; no impact.

## Flows walked
- F1 Signup: PASS at 1280 and 390 (summary, term dialog, date range, success). Closed-project state not walkable: only the draft project is closed and it is hidden.
- F2 Collaborate: issues W3-01.
- F3 Editais public: PASS, W3-06 minor.
- F4 Login: PASS with W3-03.
- F5 Project edit: PASS with W3-04 (new, edit, field builder, Novo tipo errors, copy dialog, save toast "Projeto salvo.").
- F6 Inscricoes: PASS with W3-05 (filters, detail, mask/reveal, audit); CSV bytes (BOM, `;`) only confirmed in source, not downloaded.
- F7 Editais admin: PASS (upload, cap, type, delete confirm). Publish/archive transitions not exercised.
- F8 Administradores: PASS (dialogs, last-Root guard). Deactivation confirm for a non-last Root not exercised.
- F9 Configurações: PASS (read-only for Admin). Cap range 1-50 and term version bump not exercised.
- F10 Shared rules: partial (confirm focus, toast 5 s). Skeleton timing and 200% zoom not walked.
- F11 Audit: partial (CadÚnico reveal and login entries seen; append-only list only).
