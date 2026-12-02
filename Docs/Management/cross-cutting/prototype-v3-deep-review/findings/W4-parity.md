# W4 - Parity (prototype v3 deep review)

read: .claude/plugins/cache/teslasoft-skills/ux/1.0.0/skills/interaction-design/SKILL.md (Quick Start, procedure, flows and definition of done read; state-machine section skimmed)
read: references/principles.md (Nielsen 10 heuristics, Fitts, Hick, feedback loops: read in full)
read: references/artifacts.md (headings and list items only; not a full read)
read: references/emerging.md (not opened: spatial/conversational paradigms, no bearing on parity)
read: references/examples.md (not opened: example flows, no bearing on parity)

Method: Python Playwright, http://127.0.0.1:8777/v3/index.html, 1280 and 390 wide, admin session `{id:'adm-1',role:'Root'}` (the role string is case sensitive: lowercase `root` renders Configuracoes read-only). Scripts: `scratchpad/review/w4/p1.py` to `p8.py`. Prior W1-W3 findings not repeated (W3-02 Ofertas without status, W3-01 Outro fixed, W2-03/07 closed).

| Severity | Count |
|----------|-------|
| Critical | 0 |
| Major | 1 |
| Minor | 5 |
| Total | 6 |

Totals: 47 matrix rows (21 screens, 26 features) + 6 section 4.3 items = 53 marks. **N: 3** (X06, X11, X15). Y: 44 + 6.

## Y/N table (4.1 screens)

All 21 routes load with one `h1` and `main#conteudo` (p1.py). The matrix "v3.0" status column is obsolete (see W4-01); Y means "the prototype now has what DESIGN claims for v3.1".

| ID | Claim | Y/N | Evidence |
|----|-------|-----|----------|
| S01 | Inicio, blocks and CTA band | Y | `#/` h1 "Amor e esperanca em Gama (DF)", 3 chips/links, footer fixes present |
| S02 | Quem somos | Y | `#/quem-somos` h1 "Quem somos" |
| S03 | O que realizamos | Y | `#/servicos` h1; service links carry `data-type-filter` to S04 |
| S04 | O que temos with filters, live count | Y (conditional) | `#project-count` role=status "3 projetos encontrados"; filters absent with 3 projects, appear (Todos os tipos / Curso / Esporte / danca) once `settings.filterThreshold=0` (default 7). See W4-05 |
| S05 | Projeto + signup: term dialog, Turnstile, summary and anchors, version, help "?" | Y | `#/projeto/p-informatica`: "Ler o termo completo (versao 3)" opens dialog "Termo de uso dos dados pessoais"; Turnstile placeholder "Verificacao concluida"; empty submit gives "Confira os campos marcados" with 8 anchors `#f-nome`...`#f-consent`; stored `consentVersion:3`; "?" opens "Ajuda sobre esta pagina". Gallery is 2 `.ph-block role=img` placeholders, not images |
| S06 | Colaborar, offers store consentText + consentVersion | Y | submitted offer in `proame-v3-offers`: `consentText`, `consentVersion:3`, `profileOther`, `contributionOther` keys present (W3-01 fix) |
| S07 | Transparencia with numero and prazo | Y | "Edital n 002/2026 ... Publicado em 03/11/2026 - Prazo: 31/12/2026" |
| S08 | 404 | Y | `#/zzz` h1 "Pagina nao encontrada" |
| S09 | Entrar 2 steps, recovery toggle | Y | step 2 "Verificacao em duas etapas" with button "Usar codigo de recuperacao" |
| S10 | Painel | Y | 4 tiles, recent lists, "Restaurar dados de exemplo" |
| S11 | Paginas e contato | Y | 11 inputs, 6 "Testar link", "Salvar paginas" |
| S12 | Projetos list | Y | table with 4 projects, "Novo projeto", Editar per row |
| S13 | Builder, Novo tipo, removal confirm | Y | `#/admin/projetos/p-informatica`: "Novo tipo", "Remover foto X", "Remover campo X", "Adicionar campo", "Copiar campos de outro projeto"; remove-field confirm verified by W3 |
| S14 | Inscricoes: filters, detail, mask, CSV, term version, masked reveal | Y | project select, search, status chips, "Baixar CSV"; list shows `***.***.321`; detail "Termo aceito: versao 2" and "Mostrar CadUnico completo"; CSV header has BOM and "Versao do termo" column; list table has no term-version column (matrix note accurate) |
| S15 | Ofertas | Y (read-only) | table renders; 0 buttons (W3-02, not repeated) |
| S16 | Editais: numero, prazo, situacao, cap | Y | form fields Numero/Prazo/Situacao Rascunho/Publicado/Arquivado, "ate 2 MB", columns Numero, Prazo, Situacao |
| S17 | Administradores | Y | 3 admins, Desativar/Reativar, Root temporary button, last-Root warning |
| S18 | Configuracoes with cap | Y | Root session: SMTP, "Tamanho maximo do PDF: 2 MB", term versions (readonly text for non-Root) |
| S19 | Auditoria | Y | 5 entries, "Os eventos nao podem ser editados" |
| S20 | Ajuda | Y | FAQ accordion |
| S21 | Novidades | Y | "Versao 0.8.0 - 02/12/2026" |

## Y/N table (4.2 cross-cutting)

| ID | Claim | Y/N | Evidence |
|----|-------|-----|----------|
| X01 | Header reversed logo | Y | `header img/svg` present |
| X02 | Public nav 6 items | Y | `header nav a` = Inicio, Quem somos, O que realizamos, O que temos, Como posso colaborar, Transparencia |
| X03 | Burger drawer with focus trap | Y | 390 wide: `role=dialog aria-modal=true`, focus on first item "Inicio"; 14 Tab presses all stayed inside the dialog |
| X04 | Admin nav grouped, rail + drawer | Y | rail groups Conteudo / Participacao / Sistema / Suporte, plus drawer copy of the 11 links |
| X05 | Skip link and `main#conteudo` | Y | link `href="#conteudo"` and `main#conteudo` found on `#/` (resolves the open doubt in W2-07) |
| X06 | Theme toggle labelled "Modo escuro", persists | N | header button is `aria-label="Tema: Automatico"` with a 3-row menu; persists in `proame-v3-theme` and survives reload (data-theme=dark). Behaviour fixed, label claim superseded by DESIGN 10.1 (W4-02) |
| X07 | `footer#contato` focus target | Y | `footer id="contato"`; drawer row "Contato" |
| X08 | Phone, WhatsApp, e-mail links | Y | `wa.me/5561991616494`, `tel:+5561991616494`, `mailto:contato@proame.org` |
| X09 | Copy button per channel | Y | 4 buttons: Copiar WhatsApp, telefone, e-mail, endereco |
| X10 | Address with map link | Y | google.com/maps link, `_blank`, "(abre o mapa em nova aba)" |
| X11 | Instagram and YouTube links with new-tab note | N | links to instagram.com/proame.rede and youtube.com/@ProameCast, `target=_blank`; `.sr-only` child absent (only the map link has the note). W4-04 |
| X12 | Area do administrador link | Y | footer link `index.html#/admin`; drawer last row |
| X13 | Links to v1 and v2 | Y | "Prototipo v1", "Prototipo v2" in Prototipo dialog |
| X14 | Release number and Novidades link | Y | footer "Versao 0.8.0 - Ver novidades" |
| X15 | "Dados ficticios" note | N | footer text has no such note; only inside the Prototipo dialog ("Prototipo com dados ficticios."). W4-03 |
| X16 | Accent switch A/B/C | Y | dialog "Cor de destaque": Opcao A roxo, B azul-violeta, C ambar |
| X17 | Phone-frame toggle | Y | dialog "Ver em moldura de celular" |
| X18 | Term dialog with version | Y | see S05 |
| X19 | Turnstile placeholder | Y | S05 and S06 "Verificacao de seguranca ... Cloudflare Turnstile" |
| X20 | Error summary with anchors | Y | "Confira os campos marcados", 8 anchors |
| X21 | Page help "?" and dialog | Y | public form pages and every admin route |
| X22 | Toasts | Y | W3 evidence (toast "Projeto salvo.") |
| X23 | Confirm dialogs | Y | field removal, edital delete, over-cap, root dialogs (W3) |
| X24 | Dynamic field types (10) in forms | Y | builder select lists 16+ types (text, long text, e-mail, phone, CEP, NIS, number, BRL, date, time, datetime, three ranges, choice, yes/no ...); datetime-range renders as `periodo_ini`/`periodo_fim` datetime-local pair. Count claim stale (W4-06) |
| X25 | Heading-font A/B and self-hosted fonts | Y | dialog "Fonte dos titulos" A/B; 3 `@font-face` with local `../assets/fonts/*.woff2`; document.fonts Source Sans 3 and Fraunces loaded |
| X26 | S22 and simulators | Y | `#/acessibilidade` h1 "Testar acessibilidade", 6 buttons, 1 select |

## Y/N table (4.3 gaps)

| Item | Y/N | Evidence |
|------|-----|----------|
| Term version stored and exported | Y | `consentVersion:3` in signup; CSV column "Versao do termo" |
| Configurable edital cap | Y | settings `editalCapMb:2`, editais copy "ate 2 MB" |
| Field removal confirmation | Y | W3 |
| Theme persistence bug | Y | fixed: `proame-v3-theme` written on toggle only, kept after reload |
| Over-cap rejected, no "send anyway" | Y | W3 over-cap dialog |
| Editais numero/prazo/situacao, recovery toggle, photo removal, "Ver site", audit, offer consentVersion | Y | S07, S09, S13, admin top bar "Ver site", S19, S06 |

## Matrix checks

- Counts: 21 screen rows and 26 feature rows are correct (screens 0+3+18, features 3+8+15 add up). Row totals match the headings.
- Staleness: the "v3.0" column and both totals lines describe v3.0, not the shipped v3.1 state (W4-01).
- Contradictions with later sections: X06 vs 10.1 (W4-02); base bar "Versao 0.5.0" (2.4, line 125 and copy table line 607) vs live 0.8.0; X15 vs 10.2 (W4-03); X24 "10 types" vs builder (W4-06); S04 threshold in 10 / R2-F5 not reflected in 2.2 or 4.1 (W4-05).

## Findings

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|----|------|-------------------|-------------|----------|--------------|-------|
| W4-01 | DESIGN 4.1 / 4.2 status column | Rows say "missing" for S02-S13, S15-S21 and 15 X rows; live prototype has all 21 routes and 23 of 26 features. Totals lines "Present 0, partial 3" and "Present 3 ..." are v3.0 numbers. | Nielsen 4 (consistency, spec as single source); CLAUDE.md spec-anchored SDD | Minor | Add a v3.1 status column (or replace v3.0) with the Y/N above; keep v3.0 as history. | fix wave |
| W4-02 | X06 theme toggle | Row and copy table (DESIGN lines 274, 460, 582) require visible label "Modo escuro" with `aria-pressed`. Live control is an icon button `aria-label="Tema: Automatico"` opening a radio menu (Automatico/Claro/Escuro), persisting in `proame-v3-theme`. DESIGN 10.1 specifies exactly that. | Nielsen 4; DESIGN 10.1 | Minor | Mark X06 superseded by 10.1 and change the copy-table row; no code change. | fix wave |
| W4-03 | X15 fictitious-data note | `footer.innerText` has no "dados ficticios"; the note exists only inside the closed Prototipo dialog. DESIGN 2.4 base bar still lists "Prototipo com dados ficticios" and "Versao 0.5.0" (footer actually shows 0.8.0). A visitor who types a CadUnico on `#/projeto/p-informatica` or `#/colaborar` sees no notice that the data is fictitious. | Nielsen 1 (system status), 5 (error prevention); v1/v2 parity | Major | Show a one-line note on public form pages or in the footer base bar (v1/v2 had it); update 2.4 base bar to match. | Helder decision (note position) |
| W4-04 | X11 social links | `footer a[target=_blank]` for Instagram and YouTube contain no `.sr-only` "(abre em nova aba)"; only the map link has the note. DESIGN 2.4 requires it for social links. | Nielsen 1, 4; WCAG 3.2.5 (a11y detail goes to W8) | Minor | Add the sr-only suffix to both links. | fix wave |
| W4-05 | S04 filters hidden by default | With the seed (3 published projects) `#/projetos` shows only the list and "3 projetos encontrados"; filters appear only above `settings.filterThreshold` (default 7, R2-F5) or when set to 0. DESIGN 2.2 and 4.1 describe "filter chips Tipo / Data / Foto" without the threshold; the stakeholder cannot see the S04 filter feature in the demo. | Nielsen 6 (recognition), 10; parity claim S04 | Minor | Document the threshold in 2.2/4.1, and lower the seed threshold (or show an explanation) so the demo shows filters. | Helder decision (demo vs real behaviour) |
| W4-06 | X24 field types | Row claims 10 types and "verify datetime-range". Builder `select` lists at least 16 types (incl. CEP, NIS, BRL, time, date-time ranges). datetime-range verified (`periodo_ini`/`periodo_fim`, both `datetime-local`, submitted and stored). | Spec accuracy | Minor | Update count and mark the verification done. | fix wave |

## Nielsen pass (parity gaps only)

- Heuristic 1 and 5: W4-03 (no fictitious-data warning at the point of data entry).
- Heuristic 4: W4-02 and W4-04 are consistency gaps between spec and build, not usability defects.
- Heuristic 6/10: W4-05 hides an advertised capability.
- No parity gap found for heuristics 2, 3, 7, 8, 9 beyond W3 findings (W3-02 Ofertas status is the main remaining parity-to-admin-autonomy gap and stays with Helder).

## Not verified

- Edital publish/archive transitions and CSV with filters applied (W3 also did not).
- Focus return to burger on Escape (burger has no `aria-label`; active-element check inconclusive, W3 saw return for dialogs).
- Gallery photos are text placeholders (`.ph-block`); real image rendering cannot be confirmed in the prototype.
