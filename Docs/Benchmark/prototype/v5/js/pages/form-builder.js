// Inscrição sections of the project editor (ProjectSignupForm.razor): signup settings, next steps, form builder.
// Business rules (publish checks, answer validation) live in projects.js / questions.js, never here.

import { KINDS, kindInfo, newQuestion, summary } from '../questions.js';
import { getProjects, answeredCount } from '../store.js';
import { icon, openDialog, confirmDialog, toast, adorned } from '../ui.js';

// Question-kind icon → sprite icon.
const KIND_ICON = {
  person: 'person', phone: 'text', mail: 'text', badge: 'doc', home: 'place',
  short: 'text', long: 'text', radio: 'check-c', check: 'check', toggle: 'check-c', number: 'text', calendar: 'cal',
};
const kindIcon = (kind) => icon(KIND_ICON[kindInfo(kind)?.icon] ?? 'text');
const CONSENT = 'No fim, a família confirma os dados e aceita o termo de privacidade.';
const CONTACT_HINT = 'Este formulário não pede telefone nem e-mail. Como a equipe vai avisar a família?';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function button(label, cls = 'btn btn--text', ico) {
  const b = el('button', cls);
  b.type = 'button';
  b.innerHTML = ico ? `${icon(ico)}<span></span>` : '<span></span>';
  b.querySelector('span').textContent = label;
  return b;
}

function iconButton(ico, ariaLabel) {
  // <!-- MudIconButton Icon="..." aria-label="..." -->
  const b = el('button', 'btn btn--text btn--icon');
  b.type = 'button';
  b.setAttribute('aria-label', ariaLabel);
  b.innerHTML = icon(ico);
  return b;
}

/** <!-- MudSwitch T="bool" Color.Primary Label="..." --> */
function switchControl(label, checked, onToggle, id) {
  const sw = el('button', 'switch');
  sw.type = 'button';
  if (id) sw.id = id;
  sw.setAttribute('role', 'switch');
  sw.setAttribute('aria-checked', String(!!checked));
  const track = el('span', 'track');
  track.setAttribute('aria-checked', String(!!checked));
  track.setAttribute('aria-hidden', 'true');
  sw.append(el('span', '', label), track);
  sw.addEventListener('click', onToggle);
  return sw;
}

const MODES = [
  { id: 'open', label: 'Abertas pelo site', help: 'O botão Inscrever-se aparece na página do projeto.' },
  { id: 'closed', label: 'Encerradas', help: 'O projeto aparece no site sem o botão de inscrição.' },
  { id: 'none', label: 'Sem formulário', help: 'A página do projeto explica como participar. As perguntas ficam guardadas.' },
];
const modeOf = (s) => (s.noForm ? 'none' : s.open ? 'open' : 'closed');
export const modeLabel = (s) => MODES.find((m) => m.id === modeOf(s)).label;

/** <!-- MudRadioGroup T="string": one MudRadio per mode, with the chosen mode's help text --> */
function modeChoice(current, onPick) {
  const set = el('fieldset', 'opts mode-opts');
  set.append(el('legend', '', 'Inscrição'));
  for (const m of MODES) {
    const lab = el('label', 'opt');
    const radio = el('input');
    radio.id = `f-signup-${m.id}`;
    radio.type = 'radio';
    radio.name = 'signup-mode';
    radio.value = m.id;
    radio.checked = m.id === current;
    radio.addEventListener('change', () => onPick(m.id));
    lab.append(radio, el('span', '', m.label));
    set.append(lab);
  }
  set.append(el('p', 'muted', MODES.find((m) => m.id === current).help));
  return set;
}

/** <!-- MudTextField Label="..." Variant.Outlined --> */
function field(id, label, value, { type = 'text', multiline = false, rows = 3, help, onInput, optional = false } = {}) {
  const wrap = el('div', 'field');
  const lab = el('label', '', label);
  if (optional) lab.append(' ', el('span', 'opt-tag', '(opcional)'));
  lab.htmlFor = id;
  const input = multiline ? el('textarea', 'input') : el('input', 'input');
  input.id = id;
  if (multiline) input.rows = rows; else input.type = type;
  if (type === 'number') { input.inputMode = 'numeric'; input.min = '0'; }
  input.value = value ?? '';
  input.addEventListener('input', () => onInput(input.value));
  wrap.append(lab, adorned('', input));
  if (help) wrap.append(el('p', 'help', help));
  return wrap;
}

const numOrNull = (v) => (v === '' ? null : Number(v));

/** Renders one part of `draft.signup` ('inscricao' | 'depois' | 'perguntas'); calls `onDirty()` after every change. */
export function renderInscricaoTab(container, draft, onDirty, part) {
  const s = draft.signup;
  let openId = null;
  let hintDismissed = false;

  const dirty = () => onDirty();
  const indexOf = (id) => s.questions.findIndex((q) => q.id === id);

  function settingsNodes() {
    const nodes = [modeChoice(modeOf(s), (mode) => {
      s.open = mode === 'open';
      s.noForm = mode === 'none';
      dirty();
      draw(`#f-signup-${mode}`);
    })];

    if (s.noForm) {
      nodes.push(field('f-howToJoin', 'Como participar', s.howToJoin, {
        multiline: true, rows: 5, help: 'Obrigatório para publicar. Diga onde ir, quando e o que levar.',
        onInput: (v) => { s.howToJoin = v; dirty(); },
      }));
    }

    if (s.open) {
      // <!-- MudGrid: MudNumericField Vagas + MudDatePicker Inscrições até -->
      const pair = el('div', 'field-pair');
      pair.append(
        field('f-vacancies', 'Vagas', s.vacancies ?? '', { type: 'number', optional: true, help: 'Deixe em branco para não limitar.', onInput: (v) => { s.vacancies = numOrNull(v); dirty(); } }),
        field('f-deadline', 'Inscrições até', s.deadline, { type: 'date', help: 'Depois desta data o botão some.', onInput: (v) => { s.deadline = v; dirty(); } }),
      );
      nodes.push(pair);
      nodes.push(field('f-before', 'Antes de começar', s.before, {
        multiline: true, rows: 4, help: 'Aparece no topo do formulário. Diga o que a família precisa ter em mãos.',
        onInput: (v) => { s.before = v; dirty(); },
      }));
    }
    return nodes;
  }

  function questionNodes() {
    // <!-- MudStack Row: MudIcon Lock + MudText Typo.body2 -->
    const consent = el('p', 'fb-consent');
    consent.innerHTML = icon('lock');
    consent.append(el('span', '', CONSENT));
    return [questionsSection(), consent];
  }

  const PARTS = { inscricao: settingsNodes, depois: () => [stepsSection()], perguntas: questionNodes };

  function draw(focusSel) {
    container.replaceChildren(...PARTS[part]());
    if (focusSel) container.querySelector(focusSel)?.focus();
  }

  // ---------- Depois do envio ----------
  function stepsSection() {
    const sec = el('section', 'ed-col');
    sec.append(el('p', 'group-note', 'Os próximos passos que a família vê depois de enviar.'));
    if (s.after.length) {
      // <!-- MudList: one MudTextField per step -->
      const ol = el('ol', 'fb-steps');
      s.after.forEach((step, i) => {
        const li = el('li');
        const f = field(`f-after-${i}`, `Passo ${i + 1}`, step, { onInput: (v) => { s.after[i] = v; dirty(); } });
        const rm = iconButton('close', `Remover passo ${i + 1}`);
        rm.addEventListener('click', () => {
          s.after.splice(i, 1);
          dirty();
          draw(s.after.length ? `#f-after-${Math.min(i, s.after.length - 1)}` : '#f-add-step');
        });
        li.append(f, rm);
        ol.append(li);
      });
      sec.append(ol);
    }
    const add = button('Adicionar passo', 'btn btn--text', 'add');
    add.id = 'f-add-step';
    add.addEventListener('click', () => { s.after.push(''); dirty(); draw(`#f-after-${s.after.length - 1}`); });
    const bar = el('div', 'fb-addbar');
    bar.append(add);
    sec.append(bar);
    return sec;
  }

  // ---------- Perguntas ----------
  function addButtons() {
    const add = button('Adicionar pergunta', 'btn btn--outlined', 'add');
    add.addEventListener('click', openAddDialog);
    const copy = button('Copiar de outro projeto', 'btn btn--outlined');
    copy.addEventListener('click', openCopyDialog);
    return [add, copy];
  }

  function questionsSection() {
    const sec = el('section', 'ed-col');

    const noContact = s.questions.length > 0 && !s.questions.some((q) => q.kind === 'phone' || q.kind === 'email');
    if (noContact && !hintDismissed) {
      // <!-- MudAlert Severity.Warning Variant.Text -->
      const note = el('div', 'note note--warn fb-hint');
      note.innerHTML = icon('warn');
      const body = el('div', 'fb-hint-body');
      body.append(el('p', '', CONTACT_HINT));
      const dismiss = button('Dispensar aviso');
      dismiss.addEventListener('click', () => { hintDismissed = true; draw('#f-questions'); });
      body.append(dismiss);
      note.append(body);
      sec.append(note);
    }

    const list = el('div', 'qlist');
    list.id = 'f-questions';
    list.tabIndex = -1;
    if (!s.questions.length) {
      // <!-- Empty state: MudPaper + MudText + MudButton x2 -->
      const empty = el('div', 'empty');
      empty.append(el('div', 'empty-art'), el('strong', '', 'Este formulário ainda não tem perguntas'),
        el('p', 'muted', 'Comece por uma pergunta pronta ou copie o formulário de outro projeto.'));
      const acts = el('div', 'fb-addbar');
      acts.append(...addButtons());
      empty.append(acts);
      list.append(empty);
      sec.append(list);
      return sec;
    }
    s.questions.forEach((q, i) => list.append(q.id === openId ? openCard(q, i) : closedCard(q)));
    sec.append(list);
    const bar = el('div', 'fb-addbar');
    bar.append(...addButtons());
    sec.append(bar);
    return sec;
  }

  function closedCard(q) {
    // <!-- MudPaper Outlined: MudButton (full width) opening the question in place -->
    const card = el('div', 'qcard');
    card.dataset.qid = q.id;
    const head = el('button', 'qcard-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', 'false');
    head.innerHTML = kindIcon(q.kind);
    const t = el('span', 'txt');
    t.append(el('strong', '', q.label.trim() || 'Pergunta sem título'), el('span', '', summary(q)));
    head.append(t, Object.assign(document.createElement('span'), { innerHTML: icon('edit') }));
    head.addEventListener('click', () => { openId = q.id; draw(`#q-${q.id}-label`); });
    card.append(head);
    return card;
  }

  function openCard(q, i) {
    // <!-- MudPaper Elevation=0 Class="qcard--open": question editor -->
    const card = el('div', 'qcard qcard--open');
    card.dataset.qid = q.id;
    const head = el('button', 'qcard-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', 'true');
    head.innerHTML = kindIcon(q.kind);
    head.append(el('span', 'kind', kindInfo(q.kind)?.label ?? q.kind));
    head.addEventListener('click', () => { openId = null; draw(`[data-qid="${q.id}"] .qcard-head`); });
    card.append(head);

    card.append(
      field(`q-${q.id}-label`, 'Pergunta', q.label, { onInput: (v) => { q.label = v; dirty(); } }),
      field(`q-${q.id}-help`, 'Explicação', q.help, { optional: true, onInput: (v) => { q.help = v; dirty(); } }),
      switchControl('Obrigatória', q.required, () => { q.required = !q.required; dirty(); draw(`[data-qid="${q.id}"] [role=switch]`); }),
    );

    if (q.kind === 'single' || q.kind === 'multi') card.append(optionsEditor(q));
    if (q.kind === 'date' || q.kind === 'birthdate') card.append(dateRangeEditor(q));
    if (q.kind === 'number') {
      const pair = el('div', 'field-pair');
      pair.append(
        field(`q-${q.id}-min`, 'Mínimo', q.min ?? '', { type: 'number', optional: true, onInput: (v) => { q.min = numOrNull(v); dirty(); } }),
        field(`q-${q.id}-max`, 'Máximo', q.max ?? '', { type: 'number', optional: true, onInput: (v) => { q.max = numOrNull(v); dirty(); } }),
      );
      card.append(pair);
    }

    // <!-- MudStack Row Justify.FlexEnd: MudButton Variant.Text x4 + MudButton Variant.Filled -->
    const acts = el('div', 'q-acts');
    const up = button('Subir', 'btn btn--text', 'up');
    up.dataset.act = 'Subir';
    up.disabled = i === 0;
    up.addEventListener('click', () => move(q, -1, 'Subir'));
    const down = button('Descer', 'btn btn--text', 'down');
    down.dataset.act = 'Descer';
    down.disabled = i === s.questions.length - 1;
    down.addEventListener('click', () => move(q, 1, 'Descer'));
    const dup = button('Duplicar', 'btn btn--text');
    dup.addEventListener('click', () => {
      const copy = { ...structuredClone(q), id: newQuestion(q.kind).id };
      s.questions.splice(indexOf(q.id) + 1, 0, copy);
      openId = copy.id;
      dirty();
      draw(`#q-${copy.id}-label`);
      toast('Pergunta duplicada');
    });
    const rm = button('Remover', 'btn btn--text', 'trash');
    rm.addEventListener('click', () => removeQuestion(q));
    const done = button('Pronto', 'btn btn--tonal');
    done.addEventListener('click', () => { openId = null; draw(`[data-qid="${q.id}"] .qcard-head`); });
    acts.append(up, down, dup, rm, done);
    card.append(acts);
    return card;
  }

  function move(q, delta, label) {
    const i = indexOf(q.id);
    const j = i + delta;
    if (j < 0 || j >= s.questions.length) return;
    [s.questions[i], s.questions[j]] = [s.questions[j], s.questions[i]];
    dirty();
    // Keep focus on the same action; fall back to the label when it became disabled.
    const atEdge = (label === 'Subir' && j === 0) || (label === 'Descer' && j === s.questions.length - 1);
    draw(atEdge ? `#q-${q.id}-label` : `[data-qid="${q.id}"] .q-acts [data-act="${label}"]`);
  }

  function optionsEditor(q) {
    const sec = el('div', 'fb-options');
    sec.append(el('p', 'fb-sub', 'Opções'));
    q.options.forEach((opt, k) => {
      const row = el('div', 'opt-row');
      row.innerHTML = icon(q.kind === 'single' ? 'check-c' : 'check');
      const input = el('input', 'input');
      input.type = 'text';
      input.id = `q-${q.id}-opt-${k}`;
      input.setAttribute('aria-label', `Opção ${k + 1}`);
      input.value = opt;
      input.addEventListener('input', () => { q.options[k] = input.value; dirty(); });
      const rm = iconButton('close', `Remover opção ${k + 1}`);
      rm.disabled = q.options.length <= 1;
      rm.addEventListener('click', () => {
        q.options.splice(k, 1);
        dirty();
        draw(`#q-${q.id}-opt-${Math.min(k, q.options.length - 1)}`);
      });
      row.append(input, rm);
      sec.append(row);
    });
    const add = button('Adicionar opção', 'btn btn--text', 'add');
    add.addEventListener('click', () => {
      q.options.push(`Opção ${q.options.length + 1}`);
      dirty();
      draw(`#q-${q.id}-opt-${q.options.length - 1}`);
    });
    sec.append(add, switchControl('Incluir “Outro” com espaço para escrever', q.allowOther, () => {
      q.allowOther = !q.allowOther;
      dirty();
      draw(`[data-qid="${q.id}"] .fb-options [role=switch]`);
    }));
    return sec;
  }

  function dateRangeEditor(q) {
    // <!-- MudStack Row: MudDatePicker x2 (Label "Data mínima" / "Data máxima") -->
    const row = el('div', 'fb-age');
    const one = (label, val, set) => {
      const f = el('div', 'field');
      const lb = el('label', '', label);
      const n = el('input', 'input');
      n.type = 'date';
      n.id = `q-${q.id}-${label === 'Data mínima' ? 'mindate' : 'maxdate'}`;
      lb.htmlFor = n.id;
      n.value = val ?? '';
      n.addEventListener('input', () => { set(n.value || null); dirty(); });
      f.append(lb, adorned('cal', n));
      return f;
    };
    row.append(one('Data mínima', q.minDate, (v) => { q.minDate = v; }), one('Data máxima', q.maxDate, (v) => { q.maxDate = v; }));
    const wrap = el('div', 'ed-col');
    wrap.append(row, el('p', 'group-note', 'Os dois limites são opcionais. Deixe em branco o que não se aplica.'));
    return wrap;
  }

  async function removeQuestion(q) {
    const n = answeredCount(draft.id, q.id);
    const body = n === 0
      ? 'A pergunta sai do formulário.'
      : `${plural(n, 'inscrição já respondeu', 'inscrições já responderam')} esta pergunta. As respostas continuam na lista de inscrições.`;
    const ok = await confirmDialog({ title: 'Remover esta pergunta?', body: el('p', '', body), confirmLabel: 'Remover', danger: true });
    if (!ok) return;
    const i = indexOf(q.id);
    s.questions.splice(i, 1);
    if (openId === q.id) openId = null;
    dirty();
    const next = s.questions[Math.min(i, s.questions.length - 1)];
    draw(next ? `[data-qid="${next.id}"] .qcard-head` : '#f-questions');
    toast('Pergunta removida');
  }

  // ---------- Dialogs ----------
  function openAddDialog() {
    const body = el('div', 'ed-col');
    let dialog;
    for (const [group, title] of [['ready', 'Prontas'], ['custom', 'Do seu jeito']]) {
      body.append(el('h3', 't-h3', title));
      const grid = el('div', 'grid2');
      for (const k of KINDS.filter((x) => x.group === group)) {
        // <!-- MudCardActionArea tile -->
        const t = el('button', 'tile');
        t.type = 'button';
        t.innerHTML = kindIcon(k.kind);
        t.append(el('strong', '', k.label));
        t.addEventListener('click', () => {
          const q = newQuestion(k.kind);
          s.questions.push(q);
          openId = q.id;
          dirty();
          dialog.close();
          draw(`#q-${q.id}-label`);
        });
        grid.append(t);
      }
      body.append(grid);
    }
    dialog = openDialog({ title: 'Adicionar pergunta', body, className: 'dialog--full', actions: [{ label: 'Cancelar', variant: 'text' }] });
  }

  function openCopyDialog() {
    const sources = getProjects().filter((p) => p.id !== draft.id && p.signup?.questions?.length);
    if (!sources.length) {
      openDialog({ title: 'Copiar de outro projeto', body: el('p', '', 'Nenhum outro projeto tem perguntas ainda.'), actions: [{ label: 'Fechar', variant: 'text' }] });
      return;
    }
    let selected = sources[0];
    const body = el('div', 'ed-col');
    // <!-- MudRadioGroup T="string" -->
    const group = el('div', 'copy-list');
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Projeto de origem');
    const preview = el('div', 'copy-preview');
    const renderPreview = () => {
      const ul = el('ul');
      for (const q of selected.signup.questions) ul.append(el('li', '', q.label || kindInfo(q.kind)?.label));
      preview.replaceChildren(el('p', 'fb-sub', 'Perguntas que serão copiadas'), ul);
    };
    sources.forEach((p, k) => {
      const lab = el('label', 'copy-opt');
      const r = el('input');
      r.type = 'radio';
      r.name = 'copy-src';
      r.value = p.id;
      r.checked = k === 0;
      r.addEventListener('change', () => { selected = p; renderPreview(); });
      const t = el('span', 'txt');
      t.append(el('strong', '', p.name), el('span', 'muted', plural(p.signup.questions.length, 'pergunta', 'perguntas')));
      lab.append(r, t);
      group.append(lab);
    });
    renderPreview();
    body.append(group, preview, el('p', 'group-note', 'As perguntas entram no fim do formulário. Você pode editar depois.'));
    openDialog({
      title: 'Copiar de outro projeto',
      body,
      actions: [
        { label: 'Cancelar', variant: 'text' },
        {
          label: 'Copiar perguntas', variant: 'filled', onClick: () => {
            const copies = selected.signup.questions.map((q) => ({ ...structuredClone(q), id: newQuestion(q.kind).id }));
            s.questions.push(...copies);
            openId = null;
            dirty();
            queueMicrotask(() => draw(`[data-qid="${copies[0].id}"] .qcard-head`));
            toast(`${plural(copies.length, 'pergunta copiada', 'perguntas copiadas')}`);
          },
        },
      ],
    });
  }

  draw();
}
