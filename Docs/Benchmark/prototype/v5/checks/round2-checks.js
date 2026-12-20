// Stakeholder round 2 check harness for Playwright MCP `browser_run_code_unsafe` (same shape as pair4-checks.js).
// Spec: design-stakeholder-round2.md §4 to §6. One function expression; `?checks=<section>` selects.
//   ?checks=r2-rules&hoje=2026-12-05    masks, field switches, offer/contact rules, seed and saved-data upgrade
//   ?checks=r2-menu&hoje=...            §4.1 top menu, bottom bar "Mais", headings
//   ?checks=r2-contato&hoje=...         §4.2/§4.3 public Contato, admin list, detail and editor
//   ?checks=r2-colab&hoje=...           §4.3/§4.5 help types, "Outro", field switches
//   ?checks=r2-masks&hoje=...           §4.4 typing, pasting and deleting with real keys
//   ?checks=r2-docs&hoje=...            §5 document categories: data upgrade, admin Documentos, public filter
//   ?checks=r2-noform&hoje=...          §6.1 projects without a signup form
//   ?checks=r2-momentos&hoje=...        §6.2 Momentos: rules, public, Home block, admin
//   ?checks=r2-upgrade3&hoje=...        §6 saved data from round 2 is upgraded, not discarded
// Returns { section, failures: string[] }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  const installHelpers = () => page.evaluate(() => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const txt = (n) => (n?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];
    const btn = (label, root = document) => [...root.querySelectorAll('button, a')]
      .find((b) => (b.getAttribute('aria-label') || txt(b)) === label && b.getClientRects().length);
    const setVal = (sel, v) => { const i = $(sel); if (!i) return; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
    const go = async (h) => { location.hash = '#/x'; await wait(80); location.hash = h; await wait(300); };
    const eqFactory = (failures) => (label, got, want) => {
      const g = JSON.stringify(got); const w = JSON.stringify(want);
      if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
    };
    window.__r = { wait, txt, $, $$, btn, setVal, go, eqFactory };
  });
  const inPage = async (fn) => {
    await installHelpers();
    return page.evaluate(fn);
  };

  // ---------- rules ----------
  if (section === 'r2-rules') {
    return { section, failures: await inPage(async () => {
      const failures = []; const eq = window.__r.eqFactory(failures);
      try {
        const k = await import('/v5/js/masks.js');
        const f = await import('/v5/js/fields.js');
        const o = await import('/v5/js/offers.js');
        const c = await import('/v5/js/contact.js');
        const q = await import('/v5/js/questions.js');
        const s = await import('/v5/js/store.js');
        s.resetToSeed();

        // masks
        const m = (kind, v) => k.formatMask(kind, v);
        eq('phone empty', m('phone', ''), '');
        eq('phone partial', m('phone', '619'), '(61) 9');
        eq('phone ddd only', m('phone', '61'), '(61');
        eq('phone 10', m('phone', '6133334444'), '(61) 3333-4444');
        eq('phone 11', m('phone', '61999990000'), '(61) 99999-0000');
        eq('phone 55 prefix', m('phone', '5561999990000'), '(61) 99999-0000');
        eq('phone plus', m('phone', '+1 (555) 123-4567'), '+1 555 1234567');
        eq('phone plus max', m('phone', '+1234567890123456').replace(/\D/g, '').length, 15);
        eq('cpf', m('cpf', '11144477735'), '111.444.777-35');
        eq('nis', m('nis', '12345678901'), '123.45678.90-1');
        eq('cep', m('cep', '72400000'), '72400-000');
        eq('valid plus 8', k.validPhone('+1234 5678'), true);
        eq('valid plus 7', k.validPhone('+1234567'), false);
        eq('valid br 10', k.validPhone('(61) 3333-4444'), true);
        eq('valid br 9', k.validPhone('999990000'), false);
        eq('hint', k.PHONE_HINT, 'Número de fora do Brasil? Comece com +');

        // signup answers
        const tel = { kind: 'phone', required: true };
        eq('answer plus ok', q.validateAnswer(tel, '+351 912 345 678', '2026-12-05'), null);
        eq('answer plus short', q.validateAnswer(tel, '+12 34', '2026-12-05') !== null, true);
        eq('answer cpf masked', q.validateAnswer({ kind: 'cpf' }, '111.444.777-35', '2026-12-05'), null);
        eq('answer cpf check digit', q.validateAnswer({ kind: 'cpf' }, '111.444.777-36', '2026-12-05') !== null, true);

        // field switches
        const cd = f.normalizeFields(undefined, f.COLAB_FIELDS);
        const flat = (x) => Object.fromEntries(Object.entries(x).map(([key, v]) => [key, `${+v.show}${+v.required}`]));
        eq('colab defaults', flat(cd), { name: '11', phone: '11', email: '10' });
        const kd = f.normalizeFields(undefined, f.CONTACT_FIELDS);
        eq('contact defaults', flat(kd), { name: '11', email: '10', phone: '10', message: '11' });
        eq('hidden never required', f.isRequired({ phone: { show: false, required: true } }, 'phone'), false);
        eq('shown required', f.isRequired(cd, 'name'), true);
        eq('partial saved', flat(f.normalizeFields({ email: { show: false } }, f.COLAB_FIELDS)).email, '00');
        eq('warning text', f.NO_REPLY_WARNING, 'Sem telefone ou e-mail você não consegue responder.');
        eq('can reply', f.canReply(kd), true);
        eq('cannot reply', f.canReply({ ...kd, phone: { show: false }, email: { show: false } }), false);

        // offers
        const types = s.getColaborarPage().types;
        eq('seed types', types.map((t) => t.id), ['dinheiro', 'cesta', 'alimentos', 'servico', 'voluntariado', 'formacao']);
        eq('seed labels', types.map((t) => t.label), ['Doação em dinheiro', 'Cesta básica', 'Alimentos ou lanche', 'Mão de obra ou serviço',
          'Voluntariado (aulas, monitoria, segurança)', 'Formação']);
        const base = { typeIds: ['cesta'], other: '', name: 'Ana', phone: '(61) 99999-0000', email: '', consent: true };
        const vo = (patch, fields) => o.validateOffer({ ...base, ...patch }, types, f.normalizeFields(fields, f.COLAB_FIELDS)).errors;
        eq('offer ok', vo({}), {});
        eq('offer plus phone', vo({ phone: '+351 912 345 678' }), {});
        eq('offer hidden name', vo({ name: '' }, { name: { show: false, required: true } }), {});
        eq('offer optional phone', vo({ phone: '' }, { phone: { show: true, required: false } }), {});
        eq('offer optional phone still checked', Object.keys(vo({ phone: '99' }, { phone: { show: true, required: false } })), ['phone']);
        eq('offer hidden phone not checked', vo({ phone: '99' }, { phone: { show: false, required: true } }), {});
        eq('offer required email', Object.keys(vo({}, { email: { show: true, required: true } })), ['email']);
        eq('offer needs a type or Outro', Object.keys(vo({ typeIds: [] })), ['typeIds']);
        eq('offer Outro alone', vo({ typeIds: [], other: 'Livros' }), {});
        eq('retired note and type switches are gone', Object.keys(f.COLAB_FIELDS), ['name', 'phone', 'email']);
        eq('offer consent always', Object.keys(vo({ consent: false })), ['consent']);
        eq('type label none', o.typeLabel({ typeIds: [] }, types), 'Sem tipo');
        eq('legacy single typeId reads as typeIds', [o.offerTypeIds({ typeId: 'cesta' }), o.offerTypeIds({ typeId: 'outro' }), o.offerTypeIds({ typeIds: ['a', 'b'] })], [['cesta'], [], ['a', 'b']]);

        // contact rules and store
        const msg = { name: 'Ana', email: '', phone: '', message: 'Oi', consent: true };
        const vm = (patch, fields) => c.validateMessage({ ...msg, ...patch }, f.normalizeFields(fields, f.CONTACT_FIELDS)).errors;
        eq('msg ok', vm({}), {});
        eq('msg required', Object.keys(vm({ name: ' ', message: '', consent: false })), ['name', 'message', 'consent']);
        eq('msg bad optional', Object.keys(vm({ email: 'a@', phone: '12' })), ['email', 'phone']);
        eq('msg hidden', vm({ name: '' }, { name: { show: false, required: true } }), {});
        const cp = s.getContactPage();
        eq('contact sample', [cp.address, cp.phone, cp.email, cp.instagram, cp.youtube],
          ['Endereço de exemplo, Gama - DF', '(61) 90000-0000', 'contato@exemplo.org', '@exemplo', '@exemplo']);
        eq('seed messages fictional', s.getMessages().every((x) => !x.email || x.email.includes('exemplo')), true);
        const before = s.getMessages().length;
        const id = s.addMessage({ ...msg, consentVersion: '2026-11' });
        eq('message id', /^MSG-2026-\d{4}$/.test(id), true);
        eq('message stored', [s.getMessages().length, s.getMessages().find((x) => x.id === id)?.status], [before + 1, 'nova']);
        s.updateMessage(id, { status: 'respondida' });
        eq('answered', s.getMessages().find((x) => x.id === id).status, 'respondida');
        s.deleteMessage(id);
        eq('deleted', s.getMessages().length, before);
        eq('id not reused', s.addMessage({ ...msg, consentVersion: '2026-11' }) > id, true);

        // failed save keeps the stored data and says so
        const real = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
        let r;
        try {
          r = [s.addOffer({ ...base, consentVersion: '2026-11' }), s.addMessage({ ...msg, consentVersion: '2026-11' }),
            s.saveColaborarPage(s.getColaborarPage()), s.saveContactPage(s.getContactPage())];
        } finally { Storage.prototype.setItem = real; }
        eq('failed saves', r, [null, null, false, false]);

        // samples
        s.resetToSeed();
        for (const p of s.getProjects().filter((x) => x.signup.questions.length)) {
          const kinds = p.signup.questions.map((x) => x.kind);
          eq(`${p.id} asks address and nis`, [kinds.includes('address'), kinds.includes('nis')], [true, true]);
          eq(`${p.id} optional`, p.signup.questions.filter((x) => x.kind === 'address' || x.kind === 'nis').map((x) => x.required), [false, false]);
        }
        const bale = s.getSignups('bale')[0].answers;
        eq('sample answers', [!!bale['q-bale-cep']?.cep, !!bale['q-bale-nis']], [true, true]);
        const services = JSON.stringify(s.getPage('o-que-realizamos'));
        for (const w of ['panificação', 'Bazar', 'Jiu-Jitsu', 'Musicalização', 'idosos', 'Informática', 'Recepção']) eq(`service ${w}`, services.toLowerCase().includes(w.toLowerCase()), true);
        eq('quem somos title', s.getPage('quem-somos').title, 'Quem somos nós');
        eq('quem ends with contact block', [s.getPage('quem-somos').blocks.at(-2).label, s.getPage('quem-somos').blocks.at(-2).link, s.getPage('quem-somos').blocks.at(-1).type], ['Como posso colaborar', '#/colaborar', 'contato']);

        // saved data from the previous version is upgraded, not broken
        localStorage.removeItem('proame-v5-round');
        localStorage.removeItem('proame-v5-contact');
        localStorage.removeItem('proame-v5-messages');
        localStorage.setItem('proame-v5-colaborar', JSON.stringify({ intro: 'Antiga', pix: '', types: [{ id: 'cesta', label: 'Cesta', description: '', shown: true }] }));
        const old = s.getProjects().map((p) => ({ ...p, signup: { ...p.signup, open: false, questions: p.signup.questions.filter((x) => x.kind !== 'address' && x.kind !== 'nis') } }));
        localStorage.setItem('proame-v5-projects', JSON.stringify(old));
        s.upgradeSavedData();
        const up = s.getColaborarPage();
        eq('old intro kept', up.intro, 'Antiga');
        eq('old types kept, retired Outro dropped', up.types.map((t) => [t.id, t.shown]), [['cesta', true]]);
        eq('old gains switches', flat(up.fields), flat(cd));
        eq('old signup switch kept', s.getProjects().every((p) => p.signup.open === false), true);
        eq('old sample gains questions', s.getProjects().find((p) => p.id === 'bale').signup.questions.length, 7);
        eq('contact seeded', s.getContactPage().email, 'contato@exemplo.org');
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    }) };
  }

  // ---------- menu ----------
  if (section === 'r2-menu') {
    const failures = [];
    const eq = (label, got, want) => {
      if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`${label}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
    };
    const visit = async (h) => { await page.evaluate((x) => { location.hash = '#/x'; setTimeout(() => { location.hash = x; }, 40); }, h); await page.waitForTimeout(300); };
    const state = () => page.evaluate(() => {
      const t = (n) => (n?.textContent ?? '').replace(/\s+/g, ' ').trim();
      const vis = (n) => !!n && n.getClientRects().length > 0;
      const more = document.querySelector('.app-bnav .bnav-more');
      return {
        top: vis(document.querySelector('.pub-top')), bottom: vis(document.querySelector('.app-bnav')),
        topLinks: [...document.querySelectorAll('.pub-nav a')].map(t),
        topRows: new Set([...document.querySelectorAll('.pub-nav a')].map((a) => Math.round(a.getBoundingClientRect().top))).size,
        bottomItems: [...document.querySelectorAll('.app-bnav > *')].map(t),
        current: [...document.querySelectorAll('.app-bnav > [aria-current]')].map(t),
        expanded: more?.getAttribute('aria-expanded'),
        popup: vis(document.querySelector('#mais-menu')) ? [...document.querySelectorAll('#mais-menu a')].map(t) : null,
        focus: document.activeElement === more ? 'mais' : t(document.activeElement),
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        h1: t(document.querySelector('main h1')),
      };
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await visit('#/inicio');
    let st = await state();
    eq('desktop menu', st.topLinks, ['Início', 'Quem somos', 'Serviços', 'Projetos', 'Colaborar', 'Transparência']);
    eq('desktop bars', [st.top, st.bottom, st.topRows], [true, false, 1]);
    eq('home banner', await page.evaluate(() => !!document.querySelector('main .hero-h')), true);
    for (const w of [1280, 1024, 1001, 1000, 960, 900, 861, 860, 840, 839, 800, 768, 600, 599, 390, 360]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(80);
      st = await state();
      eq(`${w}: one menu`, st.top !== st.bottom, true);
      if (st.top) eq(`${w}: menu one row`, st.topRows, 1);
      eq(`${w}: no sideways scroll`, st.overflow, false);
    }

    await page.setViewportSize({ width: 360, height: 740 });
    await visit('#/inicio');
    st = await state();
    eq('bottom items', st.bottomItems, ['Início', 'Projetos', 'Colaborar', 'Transparência', 'Mais']);
    eq('closed', [st.popup, st.expanded, st.current], [null, 'false', ['Início']]);
    eq('targets', await page.evaluate(() => [...document.querySelectorAll('.app-bnav > *')].every((n) => n.getBoundingClientRect().height >= 48 && n.getBoundingClientRect().width >= 48)), true);
    const more = page.locator('.app-bnav .bnav-more');
    await more.click();
    st = await state();
    eq('open', [st.popup, st.expanded], [['Quem somos', 'Serviços'], 'true']);
    eq('popup above bar', await page.evaluate(() => document.querySelector('#mais-menu').getBoundingClientRect().bottom <= document.querySelector('.app-bnav').getBoundingClientRect().top + 1), true);
    await page.keyboard.press('Escape');
    st = await state();
    eq('escape', [st.popup, st.expanded, st.focus], [null, 'false', 'mais']);
    await more.click();
    await page.mouse.click(180, 150);
    st = await state();
    eq('outside tap', [st.popup, st.expanded, st.focus], [null, 'false', 'mais']);
    await more.click();
    await more.click();
    eq('toggle closes', (await state()).popup, null);
    await more.click();
    await page.locator('#mais-menu a', { hasText: 'Serviços' }).click();
    await page.waitForTimeout(300);
    st = await state();
    eq('choice', [st.popup, st.current, st.h1], [null, ['Mais'], 'O que realizamos']);

    for (const [h, h1] of [['#/quem-somos', 'Quem somos nós'], ['#/o-que-realizamos', 'O que realizamos'], ['#/projetos', 'O que temos'],
      ['#/colaborar', 'Como posso colaborar'], ['#/transparencia', 'Transparência'], ['#/contato', 'Quem somos nós']]) {
      await visit(h);
      st = await state();
      eq(`${h} h1`, st.h1, h1);
      if (h === '#/contato') eq('contato under Mais', [st.current, st.bottom], [['Mais'], true]);
    }
    await visit('#/quem-somos');
    eq('collaborate button + contact block', await page.evaluate(() => [[...document.querySelectorAll('main .pg > a.btn')].map((a) => [a.textContent.trim(), a.getAttribute('href')]).at(-1), !!document.querySelector('main #fale-conosco')]), [['Como posso colaborar', '#/colaborar'], true]);
    await page.setViewportSize({ width: 1280, height: 800 });
    return { section, failures };
  }

  // ---------- contato ----------
  if (section === 'r2-contato') {
    await page.setViewportSize({ width: 1280, height: 800 });
    return { section, failures: await inPage(async () => {
      const { wait, txt, $, $$, btn, setVal, go, eqFactory } = window.__r;
      const failures = []; const eq = eqFactory(failures);
      const errs = () => $$('main .err').filter((n) => n.getClientRects().length).map(txt);
      const sw = (field, name) => $$(`.main .field-row[data-f="${field}"] [role=switch]`).find((b) => txt(b) === name);
      try {
        const s = await import('/v5/js/store.js');
        await go('#/contato');
        eq('h1', txt($('main h1')), 'Quem somos nós');
        eq('h2', txt($('main .pg-contato h2')), 'Fale conosco');
        eq('data', $$('main .contact-data li').map((li) => li.dataset.k), ['address', 'phone', 'email', 'instagram', 'youtube']);
        eq('labels', $$('main .contato-form .field label').map(txt), ['Nome', 'E-mail (opcional)', 'Telefone (opcional)', 'Mensagem']);
        eq('phone hint', txt($('#m-phone-help')), 'Número de fora do Brasil? Comece com +');
        eq('consent', [!!$('#m-agree'), txt($('#m-agree')?.closest('label')).includes('versão')], [true, false]);
        // content blockers hide ids like #m-consent: the box itself must be rendered
        eq('consent box rendered', ($('#m-agree')?.getBoundingClientRect().width ?? 0) > 0, true);
        eq('term', $('main a.sf-term')?.getAttribute('href'), '#/termo');
        btn('Enviar')?.click(); await wait(100);
        eq('errors', errs(), ['Escreva seu nome.', 'Escreva sua mensagem.', 'Para enviar, aceite o termo.']);
        eq('focus', document.activeElement?.id, 'm-name');
        setVal('#m-name', 'Rosa Teste');
        setVal('#m-message', 'Quero visitar a sede.');
        $('#m-agree').click();

        // storage full keeps the input
        const real = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
        try { btn('Enviar')?.click(); await wait(100); } finally { Storage.prototype.setItem = real; }
        eq('quota toast', txt($('.snack')).includes('Não foi possível salvar: o navegador ficou sem espaço.'), true);
        eq('quota keeps', [$('#m-name')?.value, $('#m-message')?.value], ['Rosa Teste', 'Quero visitar a sede.']);

        const n = s.getMessages().length;
        btn('Enviar')?.click(); await wait(150);
        eq('success', txt($('main .contato-form h3')), 'Mensagem enviada');
        eq('success focus', document.activeElement === $('main .contato-form h3'), true);
        eq('stored', [s.getMessages().length, s.getMessages().at(-1).name, s.getMessages().at(-1).consentVersion], [n + 1, 'Rosa Teste', '2026-11']);
        btn('Enviar outra mensagem')?.click(); await wait(100);
        eq('reset', [$('#m-name')?.value, $('#m-agree')?.checked], ['', false]);

        // admin list
        await go('#/admin/contato');
        eq('admin h1', txt($('.main h1')), 'Contato');
        eq('nav', !!$('.side .nav-i[href="#/admin/contato"]'), true);
        const news = s.getMessages().filter((x) => x.status === 'nova').length;
        eq('badge', txt($('.side .nav-i[href="#/admin/contato"] .badge')), String(news));
        eq('rows', $$('.main .tbl tbody tr').length, n + 1);
        eq('newest first', txt($('.main .tbl tbody tr')).includes('Rosa Teste'), true);
        const id = s.getMessages().at(-1).id;
        await go(`#/admin/contato/${id}`);
        eq('detail h1', txt($('.main h1')), 'Rosa Teste');
        eq('detail message', txt($('.main')).includes('Quero visitar a sede.'), true);
        btn('Marcar como respondida')?.click(); await wait(150);
        eq('answered', s.getMessages().at(-1).status, 'respondida');
        btn('Apagar mensagem')?.click(); await wait(150);
        eq('confirm', !!$('[role=dialog], dialog[open]'), true);
        eq('not yet', s.getMessages().length, n + 1);
        btn('Apagar', $('dialog[open]') ?? $('[role=dialog]'))?.click(); await wait(250);
        eq('removed', [s.getMessages().length, location.hash.startsWith('#/admin/contato')], [n, true]);

        // no name falls back
        s.addMessage({ name: '', email: '', phone: '', message: 'Sem assinatura', consentVersion: '2026-11' });
        await go('#/admin/contato');
        eq('Sem nome row', txt($('.main .tbl tbody tr')).includes('Sem nome'), true);

        // editor
        await go('#/admin/contato/pagina');
        eq('editor values', [$('#k-address')?.value, $('#k-phone')?.value, $('#k-email')?.value], ['Endereço de exemplo, Gama - DF', '(61) 90000-0000', 'contato@exemplo.org']);
        eq('field rows', $$('.main .field-row').map((r) => r.dataset.f), ['name', 'email', 'phone', 'message']);
        eq('switch defaults', ['name', 'email'].map((x) => [sw(x, 'Mostrar')?.getAttribute('aria-checked'), sw(x, 'Obrigatório')?.getAttribute('aria-checked')]), [['true', 'true'], ['true', 'false']]);
        eq('no warning', $('.main .reply-warn')?.hidden, true);
        sw('phone', 'Mostrar').click(); sw('email', 'Mostrar').click(); await wait(50);
        eq('warning', [$('.main .reply-warn')?.hidden, txt($('.main .reply-warn'))], [false, 'Sem telefone ou e-mail você não consegue responder.']);
        eq('hidden cannot be required', sw('email', 'Obrigatório')?.disabled, true);
        setVal('#k-instagram', ''); setVal('#k-youtube', ''); setVal('#k-intro', 'Fale com a equipe.');
        btn('Salvar')?.click(); await wait(200);
        const cfg = s.getContactPage();
        eq('saved', [cfg.instagram, cfg.intro, cfg.fields.phone.show, cfg.fields.email.show], ['', 'Fale com a equipe.', false, false]);

        await go('#/contato');
        eq('intro shown', txt($('main .colab-intro')), 'Fale com a equipe.');
        eq('empty hidden', $$('main .contact-data li').map((li) => li.dataset.k), ['address', 'phone', 'email']);
        await go('#/contato/mensagem');
        eq('fields hidden', [!!$('#m-phone'), !!$('#m-email'), !!$('#m-agree')], [false, false, true]);

        // escaping
        setVal('#m-name', '<img src=x onerror="window.__xss=1">'); setVal('#m-message', 'x'); $('#m-agree').click();
        btn('Enviar')?.click(); await wait(150);
        await go('#/admin/contato');
        eq('xss', [$$('.main .tbl img').length, window.__xss], [0, undefined]);
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    }) };
  }

  // ---------- colaborar ----------
  if (section === 'r2-colab') {
    await page.setViewportSize({ width: 390, height: 800 });
    const failures = await inPage(async () => {
      const { wait, txt, $, $$, btn, setVal, go, eqFactory } = window.__r;
      const failures = []; const eq = eqFactory(failures);
      const boxes = () => $$('main .msel input[type=checkbox]');
      const box = (id) => $(`main .msel input[data-tid="${id}"]`);
      const sw = (field, name) => $$(`.main .field-row[data-f="${field}"] [role=switch]`).find((b) => txt(b) === name);
      try {
        const s = await import('/v5/js/store.js');
        await go('#/colaborar/oferta/x');
        eq('choices', boxes().length, 6);
        eq('no Outro type any more', !!box('outro'), false);
        eq('other always shown', [!!$('#c-other'), txt($('label[for="c-other"]'))], [true, 'Outro / observações (opcional)']);
        eq('touch height (dropdown button)', $('#c-types-btn').getBoundingClientRect().height >= 44, true);
        box('cesta').click(); box('formacao').click(); await wait(50);
        setVal('#c-other', 'Posso emprestar um carro');
        setVal('#c-name', 'Paulo Teste'); setVal('#c-phone', '+351 912 345 678'); $('#c-consent').click();
        btn('Enviar oferta')?.click(); await wait(150);
        eq('thanks', txt($('main h1')), 'Obrigado, Paulo!');
        const o = s.getOffers().at(-1);
        eq('stored', [o.typeIds, o.other, o.phone], [['cesta', 'formacao'], 'Posso emprestar um carro', '+351 912 345 678']);

        await go('#/admin/ofertas');
        eq('list shows text', txt($('.main .tbl tbody tr')).includes('Posso emprestar um carro'), true);
        await go(`#/admin/ofertas/${o.id}`);
        eq('detail shows text', txt($('.main')).includes('Posso emprestar um carro'), true);
        eq('plus tel link', $$('.main a[href^="tel:"]').map((a) => a.getAttribute('href')), ['tel:+351912345678']);

        // editor
        await go('#/admin/ofertas/pagina/tipos');
        eq('no Outro card', !!$('#t-outro-label') || $$('.main .type-card').some((c) => c.dataset.tid === 'outro'), false);
        btn('Adicionar tipo')?.click(); await wait(100);
        eq('new type goes last', $$('.main .type-card').at(-1)?.dataset.tid, 'tipo-1');
        setVal('#t-tipo-1-label', 'Transporte');
        btn('Salvar')?.click(); await wait(200);
        await go('#/admin/ofertas/pagina/campos');
        eq('field rows', $$('.main .field-row').map((r) => r.dataset.f), ['name', 'phone', 'email']);
        sw('name', 'Mostrar').click(); sw('phone', 'Mostrar').click(); await wait(50);
        eq('no warning yet', $('.main .reply-warn')?.hidden, true);
        sw('email', 'Mostrar').click(); await wait(50);
        eq('warning', [$('.main .reply-warn')?.hidden, txt($('.main .reply-warn'))], [false, 'Sem telefone ou e-mail você não consegue responder.']);
        btn('Salvar')?.click(); await wait(200);
        const cfg = s.getColaborarPage();
        eq('saved switches', [cfg.fields.name.show, cfg.fields.phone.show, cfg.fields.email.show], [false, false, false]);
        eq('saved types', cfg.types.slice(-1).map((t) => t.id), ['tipo-1']);

        // public with hidden fields: only the type/Outro rule is left
        await go('#/colaborar/oferta/x');
        eq('hidden fields', [!!$('#c-name'), !!$('#c-phone'), !!$('#c-email'), !!$('#c-note')], [false, false, false, false]);
        const n = s.getOffers().length;
        $('#c-consent').click(); btn('Enviar oferta')?.click(); await wait(150);
        eq('blocked without type or Outro', [s.getOffers().length, !!$('main [role=alert]')], [n, true]);
        setVal('#c-other', 'Ajudo no que precisar'); btn('Enviar oferta')?.click(); await wait(150);
        eq('sends without type or name', [s.getOffers().length, txt($('main h1'))], [n + 1, 'Obrigado!']);
        await go('#/admin/ofertas');
        eq('Sem nome', txt($('.main .tbl tbody tr')).includes('Sem nome'), true);
        eq('Sem tipo', txt($('.main .tbl tbody tr')).includes('Sem tipo'), true);
        await go(`#/admin/ofertas/${s.getOffers().at(-1).id}`);
        eq('detail Sem nome', txt($('.main h1')), 'Sem nome');
        s.resetToSeed();

        // signup phone hint and optional sample questions
        await go('#/projetos/futsal/inscricao');
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });
    await page.setViewportSize({ width: 1280, height: 800 });
    return { section, failures };
  }

  // ---------- masks (real keys) ----------
  if (section === 'r2-masks') {
    const failures = [];
    const eq = (label, got, want) => {
      if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`${label}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
    };
    await page.setViewportSize({ width: 1280, height: 800 });
    const visit = async (h) => { await page.evaluate((x) => { location.hash = '#/x'; setTimeout(() => { location.hash = x; }, 40); }, h); await page.waitForTimeout(300); };
    await visit('#/colaborar/oferta/x');
    const tel = page.locator('#c-phone');
    const val = () => tel.evaluate((i) => [i.value, i.selectionStart]);
    const caret = (n) => tel.evaluate((i, p) => { i.focus(); i.setSelectionRange(p, p); }, n);
    const clear = async () => { await tel.fill(''); };
    try {
      await tel.click({ timeout: 3000 });
      await page.keyboard.type('6133334444');
      eq('typed 10', (await val())[0], '(61) 3333-4444');
      await caret(5);
      await page.keyboard.type('9');
      eq('insert in middle', await val(), ['(61) 93333-4444', 6]);
      await page.keyboard.type('7');
      eq('full: extra digit ignored', await val(), ['(61) 93333-4444', 6]);
      await caret(5);
      await page.keyboard.press('Backspace');
      eq('backspace over literal', await val(), ['(69) 3333-4444', 2]);
      await caret(3);
      await page.keyboard.press('Delete');
      eq('delete over literal', await val(), ['(69) 3334-444', 3]);
      await caret(6);
      await page.keyboard.press('Backspace');
      eq('backspace digit', (await val())[0], '(69) 3344-44');
      await clear();
      await page.keyboard.insertText('5561999990000');
      eq('paste with country code', (await val())[0], '(61) 99999-0000');
      await clear();
      await page.keyboard.insertText('+351 912-345-678');
      eq('paste plus', (await val())[0], '+351 912345678');
      await caret(4);
      await page.keyboard.type('0');
      eq('plus insert in middle', await val(), ['+3510 912345678', 5]);
      await clear();
      await page.keyboard.type('61999');
      await caret(0);
      await page.keyboard.type('+');
      eq('turn into plus', (await val())[0].startsWith('+'), true);
      eq('turn into plus keeps digits', (await val())[0].replace(/\D/g, ''), '61999');
      await clear(); // an untouched offer form leaves without the "Sair sem enviar?" dialog

      await visit('#/projetos/futsal/inscricao');
      const next = async () => { await page.locator('main button:visible', { hasText: /^(Começar|Continuar|Próxima|Pular)$/ }).first().click(); await page.waitForTimeout(250); };
      const input = (id) => page.locator(`#sf-${id}`);
      const reach = async (sel) => { for (let i = 0; i < 4 && !(await page.locator(sel).count()); i++) await next(); };
      await reach('#sf-q-fut-nome');
      await input('q-fut-nome').fill('Pedro Teste'); await next();
      await input('q-fut-nasc').fill('2012-03-10'); await next();
      eq('signup phone hint', (await page.locator('#sf-q-fut-tel-f').textContent({ timeout: 3000 })).trim(), 'Número de fora do Brasil? Comece com +');
      await input('q-fut-tel').click(); await page.keyboard.type('61999990000');
      eq('signup phone mask', await input('q-fut-tel').inputValue(), '(61) 99999-0000');
      await next();
      const cep = page.locator('#sf-q-fut-cep-cep');
      await cep.click({ timeout: 3000 }); await page.keyboard.type('72400000');
      eq('cep mask', await cep.inputValue(), '72400-000');
      await page.locator('#sf-q-fut-cep-street').fill('Quadra 1');
      await next();
      await page.locator('#sf-q-fut-nis').click({ timeout: 3000 }); await page.keyboard.type('12345678901');
      eq('nis mask', await page.locator('#sf-q-fut-nis').inputValue(), '123.45678.90-1');

      // CPF mask on an admin-chosen question
      await page.evaluate(async () => {
        const s = await import('/v5/js/store.js');
        const p = s.getProjects().find((x) => x.id === 'futsal');
        p.signup.questions = [{ id: 'q-cpf', kind: 'cpf', label: 'CPF', help: '', required: true }];
        s.saveProject(p);
      });
      await visit('#/projetos/futsal/inscricao');
      await reach('#sf-q-cpf');
      await page.locator('#sf-q-cpf').click({ timeout: 3000 }); await page.keyboard.type('11144477735');
      eq('cpf mask', await page.locator('#sf-q-cpf').inputValue(), '111.444.777-35');
    } catch (e) { failures.push(`exception: ${e.message.split('\n')[0]}`); }
    await page.evaluate(async () => (await import('/v5/js/store.js')).resetToSeed());
    return { section, failures };
  }

  // ---------- documents and categories (step 2, §5) ----------
  if (section === 'r2-docs') {
    await page.setViewportSize({ width: 1280, height: 800 });
    return { section, failures: await inPage(async () => {
      const { wait, txt, $, $$, btn, setVal, go, eqFactory } = window.__r;
      const failures = []; const eq = eqFactory(failures);
      const DUP = 'Já existe uma categoria com esse nome';
      const dlg = () => $('[role="dialog"]');
      const errs = () => $$('[role="dialog"] .err').filter((n) => n.getClientRects().length).map(txt);
      const act = async (label) => { btn(label, dlg() ?? document)?.click(); await wait(150); };
      const click = async (node) => { node?.click(); await wait(150); };
      const choose = (value) => { const s = $('[role="dialog"] select'); s.value = value; s.dispatchEvent(new Event('change', { bubbles: true })); };
      const options = () => $$('[role="dialog"] select option').map(txt);
      const attach = async (name) => {
        const dt = new DataTransfer();
        dt.items.add(new File([`%PDF-1.4 ${name}`], name, { type: 'application/pdf' }));
        const fi = $('[role="dialog"] input[type=file]'); fi.files = dt.files;
        fi.dispatchEvent(new Event('change', { bubbles: true })); await wait(200);
      };
      const catRow = (name) => $$('main .cat-list li').find((li) => txt(li.querySelector('strong')) === name);
      const chips = () => $$('main .filters button').map(txt);
      const pressed = () => $$('main .filters button[aria-pressed="true"]').map(txt);
      const chip = (name) => click($$('main .filters button').find((b) => txt(b) === name));
      const docs = () => $$('main .doc').filter((d) => d.getClientRects().length).map((d) => txt(d.querySelector('strong')));
      const full = async (fn) => {
        const real = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
        try { await fn(); } finally { Storage.prototype.setItem = real; }
      };
      try {
        const s = await import('/v5/js/store.js');
        const c = await import('/v5/js/categories.js');
        s.resetToSeed();

        // rules
        const four = ['Editais', 'Termos de parceria', 'Institucional', 'Prestação de contas'];
        eq('seed names', s.getCategories().map((x) => x.name), four);
        eq('every doc has a category', s.getEditais().every((d) => s.getCategories().some((x) => x.id === d.categoryId)), true);
        eq('each category has a published sample', s.getCategories().map((x) => s.getEditais().some((d) => d.categoryId === x.id && d.status === 'published')), [true, true, true, true]);
        eq('dup ignores case and accents', c.categoryNameError('  prestacao DE contas ', s.getCategories()), DUP);
        eq('own name may change case', c.categoryNameError('EDITAIS', s.getCategories(), 'editais'), null);
        eq('empty name', c.categoryNameError('   ', s.getCategories()), 'Escreva o nome da categoria.');

        // documents saved by the previous version
        const old = s.getEditais().map(({ categoryId, ...d }) => d);
        localStorage.setItem('proame-v5-editais', JSON.stringify(old));
        localStorage.removeItem('proame-v5-categories');
        eq('old docs get Editais', [...new Set(s.getEditais().map((d) => d.categoryId))], ['editais']);
        eq('old data seeds categories', s.getCategories().map((x) => x.name), four);
        s.resetToSeed();

        // admin form
        await go('#/admin/entrar');
        if ($('#l-mail')) { setVal('#l-mail', 'maria@proame.org'); setVal('#l-pw', 'x'); $('#l-mail').closest('form').requestSubmit(); await wait(300); }
        await go('#/admin/editais');
        eq('h1', txt($('main h1')), 'Documentos');
        eq('menu', $$('a[href="#/admin/editais"]').some((a) => txt(a) === 'Documentos'), true);
        eq('columns', $$('main .tbl th').map(txt), ['Título', 'Categoria', 'Situação', 'Publicado em', 'Arquivo', 'Ações']);
        await click(btn('Novo documento'));
        eq('dialog title', txt($('[role="dialog"] h2')), 'Novo documento');
        eq('options', options(), ['Escolha uma categoria', ...four, 'Nova categoria']);
        eq('no new-name field yet', $$('[role="dialog"] input[type="text"]').length, 1);
        setVal('[role="dialog"] input[type="text"]', 'Ata de reunião (exemplo)');
        await attach('ata.pdf');
        await act('Salvar como rascunho');
        eq('category required', errs(), ['Escolha a categoria.']);
        choose('__new'); await wait(50);
        await act('Salvar como rascunho');
        eq('new name required', errs(), ['Escreva o nome da categoria.']);
        setVal('#ed-newcat', 'EDITAÍS');
        await act('Salvar como rascunho');
        eq('duplicate refused', errs(), [DUP]);
        setVal('#ed-newcat', 'Atas');
        await full(() => act('Salvar como rascunho'));
        eq('quota toast', txt($('.snack')).includes('Não foi possível salvar: o navegador ficou sem espaço.'), true);
        eq('quota keeps input', $$('[role="dialog"] input[type="text"]').map((i) => i.value), ['Ata de reunião (exemplo)', 'Atas']);
        eq('quota keeps file', txt($('[role="dialog"] .file-chosen .txt')).startsWith('ata.pdf'), true);
        eq('quota saves nothing', [s.getCategories().length, s.getEditais().length], [4, 7]);
        await act('Salvar como rascunho');
        eq('closed', !!dlg(), false);
        const made = s.getCategories().find((x) => x.name === 'Atas');
        eq('doc in new category', s.getEditais().find((d) => d.title === 'Ata de reunião (exemplo)')?.categoryId, made?.id);
        eq('category cell', txt($('main .tbl tbody tr td[data-k="Categoria"]')), 'Atas');
        eq('focus stays on page', document.activeElement !== document.body, true);

        // cancel creates nothing
        await click(btn('Novo documento'));
        choose('__new'); await wait(50); setVal('#ed-newcat', 'Descartada');
        await act('Cancelar');
        eq('cancel creates nothing', s.getCategories().length, 5);

        // rename and delete
        eq('used cannot be deleted', $('[aria-label="Excluir categoria Atas"]')?.disabled, true);
        eq('used count', txt(catRow('Atas')).includes('1 documento'), true);
        await click($('[aria-label="Renomear categoria Atas"]'));
        setVal('[role="dialog"] input', 'institucional'); await act('Salvar');
        eq('rename duplicate', errs(), [DUP]);
        setVal('[role="dialog"] input', 'Atas e registros');
        await full(() => act('Salvar'));
        eq('rename quota keeps', $('[role="dialog"] input')?.value, 'Atas e registros');
        await act('Salvar');
        eq('renamed', [!!catRow('Atas e registros'), txt($('main .tbl tbody tr td[data-k="Categoria"]'))], [true, 'Atas e registros']);
        await click($('[aria-label="Excluir Ata de reunião (exemplo)"]')); await act('Excluir documento');
        eq('unused row', txt(catRow('Atas e registros')).includes('Nenhum documento'), true);
        await click($('[aria-label="Excluir categoria Atas e registros"]')); await act('Excluir categoria');
        eq('deleted', s.getCategories().map((x) => x.name), four);
        eq('store refuses used', s.deleteCategory('editais'), false);

        // public filter chips
        await go('#/transparencia');
        eq('chips', chips(), ['Todas', ...four]);
        eq('chip default', pressed(), ['Todas']);
        eq('chip height', $$('main .filters button').every((b) => b.getBoundingClientRect().height >= 48), true);
        eq('all open year', docs().length, 2);
        await chip('Institucional');
        eq('filtered', [docs(), txt($('main .year h2')), pressed()], [['Relatório de atividades 2024'], '2025', ['Institucional']]);
        await chip('Editais');
        eq('year grouping stays', [txt($('main .year')), $$('main .acc').map(txt)], ['2026 1 documento', ['2025 (2 documentos)']]);
        await chip('Institucional');
        s.saveEditais(s.getEditais().map((d) => (d.categoryId === 'institucional' ? { ...d, status: 'draft', publishedOn: null } : d)));
        await wait(100);
        eq('draft-only category hidden', chips(), ['Todas', 'Editais', 'Termos de parceria', 'Prestação de contas']);
        eq('filter falls back', pressed(), ['Todas']);
        s.saveEditais([]); await wait(100);
        eq('empty', [chips(), txt($('main .empty .t-h3'))], [[], 'Nenhum documento publicado ainda']);
        s.resetToSeed();

        // wording elsewhere
        await go('#/admin/hoje');
        eq('hoje row', txt($('main')).includes('1 documento em rascunho'), true);
        await go('#/admin/configuracoes');
        eq('settings label', txt($('main label')), 'Tamanho máximo do PDF do documento (MB)');
      } catch (e) { failures.push(`exception: ${e.message.split('\n')[0]}`); }
      (await import('/v5/js/store.js')).resetToSeed();
      return failures;
    }) };
  }

  // ---------- §6.1 projects without a signup form ----------
  if (section === 'r2-noform') {
    return { section, failures: await inPage(async () => {
      const { wait, txt, $, $$, btn, setVal, go, eqFactory } = window.__r;
      const failures = []; const eq = eqFactory(failures);
      const click = async (n) => { if (!n) { failures.push('missing control'); return; } n.click(); await wait(250); };
      try {
        const s = await import('/v5/js/store.js');
        const p = await import('/v5/js/projects.js');
        s.resetToSeed();

        const base = { status: 'published', endDate: '', signup: { open: false, noForm: true, howToJoin: 'x', questions: [] } };
        const state = (patch) => p.projectState({ ...base, ...patch }, '2026-12-05', 0);
        eq('state continuous', state({}), 'continuous');
        eq('state future end', state({ endDate: '2026-12-20' }), 'noform');
        eq('state ends today', state({ endDate: '2026-12-05' }), 'noform');
        eq('state ended', state({ endDate: '2026-12-04' }), 'past');
        eq('state draft', state({ status: 'draft' }), 'draft');
        eq('state switch off keeps closed', p.projectState({ ...base, signup: { open: false } }, '2026-12-05', 0), 'closed');
        eq('public chips', [p.publicChip('continuous').label, p.publicChip('noform').label], ['Atividade contínua', 'Sem inscrição no site']);
        eq('admin chips', [p.adminChip('continuous').label, p.adminChip('noform').label], ['Atividade contínua', 'Sem inscrição no site']);
        const full = { title: 'a', type: 'b', photos: [{ src: 'x', alt: 'y' }] };
        eq('how to join required', p.validateForPublish({ ...full, signup: { open: false, noForm: true, howToJoin: '  ' } })
          .map((e) => [e.tab, e.field]), [['inscricao', 'howToJoin']]);
        eq('how to join given', p.validateForPublish({ ...full, signup: { open: false, noForm: true, howToJoin: 'Venha.' } }), []);

        const jj = s.getProjects().find((x) => x.id === 'jiu-jitsu');
        eq('sample', [jj?.title, jj?.signup.noForm, jj?.endDate, jj?.status], ['Jiu-Jitsu', true, '', 'published']);
        eq('sample state', jj && p.projectState(jj, s.today(), 0), 'continuous');

        // public
        await go('#/projetos');
        const card = () => $$('li[data-type] > .item-card').find((c) => txt(c.querySelector('.item-card-t')) === 'Jiu-Jitsu');
        eq('card chip', txt(card()?.querySelector('.chip')), 'Atividade contínua');
        await go('#/projetos/jiu-jitsu');
        eq('page chip', txt($('main .chip')), 'Atividade contínua');
        eq('how heading', $$('main h2').map(txt).includes('Como participar'), true);
        eq('how text', txt($('main')).includes(jj.signup.howToJoin), true);
        eq('no signup button', !!btn('Quero me inscrever', $('main')), false);
        eq('no closed note', !!$('main .proj-closed'), false);
        await go('#/projetos/jiu-jitsu/inscricao');
        eq('no form by address', !!$('main .q'), false);
        s.saveProject({ ...jj, endDate: '2026-12-30' }); await go('#/projetos/jiu-jitsu');
        eq('future end chip', txt($('main .chip')), 'Sem inscrição no site');
        s.saveProject({ ...jj, endDate: '2026-11-01' }); await go('#/projetos');
        eq('ended goes to past', [!!card(), txt($('#ja-realizados')).includes('Jiu-Jitsu')], [false, true]);
        s.resetToSeed();

        // admin
        await go('#/admin/entrar');
        if ($('#l-mail')) { setVal('#l-mail', 'maria@proame.org'); setVal('#l-pw', 'x'); $('#l-mail').closest('form').requestSubmit(); await wait(300); }
        await go('#/admin/projetos');
        eq('list state', txt($$('main tr').find((r) => txt(r).includes('Jiu-Jitsu'))).includes('Atividade contínua'), true);

        await go('#/admin/projetos/bale/inscricao');
        const before = s.getProjects().find((x) => x.id === 'bale').signup.questions.length;
        const choice = () => $$('main input[name="signup-mode"]');
        eq('choices', choice().map((r) => txt(r.closest('label'))), ['Abertas pelo site', 'Encerradas', 'Sem formulário']);
        eq('open selected', $('#f-signup-open')?.checked, true);
        eq('choice height', choice().every((r) => r.closest('label').getBoundingClientRect().height >= 48), true);
        await click($('#f-signup-none'));
        eq('focus stays', document.activeElement?.id, 'f-signup-none');
        eq('how field', !!$('#f-howToJoin'), true);
        eq('questions hidden', [!!$('main .fb-consent'), !!$('#f-vacancies'), !!$('main .ed-preview')], [false, false, false]);
        await click($('#f-signup-closed'));
        eq('closed hides all', [!!$('#f-howToJoin'), !!$('#f-vacancies')], [false, false]);
        await click($('#f-signup-open'));
        eq('questions back', !!$('#f-vacancies'), true);
        await click($('#f-signup-none'));
        await click(btn('Salvar e atualizar o site', $('main')));
        eq('published needs text', s.getProjects().find((x) => x.id === 'bale').signup.noForm || false, false);
        eq('note', txt($('main .ed-notes')).includes('Escreva como participar.'), true);
        setVal('#f-howToJoin', 'Fale com a equipe na sede.');
        await click(btn('Salvar e atualizar o site', $('main')));
        const saved = s.getProjects().find((x) => x.id === 'bale').signup;
        eq('saved', [saved.open, saved.noForm, saved.howToJoin, saved.questions.length], [false, true, 'Fale com a equipe na sede.', before]);
        await go('#/admin/projetos/bale/perguntas');
        eq('perguntas kept, preview hidden', [$$('main .qcard').length, $('main .ed-preview').hidden, txt($('main .note')).includes('As inscrições não estão abertas pelo site.')], [before, true, true]);
        await go('#/admin/projetos/bale/inscricao');
        eq('reload keeps choice', [$('#f-signup-none')?.checked, $('#f-howToJoin')?.value], [true, 'Fale com a equipe na sede.']);
        await click($('#f-signup-open'));
        await click(btn('Salvar e atualizar o site', $('main')));
        eq('back to form', [s.getProjects().find((x) => x.id === 'bale').signup.noForm, s.getProjects().find((x) => x.id === 'bale').signup.open], [false, true]);
      } catch (e) { failures.push(`exception: ${e.message.split('\n')[0]}`); }
      (await import('/v5/js/store.js')).resetToSeed();
      return failures;
    }) };
  }

  // ---------- §6.2 Momentos ----------
  if (section === 'r2-momentos') {
    return { section, failures: await inPage(async () => {
      const { wait, txt, $, $$, btn, setVal, go, eqFactory } = window.__r;
      const failures = []; const eq = eqFactory(failures);
      const click = async (n) => { if (!n) { failures.push('missing control'); return; } n.click(); await wait(250); };
      try {
        const s = await import('/v5/js/store.js');
        const m = await import('/v5/js/moments.js');
        const r = await import('/v5/js/page-rules.js');
        s.resetToSeed();

        // rules
        eq('today is upcoming', [m.momentWhen('2026-12-05', '2026-12-05'), m.momentWhen('2026-12-04', '2026-12-05')], ['upcoming', 'past']);
        eq('labels', [m.whenLabel('upcoming'), m.whenLabel('past')], ['Vai acontecer', 'Já aconteceu']);
        for (const u of ['https://www.youtube.com/watch?v=exemplo', 'https://youtube.com/shorts/abc', 'https://m.youtube.com/watch?v=a', 'https://youtu.be/abc']) eq(`yt ok ${u}`, m.isYouTubeUrl(u), true);
        for (const u of ['http://www.youtube.com/watch?v=a', 'https://vimeo.com/1', 'https://youtube.com.example.org/a', 'https://example.org/?u=youtube.com', 'https://youtube.com@example.org/a', 'javascript:alert(1)', 'youtu.be/abc', '']) eq(`yt bad ${u}`, m.isYouTubeUrl(u), false);
        const fields = (x) => m.validateMoment(x).map((e) => e.field);
        eq('required', fields({ date: '', title: ' ', photos: [] }), ['projectId', 'date', 'title']);
        eq('impossible date', fields({ date: '2026-02-31', title: 'a', photos: [], projectId: 'x' }), ['date']);
        eq('optional empty', fields({ date: '2026-01-01', title: 'a', text: '', photos: [], video: '', projectId: 'x' }), []);
        eq('video checked', fields({ date: '2026-01-01', title: 'a', photos: [], video: 'http://youtu.be/a', projectId: 'x' }), ['video']);
        eq('alt required to publish', fields({ date: '2026-01-01', title: 'a', published: true, photos: [{ src: 'x', alt: '' }], projectId: 'x' }), ['photo-0']);
        eq('alt not required in draft', fields({ date: '2026-01-01', title: 'a', published: false, photos: [{ src: 'x', alt: '' }], projectId: 'x' }), []);
        const mk = (id, date, published = true) => ({ id, date, published });
        const list = [mk('p1', '2026-01-01'), mk('u2', '2027-02-01'), mk('p2', '2026-11-01'), mk('u1', '2026-12-05'), mk('d', '2026-12-30', false)];
        eq('page order', m.sortMoments(list.filter((x) => x.published), '2026-12-05').map((x) => x.id), ['u1', 'u2', 'p2', 'p1']);
        const projs = [{ id: 'a', status: 'published' }, { id: 'b', status: 'draft' }];
        eq('public needs a published project', m.publicMoments([{ id: 'x', published: true, projectId: 'a' }, { id: 'y', published: true, projectId: 'b' }, { id: 'z', published: true, projectId: '' }, { id: 'w', published: false, projectId: 'a' }], projs).map((x) => x.id), ['x']);

        const seed = s.getMoments();
        eq('samples', [seed.filter((x) => x.published && x.date < s.today()).length >= 2, seed.filter((x) => x.published && x.date >= s.today()).length >= 1], [true, true]);
        eq('sample photos', seed.flatMap((x) => x.photos).every((ph) => ph.src.startsWith('assets/samples/') && ph.alt), true);
        eq('block type', r.BLOCK_TYPES.map((b) => b.label).includes('Momentos'), true);
        eq('home sample', s.getPage('inicio').blocks.filter((b) => b.type === 'momentos').length, 1);

        // public
        await go('#/projetos');
        const pub = m.sortMoments(m.publicMoments(seed, s.getProjects()), s.today()).map((x) => x.title);
        eq('no tabs', $$('main .subtabs').length, 0);
        eq('preview is first three', $$('main .list-moments .item-card-t').map(txt), pub.slice(0, 3));
        const order = $$('main ul.item-cards, main .list-moments, main #ja-realizados').filter((n) => !n.parentElement.closest('.list-moments, #ja-realizados')).map((n) => n.id || n.className);
        eq('section order', order, ['item-cards', 'list-moments', 'ja-realizados']);
        const jumps = $$('main .jump');
        eq('links', jumps.map((a) => [a.firstChild.textContent, a.getAttribute('href')]), [['Ver momentos', '#/projetos'], ['Ver todos os momentos', '#/momentos']]);
        eq('link height', jumps.every((a) => a.getBoundingClientRect().height >= 48), true);
        window.scrollTo(0, 0); jumps[0].click(); await wait(2000);
        const head = $('#momentos-h');
        eq('jump focuses heading', [location.hash, document.activeElement === head], ['#/projetos', true]);
        const top = head.getBoundingClientRect().top;
        eq('heading clear of top bar', [top >= ($('header')?.getBoundingClientRect().bottom ?? 0), top < innerHeight], [true, true]);
        await go('#/momentos');
        eq('back link', [txt($('main .back-link')), $('main .back-link')?.getAttribute('href'), txt($('main h1'))], ['O que temos', '#/projetos', 'Momentos']);
        eq('menu keeps Projetos', $$('header a[aria-current="page"], nav a[aria-current="page"]').filter((a) => !a.closest('main')).map((a) => a.getAttribute('href')).every((h) => h === '#/projetos'), true);
        eq('menu has current', $$('a[aria-current="page"]').some((a) => !a.closest('main') && a.getAttribute('href') === '#/projetos'), true);
        const cards = () => $$('main .item-card');
        const titles = () => cards().map((c) => txt(c.querySelector('.item-card-t')));
        const expected = m.sortMoments(m.publicMoments(seed, s.getProjects()), s.today()).map((x) => x.title);
        eq('order', titles(), expected);
        eq('when labels', [txt(cards()[0]?.querySelector('.chip')), txt(cards().at(-1)?.querySelector('.chip'))], ['Vai acontecer', 'Já aconteceu']);
        eq('no embed', $$('iframe, embed, object, video').length, 0);
        eq('no outside request', performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /youtu|ytimg|googlevideo/.test(n)), []);
        const withProject = seed.find((x) => x.published && x.projectId);
        const mlink = $(`main .item-card a[href="#/projetos/${withProject.projectId}?momento=${withProject.id}"]`);
        eq('project link', [txt(mlink), mlink?.closest('.item-card')?.querySelectorAll('a').length], [withProject.title, 1]);
        mlink.click(); await wait(1500);
        eq('link shows the moment', [location.hash.startsWith(`#/projetos/${withProject.projectId}`), document.activeElement?.id], [true, `momento-${withProject.id}`]);
        const withVideo = seed.find((x) => x.published && x.video);
        await go(`#/projetos/${withVideo.projectId}`);
        const yt = $('main .moment a[href^="https://www.youtube.com/"]');
        eq('video link', [yt?.target, yt?.rel], ['_blank', 'noopener noreferrer']);
        eq('no embed on project page', $$('iframe, embed, object, video').length, 0);
        const fullTitles = () => $$('main .proj-moments .moment-t').map(txt);
        await go(`#/projetos/${withProject.projectId}`);
        eq('project page moments', fullTitles(), m.sortMoments(seed.filter((x) => x.published && x.projectId === withProject.projectId), s.today()).map((x) => x.title));
        await go('#/projetos/informatica');
        eq('project without moments', [$$('main .proj-moments .moment').length, $$('main h2').map(txt).includes('Momentos')], [seed.filter((x) => x.projectId === 'informatica').length, seed.some((x) => x.projectId === 'informatica')]);
        s.saveMoment({ ...withProject, published: false }); await go('#/momentos');
        eq('draft hidden', titles().includes(withProject.title), false);
        s.resetToSeed();
        s.saveProject({ ...s.getProjects().find((p) => p.id === withProject.projectId), status: 'draft' }); await go('#/momentos');
        eq('hidden while project unpublished', titles().includes(withProject.title), false);
        s.resetToSeed();
        s.getMoments().forEach((x) => s.saveMoment({ ...x, published: false })); await go('#/momentos');
        eq('empty', [cards().length, txt($('main .empty .t-h3'))], [0, 'Nenhum momento publicado ainda']);
        await go('#/projetos');
        eq('preview hidden when none', $$('main .jump, main .list-moments').length, 0);
        await go('#/');
        eq('block hidden when none', [cards().filter((c) => c.closest('.pg-moments')).length, $$('main h2').map(txt).some((t) => t === 'Momentos' || t === 'Novidades')], [0, false]);
        s.resetToSeed();
        s.saveMoment({ id: 'x-old', date: '2020-01-01', title: 'Momento antigo', text: '', photos: [], projectId: 'futsal', video: '', published: true });
        await go('#/');
        const homeTitles = () => $$('main .pg-moments .item-card-t').map(txt);
        eq('home latest 3', homeTitles(), m.sortMoments(m.publicMoments(s.getMoments(), s.getProjects()), s.today()).slice(0, 3).map((x) => x.title));
        eq('home count', homeTitles().length, 3);
        eq('home heading', txt($('main .pg-moments h2, main .pg-moments h3')), 'Novidades');
        eq('home link', !!$('main a[href="#/momentos"]'), true);
        s.resetToSeed();

        // deleting a project keeps its moments
        const n = s.getMoments().length;
        s.deleteProject(withProject.projectId);
        eq('moments kept', [s.getMoments().length, s.getMoments().find((x) => x.id === withProject.id)?.projectId], [n, '']);
        s.resetToSeed();

        // admin
        await go('#/admin/entrar');
        if ($('#l-mail')) { setVal('#l-mail', 'maria@proame.org'); setVal('#l-pw', 'x'); $('#l-mail').closest('form').requestSubmit(); await wait(300); }
        await go('#/admin/momentos');
        eq('nav', $$('a[href="#/admin/momentos"]').some((a) => txt(a) === 'Momentos' && a.getAttribute('aria-current') === 'page'), true);
        eq('heading', txt($('main h1')), 'Momentos');
        eq('rows', $$('main tbody tr').length, seed.length);
        await click(btn('Novo momento', $('main')));
        await wait(200);
        eq('new heading', [location.hash, txt($('main h1'))], ['#/admin/momentos/novo', 'Novo momento']);
        eq('fields', ['f-m-date', 'f-m-title', 'f-m-text', 'f-m-project', 'f-m-video', 'f-m-photos', 'f-m-published'].filter((id) => !document.getElementById(id)), []);
        const save = () => click(btn('Salvar', $('main')));
        await save();
        eq('required errors', [$('#f-m-project').getAttribute('aria-invalid'), $('#f-m-date').getAttribute('aria-invalid'), $('#f-m-title').getAttribute('aria-invalid'), s.getMoments().length], ['true', 'true', 'true', seed.length]);
        eq('project required', [$('#f-m-project').required || $('#f-m-project').getAttribute('aria-required') === 'true', !!$('#f-m-project').closest('.field')?.querySelector('.opt-tag')], [true, false]);
        setVal('#f-m-project', 'futsal'); setVal('#f-m-date', '2026-12-20'); setVal('#f-m-title', 'Bazar de fim de ano (exemplo)');
        setVal('#f-m-video', 'http://youtu.be/abc'); await save();
        eq('video error', [$('#f-m-video').getAttribute('aria-invalid'), s.getMoments().length], ['true', seed.length]);
        setVal('#f-m-video', 'https://youtu.be/exemplo');
        const dt = new DataTransfer();
        for (let i = 0; i < 7; i += 1) dt.items.add(new File([new Uint8Array([137, 80, 78, 71])], `f${i}.png`, { type: 'image/png' }));
        $('#f-m-photos').files = dt.files; $('#f-m-photos').dispatchEvent(new Event('change', { bubbles: true })); await wait(500);
        eq('six photos', [$$('main .photo-card').length, txt($('#f-m-photos-err'))], [6, 'Até 6 fotos por momento.']);
        await click($('#f-m-published'));
        eq('switch', $('#f-m-published').getAttribute('aria-checked'), 'true');
        await save();
        eq('alt blocks publish', [$('#f-m-photo-0')?.getAttribute('aria-invalid'), s.getMoments().length], ['true', seed.length]);
        for (let i = 0; i < 6; i += 1) setVal(`#f-m-photo-${i}`, `Foto de exemplo ${i + 1}`);
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
        await save();
        Storage.prototype.setItem = original;
        eq('full storage message', txt(document.body).includes('Não foi possível salvar: o navegador ficou sem espaço.'), true);
        eq('input kept', [$('#f-m-title').value, $$('main .photo-card').length, s.getMoments().length], ['Bazar de fim de ano (exemplo)', 6, seed.length]);
        $('#f-m-project').value = 'bale'; $('#f-m-project').dispatchEvent(new Event('change', { bubbles: true }));
        await save();
        const made = s.getMoments().find((x) => x.title === 'Bazar de fim de ano (exemplo)');
        eq('saved', made && [made.date, made.published, made.projectId, made.video, made.photos.length], ['2026-12-20', true, 'bale', 'https://youtu.be/exemplo', 6]);
        eq('address after save', location.hash, `#/admin/momentos/${made?.id}`);

        // leave guard and delete
        setVal('#f-m-title', 'Outro nome'); location.hash = '#/admin/momentos'; await wait(300);
        eq('leave asks', txt($('dialog[open] h2, [role=dialog] h2')), 'Sair sem salvar?');
        await click(btn('Sair sem salvar'));
        await wait(200);
        eq('left', location.hash, '#/admin/momentos');
        eq('list row', txt($$('main tbody tr').find((x) => txt(x).includes('Bazar de fim de ano'))).includes('Vai acontecer'), true);
      } catch (e) { failures.push(`exception: ${e.message.split('\n')[0]}`); }
      (await import('/v5/js/store.js')).resetToSeed();
      return failures;
    }) };
  }

  // ---------- §6 saved data from round 2 ----------
  if (section === 'r2-upgrade3') {
    return { section, failures: await inPage(async () => {
      const failures = []; const eq = window.__r.eqFactory(failures);
      try {
        const s = await import('/v5/js/store.js');
        s.resetToSeed();
        const projects = s.getProjects().filter((p) => p.id !== 'jiu-jitsu');
        projects[0] = { ...projects[0], title: 'Balé (meu nome)', signup: { ...projects[0].signup, open: false } };
        localStorage.setItem('proame-v5-projects', JSON.stringify(projects));
        const pages = s.getPages().map((pg) => ({ ...pg, blocks: pg.blocks.filter((b) => b.type !== 'momentos') }));
        pages[0].blocks[0] = { ...pages[0].blocks[0], title: 'Meu título' };
        localStorage.setItem('proame-v5-pages', JSON.stringify(pages));
        localStorage.removeItem('proame-v5-moments');
        localStorage.setItem('proame-v5-round', '2');
        s.upgradeSavedData();
        const home = s.getPage('inicio');
        eq('pages re-seeded in round 4 (rewritten pages)', home.blocks[0].title, 'Cuidar e capacitar para mudar destinos.');
        eq('home has the Momentos block', home.blocks.map((b) => b.type), ['faixa', 'projetos', 'momentos', 'titulo', 'lista', 'botao', 'titulo', 'texto', 'botao']);
        eq('block ids unique', new Set(home.blocks.map((b) => b.id)).size, home.blocks.length);
        eq('next id free', home.blocks.every((b) => Number(b.id.slice(2)) < home.nextSeq), true);
        eq('project edits kept', [s.getProjects()[0].title, s.getProjects()[0].signup.open], ['Balé (meu nome)', false]);
        eq('sample added once', s.getProjects().filter((p) => p.id === 'jiu-jitsu').length, 1);
        eq('moments seeded', s.getMoments().length >= 3, true);
        eq('round', localStorage.getItem('proame-v5-round'), '5');
        eq('round 5 adds Clube de leitura once', s.getProjects().filter((p) => p.id === 'clube-de-leitura').length, 1);
        eq('round 5 adds the Leitura type', s.getTypes().includes('Leitura'), true);
        s.saveProject({ ...s.getProjects().find((p) => p.id === 'jiu-jitsu'), title: 'Jiu (meu)' });
        s.upgradeSavedData();
        eq('runs once', [s.getProjects().find((p) => p.id === 'jiu-jitsu').title, s.getPage('inicio').blocks.length], ['Jiu (meu)', 9]);
        localStorage.setItem('proame-v5-moments', '{bad');
        eq('bad moments reseed', s.getMoments().length >= 3, true);
        // Round 4 data: only round 5 runs, so a question the admin deleted stays deleted.
        s.resetToSeed();
        const r4 = s.getProjects().map((p) => (p.id === 'bale' ? { ...p, signup: { ...p.signup, questions: p.signup.questions.filter((q) => q.kind !== 'address') } } : p)).filter((p) => p.id !== 'clube-de-leitura');
        localStorage.setItem('proame-v5-projects', JSON.stringify(r4));
        localStorage.setItem('proame-v5-moments', JSON.stringify(s.getMoments().map((m) => (m.id === 'feira-de-leitura' ? { ...m, projectId: '' } : m))));
        localStorage.setItem('proame-v5-round', '4');
        s.upgradeSavedData();
        eq('round 4: deleted question stays deleted', s.getProjects().find((p) => p.id === 'bale').signup.questions.some((q) => q.kind === 'address'), false);
        eq('round 4: fair moment joins Clube de leitura', s.getMoments().find((m) => m.id === 'feira-de-leitura').projectId, 'clube-de-leitura');
        eq('round 4: Clube de leitura added', s.getProjects().filter((p) => p.id === 'clube-de-leitura').length, 1);
      } catch (e) { failures.push(`exception: ${e.message.split('\n')[0]}`); }
      (await import('/v5/js/store.js')).resetToSeed();
      return failures;
    }) };
  }

  return { section, failures: [`unknown section "${section}"`] };
}
