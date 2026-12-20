// Public signup flow (Inscricao.razor, interactive): one question per screen, review, consent, confirmation.
// The same renderSignupFlow runs inside the admin editor's "Ver como a família vê" preview, where nothing is saved.
import { addRoute } from '../router.js';
import { addSignup, getProjects, signupCount, today } from '../store.js';
import { projectState } from '../projects.js';
import { validateAnswer } from '../questions.js';
import { TERM_VERSION } from './termo.js';
import { icon, adorned, termLink } from '../ui.js';
import { bindMask, PHONE_HINT } from '../masks.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function button(label, cls, onClick) {
  const b = el('button', cls, label);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

const SEG_MAX = 4; // ≤ 4 short options → segmented picker; otherwise radio rows
const SEG_LABEL_MAX = 16;
const OTHER = 'Outro';
const OTHER_MSG = 'Escreva qual é a outra opção.';

const CHOICE_KINDS = new Set(['single', 'yesno', 'multi']);
const useSeg = (opts) => opts.length <= SEG_MAX && opts.every((o) => o.length <= SEG_LABEL_MAX);

/** Text shown for an answer on the review screen. */
function display(q, v) {
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return null;
  if (q.kind === 'yesno') return v ? 'Sim' : 'Não';
  if (q.kind === 'address') return [v.cep, v.street].filter((x) => String(x ?? '').trim()).join(' · ') || null;
  if ((q.kind === 'birthdate' || q.kind === 'date') && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v.split('-').reverse().join('/');
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

/**
 * Renders the whole flow for `project` into `container`. State lives in this closure.
 * preview: shows the "Prévia" banner and never calls addSignup. onExit: called by "Voltar" on the first
 * question and "Voltar ao início" (preview); the public page links instead.
 */
export function renderSignupFlow(container, project, { preview = false, onExit } = {}) {
  const questions = project.signup?.questions ?? [];
  const n = questions.length;
  const answers = {};
  const other = {}; // qid → { on, text } for choice questions with "Outro"
  let step = 0; // 0..n-1 question, n review, n+1 done
  let toReview = false;
  let consent = false;
  let protocol = null;
  const H = preview ? 'h3' : 'h1';

  /** Value that is validated and stored, folding "Outro" into the answer. */
  function valueOf(q) {
    const v = answers[q.id];
    const o = other[q.id];
    if (!o?.on) return v;
    if (q.kind === 'single') return o.text;
    return [...(v ?? []), o.text];
  }

  function errorOf(q) {
    const o = other[q.id];
    if (o?.on && !String(o.text ?? '').trim()) return OTHER_MSG;
    return validateAnswer(q, valueOf(q), today());
  }

  function banner() {
    if (!preview) return null;
    // <!-- MudAlert Severity.Warning Variant.Text -->
    const b = el('div', 'note note--warn sf-preview');
    b.setAttribute('role', 'note');
    b.innerHTML = icon('eye');
    const t = el('div');
    t.append(el('strong', '', 'Prévia: nada é salvo'), el('span', '', 'É assim que a família vê o formulário.'));
    b.append(t);
    return b;
  }

  function beforeNote() {
    const text = String(project.signup?.before ?? '').trim();
    if (!text) return null;
    // <!-- MudAlert Severity.Info Variant.Text: "Antes de começar" -->
    const b = el('div', 'note sf-before');
    b.setAttribute('role', 'note');
    b.innerHTML = icon('info');
    const t = el('div');
    t.append(el('strong', '', 'Antes de começar'), el('span', '', text));
    b.append(t);
    return b;
  }

  function title(text, cls = 'q') {
    const h = el(H, cls, text);
    h.tabIndex = -1;
    return h;
  }

  function stickyBar(...buttons) {
    // <!-- MudStack Row (sticky action bar): MudButton Variant.Outlined + Variant.Filled -->
    const bar = el('div', 'p-sticky');
    bar.append(...buttons.filter(Boolean));
    return bar;
  }

  function goBackOut() {
    if (preview) { onExit?.(); return; }
    location.hash = `#/projetos/${project.id}`;
  }

  function go(next) {
    step = next;
    draw();
    container.querySelector('.q, .t-h1')?.focus();
  }

  // ---------- question screen ----------
  function drawQuestion(q, i) {
    const errId = `sf-${q.id}-e`;
    const helpId = `sf-${q.id}-h`;
    const titleId = `sf-${q.id}-t`;
    const err = el('span', 'err');
    err.id = errId;
    err.setAttribute('aria-live', 'polite');
    err.hidden = true;
    const inputs = [];

    const showError = (msg) => {
      err.hidden = !msg;
      err.innerHTML = msg ? icon('err') : '';
      if (msg) err.append(msg);
      // "Outro" chosen with "Qual?" empty: only that input is wrong, so only it turns red.
      const onOther = msg === OTHER_MSG;
      for (const inp of inputs) inp.setAttribute('aria-invalid', msg && !onOther ? 'true' : 'false');
      ctl.querySelector(`#sf-${q.id}-outro`)?.setAttribute('aria-invalid', String(onOther));
      // Choice questions: otherwise the error belongs to the whole group (catalog group-error), not to each option.
      if (CHOICE_KINDS.has(q.kind)) {
        const on = Boolean(msg) && !onOther;
        ctl.classList.toggle('group-err', on);
        if (!on && ctl.dataset.pattern === 'group-error') delete ctl.dataset.pattern;
      }
    };
    const describe = (inp) => {
      inp.setAttribute('aria-describedby', [q.help ? helpId : '', errId].filter(Boolean).join(' '));
      // aria-required is not allowed on role=group (multi); radiogroup and inputs take it.
      if (q.required && inp.getAttribute('role') !== 'group') inp.setAttribute('aria-required', 'true');
      inputs.push(inp);
      return inp;
    };

    // <!-- MudProgressLinear Value=i+1 Max=n + MudText Typo.body2 -->
    const prog = el('div', 'progress-top');
    prog.append(el('span', 't-small muted', `Pergunta ${i + 1} de ${n}`));
    const bar = el('div', 'meter-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(n));
    bar.setAttribute('aria-valuenow', String(i + 1));
    bar.setAttribute('aria-label', 'Progresso da inscrição');
    const fill = el('span');
    fill.style.width = `${Math.round(((i + 1) / n) * 100)}%`;
    bar.append(fill);
    prog.append(bar);

    const h = title(q.label || 'Pergunta sem título');
    h.id = titleId;
    const body = el('div', 'sf-body');
    if (!q.required) h.append(' ', el('span', 'opt-tag', '(opcional)'));
    body.append(h);
    if (q.help) { const p = el('p', 'muted', q.help); p.id = helpId; body.append(p); }

    const ctl = el('div', 'sf-ctl');
    const textInput = (type, extra = {}) => {
      // <!-- MudTextField T="string" Variant.Outlined (InputType per kind) -->
      const inp = el(q.kind === 'long' ? 'textarea' : 'input', 'input');
      if (q.kind !== 'long') inp.type = type;
      inp.id = `sf-${q.id}`;
      inp.setAttribute('aria-labelledby', titleId);
      Object.assign(inp, extra);
      inp.value = answers[q.id] ?? '';
      // The mask is bound first so the listener below reads the already formatted value.
      if (['phone', 'cpf', 'nis'].includes(q.kind)) bindMask(inp, q.kind);
      inp.addEventListener('input', () => { answers[q.id] = inp.value; if (!err.hidden) showError(errorOf(q)); });
      inp.addEventListener('blur', () => { if (String(inp.value).trim()) showError(errorOf(q)); });
      return describe(inp);
    };

    switch (q.kind) {
      case 'phone': {
        const inp = textInput('tel', { autocomplete: 'tel' });
        const hint = el('div', 'help', PHONE_HINT);
        hint.id = `sf-${q.id}-f`;
        inp.setAttribute('aria-describedby', `${hint.id} ${inp.getAttribute('aria-describedby')}`);
        ctl.append(adorned('phone', inp), hint);
        break;
      }
      case 'email': ctl.append(adorned('mail', textInput('email', { inputMode: 'email', autocomplete: 'email' }))); break;
      case 'name': ctl.append(adorned('person', textInput('text', { autocomplete: 'name' }))); break;
      case 'cpf': case 'nis': ctl.append(adorned('doc', textInput('text'))); break;
      case 'number': ctl.append(adorned('text', textInput('text', { inputMode: 'decimal' }))); break;
      case 'birthdate': case 'date': ctl.append(adorned('cal', textInput('date'))); break;
      case 'long': ctl.append(adorned('chat', textInput('text'))); break;
      case 'address': {
        const v = answers[q.id] ?? { cep: '', street: '' };
        answers[q.id] = v;
        for (const [key, label, extra] of [['cep', 'CEP', { inputMode: 'numeric', autocomplete: 'postal-code' }], ['street', 'Rua, quadra ou conjunto', { autocomplete: 'street-address' }]]) {
          // <!-- MudTextField Label per part -->
          const f = el('div', 'field');
          const lb = el('label', '', label);
          const inp = el('input', 'input');
          inp.id = `sf-${q.id}-${key}`;
          lb.htmlFor = inp.id;
          Object.assign(inp, extra);
          inp.value = v[key] ?? '';
          if (key === 'cep') bindMask(inp, 'cep');
          inp.addEventListener('input', () => { v[key] = inp.value; if (!err.hidden) showError(errorOf(q)); });
          f.append(lb, adorned('place', describe(inp)));
          ctl.append(f);
        }
        ctl.querySelector('input')?.setAttribute('aria-describedby', [q.help ? helpId : '', errId].filter(Boolean).join(' '));
        break;
      }
      case 'yesno': case 'single': {
        const opts = q.kind === 'yesno' ? ['Sim', 'Não'] : [...(q.options ?? []), ...(q.allowOther ? [OTHER] : [])];
        const o = other[q.id] ?? (other[q.id] = { on: false, text: '' });
        const selected = () => (q.kind === 'yesno'
          ? (answers[q.id] === undefined ? null : (answers[q.id] ? 'Sim' : 'Não'))
          : (o.on ? OTHER : answers[q.id] ?? null));
        const otherBox = el('div', 'field sf-other');
        const choose = (opt) => {
          if (q.kind === 'yesno') answers[q.id] = opt === 'Sim';
          else if (opt === OTHER) { o.on = true; answers[q.id] = undefined; }
          else { o.on = false; answers[q.id] = opt; }
          sync();
          if (!err.hidden) showError(errorOf(q));
        };
        let group;
        if (useSeg(opts)) {
          // <!-- MudToggleGroup T="string" SelectionMode.SingleSelection (CheckMark) -->
          group = el('div', 'seg');
          group.setAttribute('role', 'radiogroup');
          group.setAttribute('aria-labelledby', titleId);
          for (const opt of opts) {
            const b = button('', '', () => choose(opt));
            b.setAttribute('role', 'radio');
            b.dataset.v = opt;
            b.innerHTML = icon('check');
            b.append(opt);
            group.append(b);
          }
        } else {
          // <!-- MudRadioGroup T="string": one MudRadio per option -->
          group = el('div', 'opts');
          group.setAttribute('role', 'radiogroup');
          group.setAttribute('aria-labelledby', titleId);
          opts.forEach((opt, k) => {
            const lb = el('label', 'opt');
            const r = el('input');
            r.type = 'radio';
            r.name = `sf-${q.id}`;
            r.id = `sf-${q.id}-${k}`;
            r.value = opt;
            r.addEventListener('change', () => choose(opt));
            lb.append(r, el('span', '', opt));
            group.append(lb);
          });
        }
        describe(group);
        const sync = () => {
          const cur = selected();
          for (const b of group.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset.v === cur));
          for (const r of group.querySelectorAll('input')) r.checked = r.value === cur;
          otherBox.hidden = !o.on;
        };
        ctl.append(group);
        if (q.allowOther && q.kind === 'single') ctl.append(otherInput(q, o, otherBox, () => { if (!err.hidden) showError(errorOf(q)); }));
        sync();
        break;
      }
      case 'multi': {
        const o = other[q.id] ?? (other[q.id] = { on: false, text: '' });
        const otherBox = el('div', 'field sf-other');
        // <!-- MudStack: one MudCheckBox per option -->
        const group = el('div', 'opts');
        group.setAttribute('role', 'group');
        group.setAttribute('aria-labelledby', titleId);
        const opts = [...(q.options ?? []), ...(q.allowOther ? [OTHER] : [])];
        opts.forEach((opt, k) => {
          const lb = el('label', 'check');
          const c = el('input');
          c.type = 'checkbox';
          c.id = `sf-${q.id}-${k}`;
          c.checked = opt === OTHER ? o.on : (answers[q.id] ?? []).includes(opt);
          c.addEventListener('change', () => {
            if (opt === OTHER) { o.on = c.checked; otherBox.hidden = !o.on; }
            else {
              const cur = new Set(answers[q.id] ?? []);
              if (c.checked) cur.add(opt); else cur.delete(opt);
              answers[q.id] = (q.options ?? []).filter((x) => cur.has(x));
            }
            if (!err.hidden) showError(errorOf(q));
          });
          lb.append(c, el('span', '', opt));
          group.append(lb);
        });
        describe(group);
        ctl.append(group);
        if (q.allowOther) ctl.append(otherInput(q, o, otherBox, () => { if (!err.hidden) showError(errorOf(q)); }));
        otherBox.hidden = !o.on;
        break;
      }
      default: ctl.append(adorned('text', textInput('text')));
    }
    ctl.append(err);
    body.append(ctl);

    const cont = () => {
      const msg = errorOf(q);
      showError(msg);
      if (msg === OTHER_MSG) { ctl.querySelector(`#sf-${q.id}-outro`)?.focus(); return; }
      if (msg) { (inputs[0]?.matches?.('input, textarea') ? inputs[0] : inputs[0]?.querySelector('input, button'))?.focus(); return; }
      go(toReview || i === n - 1 ? n : i + 1);
    };
    const skip = q.required ? null : button('Pular', 'btn btn--text sf-skip', () => {
      delete answers[q.id];
      if (other[q.id]) other[q.id] = { on: false, text: '' };
      go(toReview || i === n - 1 ? n : i + 1);
    });
    const back = button('Voltar', 'btn btn--outlined', () => {
      if (toReview) { go(n); return; }
      if (i === 0) goBackOut(); else go(i - 1);
    });
    const next = button('Continuar', 'btn btn--filled', cont);
    for (const inp of inputs) {
      if (inp.matches('input:not([type=radio]):not([type=checkbox])')) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); cont(); } });
    }
    const parts = [banner(), i === 0 && !toReview ? beforeNote() : null, prog, body];
    if (skip) parts.push(skip);
    parts.push(stickyBar(back, next));
    container.replaceChildren(...parts.filter(Boolean));
  }

  function otherInput(q, o, box, onChange) {
    // <!-- MudTextField Label="Qual?" (shown when "Outro" is chosen) -->
    const lb = el('label', '', 'Qual?');
    const inp = el('input', 'input');
    inp.id = `sf-${q.id}-outro`;
    lb.htmlFor = inp.id;
    inp.value = o.text;
    if (q.required) inp.setAttribute('aria-required', 'true'); // must be filled once "Outro" is chosen
    inp.setAttribute('aria-describedby', `sf-${q.id}-e`);
    inp.addEventListener('input', () => { o.text = inp.value; onChange(); });
    box.append(lb, adorned('text', inp));
    return box;
  }

  // ---------- review ----------
  function drawReview() {
    const h = title('Confira antes de enviar');
    const intro = el('p', 'muted', 'Toque em Alterar para corrigir uma resposta.');
    // <!-- MudList: MudListItem per answer + MudIconButton Icon=Edit -->
    const ul = el('ul', 'review');
    questions.forEach((q, i) => {
      const li = el('li');
      const txt = el('span', 'txt');
      const shown = display(q, valueOf(q));
      txt.append(el('span', 'k', q.label || 'Pergunta sem título'), shown === null ? el('span', 'v muted', 'Sem resposta') : el('span', 'v', shown));
      const b = button('', 'btn btn--icon', () => { toReview = true; go(i); });
      b.setAttribute('aria-label', `Alterar ${q.label || `pergunta ${i + 1}`}`);
      b.innerHTML = icon('edit');
      li.append(txt, b);
      ul.append(li);
    });

    // <!-- MudCheckBox T="bool" Required (consent, records TERM_VERSION) + MudLink Target="_blank" -->
    const lb = el('label', 'check sf-agree');
    const c = el('input');
    c.type = 'checkbox';
    c.id = 'sf-consent';
    c.checked = consent;
    const agree = el('span', '', 'Concordo que o PROAME use estes dados só para esta inscrição, conforme o ');
    agree.append(termLink(), '.');
    lb.append(c, agree);

    const send = button('Enviar inscrição', 'btn btn--filled', submit);
    send.disabled = !consent;
    c.addEventListener('change', () => { consent = c.checked; send.disabled = !consent; });
    const back = button('Voltar', 'btn btn--outlined', () => { toReview = false; go(Math.max(0, n - 1)); });
    if (!n) back.hidden = true;
    container.replaceChildren(...[banner(), h, intro, n ? ul : null, lb, stickyBar(back, send)].filter(Boolean));
  }

  function submit() {
    if (!consent) return;
    if (!preview) {
      // Re-check on submit: vacancies may have filled while the family was answering.
      const fresh = getProjects().find((x) => x.id === project.id);
      const state = fresh ? projectState(fresh, today(), signupCount(project.id)) : 'draft';
      if (state !== 'open') { closedNotice(container, fresh ?? project, state); return; }
      const out = {};
      for (const q of questions) { const v = valueOf(q); if (display(q, v) !== null) out[q.id] = v; }
      const saved = addSignup({ projectId: project.id, answers: out, consentVersion: TERM_VERSION });
      if (!saved) return; // storage full: the message is already shown and the answers stay on screen
      protocol = saved.protocol;
    }
    go(n + 1);
  }

  // ---------- confirmation ----------
  function drawDone() {
    const mark = el('div', 'done-mark');
    mark.innerHTML = icon('check');
    const h = el(H, 't-h1', 'Inscrição enviada');
    h.tabIndex = -1;
    const proj = el('p', 'muted', project.title);
    // <!-- MudPaper Outlined (dashed): protocol number -->
    const prot = el('div', 'protocol');
    prot.append(el('span', 't-small muted', 'Número do protocolo'), el('b', '', preview ? 'Na prévia não há protocolo' : protocol));
    const next = el(preview ? 'h4' : 'h2', 't-h3', 'O que acontece agora');
    const steps = (project.signup?.after ?? []).map((s) => (typeof s === 'string' ? s : s?.text ?? '')).filter((s) => s.trim());
    let list;
    if (steps.length) {
      list = el('ol', 'steps');
      for (const s of steps) { const li = el('li'); li.append(el('span', '', s)); list.append(li); }
    } else list = el('p', '', 'A equipe vai analisar sua inscrição e entrar em contato.');

    // <!-- MudStack (sticky): MudButton Variant.Filled Color.Secondary (tonal) StartIcon=Download + MudButton Variant.Text -->
    const bar = el('div', 'p-sticky p-sticky--col');
    const save = button('', 'btn btn--tonal', () => window.print());
    save.innerHTML = icon('down');
    save.append('Salvar comprovante');
    let home;
    if (preview) home = button('Voltar ao início', 'btn btn--text', () => onExit?.());
    else { home = el('a', 'btn btn--text', 'Voltar ao início'); home.href = '#/'; }
    bar.append(save, home);
    container.replaceChildren(...[banner(), mark, h, proj, prot, next, list, bar].filter(Boolean));
  }

  function draw() {
    container.classList.add('sf');
    if (step < n) drawQuestion(questions[step], step);
    else if (step === n) drawReview();
    else drawDone();
  }

  draw();
}

function closedNotice(main, p, state) {
  // <!-- MudAlert Severity.Info: same notice as the project page -->
  const back = el('a', 'back-link');
  back.href = `#/projetos/${p.id}`;
  back.innerHTML = icon('back');
  back.append('Voltar ao projeto');
  const h1 = el('h1', 't-h1', p.title);
  h1.tabIndex = -1;
  const note = el('div', 'note proj-closed');
  note.setAttribute('role', 'status');
  note.innerHTML = icon('info');
  const t = el('div');
  const noForm = state === 'continuous' || state === 'noform';
  t.append(el('strong', '', noForm ? 'Sem inscrição no site' : state === 'full' ? 'Vagas preenchidas' : 'Inscrições encerradas'),
    el('span', '', noForm
      ? 'A página do projeto explica como participar.'
      : 'Acompanhe esta página: quando abrirmos uma nova turma, as inscrições aparecem aqui.'));
  note.append(t);
  main.classList.remove('sf');
  main.replaceChildren(back, h1, note);
  h1.focus();
}

function notFound(main) {
  // <!-- Empty state: MudText Typo.h1 + body + MudButton Href="/projetos" -->
  const box = el('div', 'empty');
  box.innerHTML = '<div class="empty-art" aria-hidden="true"></div>';
  const h1 = el('h1', 't-h2', 'Projeto não encontrado');
  h1.tabIndex = -1;
  const a = el('a', 'btn btn--outlined', 'Ver todos os projetos');
  a.href = '#/projetos';
  box.append(h1, el('p', 'muted', 'Este projeto não existe ou ainda não foi publicado.'), a);
  main.replaceChildren(box);
}

addRoute('#/projetos/:id/inscricao', (main, params) => {
  const p = getProjects().find((x) => x.id === params.id && x.status === 'published');
  if (!p) { notFound(main); return; }
  const state = projectState(p, today(), signupCount(p.id));
  if (state !== 'open') { closedNotice(main, p, state); return; }
  const back = el('a', 'back-link');
  back.href = `#/projetos/${p.id}`;
  back.innerHTML = icon('back');
  back.append(p.title);
  const flow = el('div');
  main.replaceChildren(back, flow);
  renderSignupFlow(flow, p);
}, 'public');
