// Long forms and form toolbar check harness (design-long-forms.md) for Playwright MCP `browser_run_code_unsafe`.
// One function expression; `?checks=<section>` selects. Every section starts from the seed (?reset=1).
//   ?checks=lf-colab&hoje=2026-12-05     Colaborar: primary page, offer page, "Sair sem enviar?"
//   ?checks=lf-contato&hoje=...          Contato: primary page, message page, "Sair sem enviar?"
//   ?checks=lf-bar&hoje=...              floating toolbar at 390, 800 and 1280 px
//   ?checks=lf-sec-colab&hoje=...        admin Colaborar page: section list and the four sections
//   ?checks=lf-sec-pag&hoje=...          admin site pages: section list, block pages, new block, move and remove
//   ?checks=lf-sec-proj&hoje=...         admin project editor: section list, six sections, new project, publish
//   ?checks=lf-short&hoje=...            admin Contato page and Momento editor: "Cancelar", leave guard
// Returns { section, failures: string[] }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  const installHelpers = () => page.evaluate(async () => {
    const router = await import('/v5/js/router.js');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const txt = (n) => (n?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];
    const shown = (n) => !!n && getComputedStyle(n).display !== 'none' && n.getClientRects().length > 0;
    const setVal = (s, v) => { const n = $(s); if (!n) return; n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); };
    const click = async (n) => { n?.click(); await wait(350); };
    const go = async (h) => { router.go('#/x'); await wait(80); router.go(h); await wait(300); };
    const dialog = () => $('.scrim [role="dialog"]');
    const dlgBtn = (t) => [...(dialog()?.querySelectorAll('button') ?? [])].find((b) => txt(b) === t);
    const bar = () => $('main .p-sticky');
    const barBtn = (t) => [...(bar()?.querySelectorAll('.btn') ?? [])].find((b) => txt(b) === t);
    const barTexts = () => [...(bar()?.querySelectorAll('.btn') ?? [])].map(txt);
    window.__lf = { wait, txt, $, $$, shown, setVal, click, go, dialog, dlgBtn, bar, barBtn, barTexts };
  });

  // ---------- section: lf-colab ----------
  if (section === 'lf-colab') {
    await page.setViewportSize({ width: 390, height: 844 });
    await installHelpers();
    const failures = await page.evaluate(async () => {
      const { wait, txt, $, $$, shown, setVal, click, go, dialog, dlgBtn, bar, barBtn, barTexts } = window.__lf;
      const f = [];
      const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) f.push(`${label}: got ${g}, want ${w}`); };
      try {
        const s = await import('/v5/js/store.js');
        const links = () => $$('main a[href^="#/colaborar/oferta/"]');
        const pressed = () => $$('main .tile[aria-pressed="true"]').map((t) => t.dataset.tid);
        const title = 'Sair sem enviar?';
        const asked = () => txt(dialog()).includes(title);

        // primary page
        await go('#/colaborar');
        eq('h1', txt($('main h1')), 'Como posso colaborar');
        eq('intro', txt($('main .colab-intro')), 'Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.');
        eq('links', links().map((a) => a.getAttribute('href').split('/').pop()), ['dinheiro', 'cesta', 'alimentos', 'servico', 'voluntariado', 'formacao', 'outro']);
        const t0 = s.getColaborarPage().types[1];
        eq('link text', [txt(links()[1]).includes(t0.label), txt(links()[1]).includes(t0.description)], [true, true]);
        eq('pix on primary', [shown($('main .pix-note')), txt($('main .pix-text')).startsWith('Chave Pix')], [true, true]);
        eq('no form', [$$('main input, main textarea').length, !!bar()], [0, false]);
        eq('nav bar', shown($('.app-bnav')), true);

        // offer page
        await click(links()[1]);
        eq('offer hash', location.hash, '#/colaborar/oferta/cesta');
        eq('offer h1', txt($('main h1')), 'Como posso colaborar');
        eq('back link', $('main a.back-link')?.getAttribute('href'), '#/colaborar');
        eq('preselected', pressed(), ['cesta']);
        eq('toolbar', barTexts(), ['Cancelar', 'Enviar oferta']);
        eq('no nav bar', shown($('.app-bnav')), false);

        // nothing typed: leave without a question
        await click(barBtn('Cancelar'));
        eq('cancel untouched', [!!dialog(), location.hash], [false, '#/colaborar']);

        // changed selection asks; "Cancelar" in the dialog stays
        await go('#/colaborar/oferta/cesta');
        await click($('main .tile[data-tid="servico"]'));
        await click(barBtn('Cancelar'));
        eq('selection asks', asked(), true);
        await click(dlgBtn('Cancelar'));
        eq('stays', [location.hash, pressed()], ['#/colaborar/oferta/cesta', ['servico']]);
        // back to the initial value: nothing typed
        await click($('main .tile[data-tid="cesta"]'));
        await click($('main a.back-link'));
        eq('reverted no question', [!!dialog(), location.hash], [false, '#/colaborar']);

        // typed text asks on the back link and on any other navigation
        await go('#/colaborar/oferta/cesta');
        setVal('#c-name', 'Ana');
        await click($('main a.back-link'));
        eq('text asks', asked(), true);
        await click(dlgBtn('Cancelar'));
        eq('text kept', $('#c-name')?.value, 'Ana');
        location.hash = '#/transparencia'; await wait(350);
        eq('other navigation asks', asked(), true);
        await click(dlgBtn('Cancelar'));
        eq('still on offer', [location.hash, $('#c-name')?.value], ['#/colaborar/oferta/cesta', 'Ana']);
        await click(barBtn('Cancelar'));
        const leave = [...(dialog()?.querySelectorAll('button') ?? [])].find((b) => txt(b) !== 'Cancelar' && txt(b) !== '');
        await click(leave);
        eq('confirmed leaves', [!!dialog(), location.hash], [false, '#/colaborar']);

        // checkbox alone counts
        await go('#/colaborar/oferta/cesta');
        await click($('#c-consent'));
        await click(barBtn('Cancelar'));
        eq('checkbox asks', asked(), true);
        await click(dlgBtn('Cancelar'));

        // errors keep the guard
        await go('#/colaborar/oferta/x');
        eq('unknown id', pressed(), []);
        await click(barBtn('Enviar oferta'));
        eq('errors shown', $$('main .err').length > 0, true);
        eq('untouched after errors', (await click(barBtn('Cancelar')), [!!dialog(), location.hash]), [false, '#/colaborar']);

        // send: thank-you view, no toolbar, nav bar, no question
        await go('#/colaborar/oferta/cesta');
        setVal('#c-name', 'Maria Teste');
        setVal('#c-phone', '61999990000');
        $('#c-consent').click();
        await click(barBtn('Enviar oferta'));
        eq('thanks', txt($('main h1')), 'Obrigado, Maria!');
        eq('thanks route', location.hash, '#/colaborar/oferta/cesta');
        eq('thanks bars', [!!bar(), shown($('.app-bnav'))], [false, true]);
        await click($$('main button').find((b) => txt(b) === 'Fazer outra oferta'));
        eq('again toolbar', [barTexts(), pressed(), $('#c-name')?.value], [['Cancelar', 'Enviar oferta'], ['cesta'], '']);
        await click(barBtn('Cancelar'));
        eq('again untouched', [!!dialog(), location.hash], [false, '#/colaborar']);
        await go('#/colaborar/oferta/cesta');
        setVal('#c-name', 'Maria Teste');
        setVal('#c-phone', '61999990000');
        $('#c-consent').click();
        await click(barBtn('Enviar oferta'));
        location.hash = '#/colaborar'; await wait(350);
        eq('leaving thanks asks nothing', [!!dialog(), location.hash], [false, '#/colaborar']);

        // pix rules follow the admin data
        const pg = s.getColaborarPage();
        s.saveColaborarPage({ ...pg, pix: '  ' });
        await go('#/colaborar');
        eq('blank pix', shown($('main .pix-note')), false);
        s.saveColaborarPage({ ...pg, types: pg.types.map((t) => (t.id === 'dinheiro' ? { ...t, shown: false } : t)) });
        await go('#/colaborar');
        eq('hidden money type', [links().length, shown($('main .pix-note'))], [6, false]);
        s.resetToSeed();
      } catch (e) { f.push(`exception: ${e.message}`); }
      return f;
    });
    return { section, failures };
  }

  // ---------- section: lf-contato ----------
  if (section === 'lf-contato') {
    await page.setViewportSize({ width: 390, height: 844 });
    await installHelpers();
    const failures = await page.evaluate(async () => {
      const { wait, txt, $, $$, shown, setVal, click, go, dialog, dlgBtn, bar, barBtn, barTexts } = window.__lf;
      const f = [];
      const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) f.push(`${label}: got ${g}, want ${w}`); };
      try {
        const s = await import('/v5/js/store.js');
        const open = () => $$('main a.btn').find((a) => txt(a) === 'Enviar mensagem');
        const asked = () => txt(dialog()).includes('Sair sem enviar?');

        await go('#/contato');
        eq('h1', txt($('main h1')), 'Contato');
        eq('intro', txt($('main .colab-intro')), s.getContactPage().intro.replace(/\s+/g, ' ').trim());
        eq('contact data', $$('main .contact-data li').length > 0, true);
        eq('button', [open()?.getAttribute('href'), open()?.classList.contains('btn--filled')], ['#/contato/mensagem', true]);
        eq('no form', [$$('main input, main textarea').length, !!bar()], [0, false]);
        eq('nav bar', shown($('.app-bnav')), true);

        await click(open());
        eq('message hash', location.hash, '#/contato/mensagem');
        eq('back link', $('main a.back-link')?.getAttribute('href'), '#/contato');
        eq('fields', ['#m-name', '#m-email', '#m-phone', '#m-message', '#m-agree'].map((x) => !!$(x)), [true, true, true, true, true]);
        eq('toolbar', barTexts(), ['Cancelar', 'Enviar']);
        eq('no nav bar', shown($('.app-bnav')), false);
        await click(barBtn('Cancelar'));
        eq('cancel untouched', [!!dialog(), location.hash], [false, '#/contato']);

        await go('#/contato/mensagem');
        setVal('#m-message', 'Oi');
        await click($('main a.back-link'));
        eq('text asks', asked(), true);
        await click(dlgBtn('Cancelar'));
        eq('text kept', [location.hash, $('#m-message')?.value], ['#/contato/mensagem', 'Oi']);
        setVal('#m-message', '');
        await click(barBtn('Cancelar'));
        eq('emptied no question', [!!dialog(), location.hash], [false, '#/contato']);

        await go('#/contato/mensagem');
        await click($('#m-agree'));
        location.hash = '#/transparencia'; await wait(350);
        eq('checkbox asks', asked(), true);
        const leave = [...(dialog()?.querySelectorAll('button') ?? [])].find((b) => txt(b) !== 'Cancelar' && txt(b) !== '');
        await click(leave);
        eq('confirmed leaves', [!!dialog(), location.hash], [false, '#/transparencia']);

        await go('#/contato/mensagem');
        setVal('#m-name', 'Maria Teste');
        setVal('#m-email', 'maria@exemplo.org');
        setVal('#m-phone', '61999990000');
        setVal('#m-message', 'Quero saber dos cursos.');
        $('#m-agree').click();
        await click(barBtn('Enviar'));
        eq('sent', txt($('main h1')), 'Mensagem enviada');
        eq('sent bars', [location.hash, !!bar(), shown($('.app-bnav'))], ['#/contato/mensagem', false, true]);
        location.hash = '#/contato'; await wait(350);
        eq('leaving sent asks nothing', [!!dialog(), location.hash], [false, '#/contato']);
        s.resetToSeed();
      } catch (e) { f.push(`exception: ${e.message}`); }
      return f;
    });
    return { section, failures };
  }

  // ---------- section: lf-bar ----------
  if (section === 'lf-bar') {
    const failures = [];
    // limit = widest window where that bar floats
    const cases = [
      ['#/colaborar', null], ['#/contato', null],
      ['#/colaborar/oferta/cesta', 'main .p-sticky'], ['#/contato/mensagem', 'main .p-sticky'],
      ['#/projetos/bale', 'main .p-sticky'], ['#/projetos/bale/inscricao', 'main .p-sticky'],
      ['#/admin/contato/pagina', '.ed-bar'], ['#/admin/momentos/mostra-de-danca', '.ed-bar'],
      ['#/admin/ofertas/pagina', ''], ['#/admin/paginas/inicio', ''], // '' = admin overview: no toolbar
      ['#/admin/ofertas/pagina/texto', '.ed-bar'], ['#/admin/ofertas/pagina/tipos', '.ed-bar'], ['#/admin/ofertas/pagina/campos', '.ed-bar'],
      ['#/admin/ofertas/pagina/pix', '.ed-bar'], ['#/admin/paginas/inicio/_titulo', '.ed-bar'], ['#/admin/paginas/inicio/b-1', '.ed-bar'],
      ['#/admin/paginas/inicio/novo/lista', '.ed-bar'],
      ['#/admin/projetos/costura', '.ed-bar'], ['#/admin/projetos/bale', ''], ['#/admin/projetos/novo', '.ed-bar'],
      ['#/admin/projetos/bale/dados', '.ed-bar'], ['#/admin/projetos/bale/datas', '.ed-bar'], ['#/admin/projetos/bale/fotos', '.ed-bar'],
      ['#/admin/projetos/bale/inscricao', '.ed-bar'], ['#/admin/projetos/bale/depois', '.ed-bar'], ['#/admin/projetos/bale/perguntas', '.ed-bar'],
    ];
    for (const width of [390, 800, 1280]) {
      await page.setViewportSize({ width, height: 700 });
      await installHelpers();
      for (const [hash, sel] of cases) {
        const r = await page.evaluate(async ([h, q]) => {
          const { wait, $, $$, shown, go } = window.__lf;
          await go(h);
          const nav = shown($('.app-bnav'));
          const el = q ? $(q) : null;
          const toolbars = $$('main .p-sticky, .ed-bar').filter((n) => shown(n) && getComputedStyle(n).position === 'fixed');
          const out = { nav, floating: toolbars.length, found: !q || !!el, shown: shown(el) };
          if (!el || !shown(el)) return out;
          const cs = getComputedStyle(el);
          out.position = cs.position;
          if (cs.position !== 'fixed') return out;
          document.documentElement.style.scrollBehavior = 'auto';
          window.scrollTo(0, document.documentElement.scrollHeight);
          await wait(150);
          const b = el.getBoundingClientRect();
          const vw = document.documentElement.clientWidth;
          const btns = [...el.querySelectorAll('.btn')].filter(shown);
          const used = btns.reduce((n, x) => n + x.getBoundingClientRect().width, 0);
          out.left = Math.round(b.left);
          out.right = Math.round(vw - b.right);
          out.bottom = Math.round(innerHeight - b.bottom);
          out.slack = Math.round(b.width - used - 8 * (btns.length - 1)); // only as wide as its buttons: padding only
          out.filled = btns.filter((x) => x.classList.contains('btn--filled')).length;
          // nothing in the page ends under the toolbar once scrolled to the end
          out.covered = $$('main input, main textarea, main select, main .err, main .check, main .tile')
            .filter((n) => shown(n) && !el.contains(n) && n.getBoundingClientRect().bottom > b.top && n.getBoundingClientRect().top < b.bottom).length;
          const field = $$('main input, main textarea, main select').filter(shown)[0];
          out.margin = field ? parseFloat(getComputedStyle(field).scrollMarginBottom) >= 80 : true;
          window.scrollTo(0, 0);
          return out;
        }, [hash, sel]);
        const where = `${width} ${hash}`;
        const bad = (m) => failures.push(`${where}: ${m} ${JSON.stringify(r)}`);
        const floats = sel === '.ed-bar' ? width <= 720 : sel ? width <= 1000 : false;
        if (!r.found) { bad('no toolbar element'); continue; }
        if (r.nav && r.floating) bad('navigation bar together with a toolbar');
        if (sel === '') {
          if (r.floating) bad('toolbar on an overview');
          continue;
        }
        if (!sel) {
          if (r.nav !== (width <= 1000)) bad('navigation bar on a primary page');
          if (r.floating) bad('toolbar on a primary page');
          continue;
        }
        if (floats) {
          if (r.position !== 'fixed') { bad('toolbar not floating'); continue; }
          if (r.nav) bad('navigation bar showing');
          if (r.left < 16 || r.right < 16 || r.bottom < 16) bad('closer than 16px to an edge');
          if (Math.abs(r.left - r.right) > 2) bad('not centred');
          if (r.slack > 24) bad('wider than its buttons');
          if (r.filled !== 1) bad('not exactly one filled button');
          if (r.covered) bad('covers a field');
          if (!r.margin) bad('fields without scroll-margin-bottom');
        } else if (sel !== '.ed-bar') {
          if (r.position === 'fixed' || !r.shown) bad('should be inline when wide');
        } else if (r.shown) bad('.ed-bar visible when wide');
      }
    }
    return { section, failures };
  }

  // ---------- admin sections (lf-sec-colab, lf-sec-pag, lf-sec-proj, lf-short) ----------
  if (['lf-sec-colab', 'lf-sec-pag', 'lf-sec-proj', 'lf-short'].includes(section)) {
    await page.setViewportSize({ width: 390, height: 844 });
    await installHelpers();
    await page.evaluate(async () => {
      const { txt, $$, shown, dialog } = window.__lf;
      const f = [];
      const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) f.push(`${label}: got ${g}, want ${w}`); };
      const s = await import('/v5/js/store.js');
      const rows = () => $$('main .sec-list > li');
      const barNodes = () => $$('main .ed-bar .btn');
      const bar = () => barNodes().map(txt);
      const barBtn = (t) => barNodes().find((b) => txt(b) === t);
      const toast = () => txt(document.querySelector('#snackbar .msg'));
      const asked = () => txt(dialog()).includes('Sair sem salvar?');
      window.__lfa = { f, eq, s, rows, bar, barBtn, toast, asked, shown };
    });
    const collect = () => page.evaluate(() => window.__lfa.f);

    if (section === 'lf-sec-colab') {
      await page.evaluate(async () => {
        const { wait, txt, $, $$, setVal, click, go, dialog, dlgBtn } = window.__lf;
        const { f, eq, s, rows, bar, barBtn, toast, asked } = window.__lfa;
        try {
          const base = '#/admin/ofertas/pagina';
          await go(base);
          eq('h1', txt($('main h1')), 'Página Colaborar');
          eq('rows', rows().map((li) => [txt(li.querySelector('strong')), li.querySelector('a')?.getAttribute('href')]), [
            ['Texto de abertura', `${base}/texto`], ['Tipos de ajuda', `${base}/tipos`],
            ['Campos do formulário', `${base}/campos`], ['Dados para doação em dinheiro', `${base}/pix`]]);
          eq('summaries', rows().map((li) => txt(li).length > txt(li.querySelector('strong')).length), [true, true, true, true]);
          eq('overview has no field or toolbar', [$$('main input, main textarea').length, bar()], [0, []]);
          eq('nothing missing', $$('main .sec-list .miss').length, 0);

          await click($(`main .sec-list a[href="${base}/texto"]`));
          eq('section', [location.hash, txt($('main h1')), $('main a.back-link')?.getAttribute('href')], [`${base}/texto`, 'Texto de abertura', base]);
          eq('section toolbar', bar(), ['Cancelar', 'Salvar']);
          eq('only own fields', $$('main input, main textarea').map((n) => n.id), ['c-intro']);
          await click(barBtn('Cancelar'));
          eq('cancel untouched', [!!dialog(), location.hash], [false, base]);

          await click($(`main .sec-list a[href="${base}/texto"]`));
          setVal('#c-intro', 'Ajude o PROAME.');
          await click(barBtn('Cancelar'));
          eq('cancel changed asks', asked(), true);
          await click(dlgBtn('Continuar editando'));
          eq('stays', [location.hash, $('#c-intro')?.value], [`${base}/texto`, 'Ajude o PROAME.']);
          await click(barBtn('Salvar'));
          eq('saved', [location.hash, s.getColaborarPage().intro, toast()], [base, 'Ajude o PROAME.', 'Página Colaborar salva']);
          eq('summary follows', txt(rows()[0]).includes('Ajude o PROAME.'), true);

          await go(`${base}/pix`);
          setVal('#c-pix', 'Chave Pix: teste@example.org');
          $('main a.back-link').click(); await wait(350);
          eq('back changed asks', asked(), true);
          await click(dlgBtn('Sair sem salvar'));
          eq('left', [location.hash, s.getColaborarPage().pix.includes('teste@')], [base, false]);

          // a section saves only its own part and is not blocked by another section's error
          const broken = s.getColaborarPage();
          broken.types[0].label = '';
          s.saveColaborarPage(broken);
          await go(base);
          eq('missing shown', rows().map((li) => txt(li.querySelector('.miss'))), ['', 'Dê um nome a este tipo.', '', '']);
          await go(`${base}/pix`);
          setVal('#c-pix', 'Chave Pix: nova@example.org');
          await click(barBtn('Salvar'));
          eq('saved despite other error', [location.hash, s.getColaborarPage().pix, s.getColaborarPage().types[0].label], [base, 'Chave Pix: nova@example.org', '']);
          await go(`${base}/tipos`);
          await click(barBtn('Salvar'));
          eq('own error blocks', [location.hash, $$('main .err').map(txt)], [`${base}/tipos`, ['Dê um nome a este tipo.']]);

          await go(`${base}/nada`);
          eq('unknown section shows overview', [txt($('main h1')), rows().length], ['Página Colaborar', 4]);
          s.resetToSeed();
        } catch (e) { f.push(`exception: ${e.message}`); }
      });
      return { section, failures: await collect() };
    }

    if (section === 'lf-sec-pag') {
      await page.evaluate(async () => {
        const { wait, txt, $, $$, shown, setVal, click, go, dialog, dlgBtn } = window.__lf;
        const { f, eq, s, rows, bar, barBtn, toast, asked } = window.__lfa;
        try {
          const base = '#/admin/paginas/inicio';
          const ids = () => s.getPage('inicio').blocks.map((b) => b.id);
          const seed = ids();
          await go(base);
          eq('h1', txt($('main h1')), 'Início');
          eq('rows', rows().length, seed.length + 1);
          eq('title row', [txt(rows()[0].querySelector('strong')), rows()[0].querySelector('a')?.getAttribute('href')], ['Título da página', `${base}/_titulo`]);
          eq('block row', [txt(rows()[1].querySelector('strong')), rows()[1].querySelector('a')?.getAttribute('href')], ['1. Faixa de destaque', `${base}/${seed[0]}`]);
          eq('summary is first text', txt(rows()[1]).includes(s.getPage('inicio').blocks[0].title), true);
          eq('no-field blocks have no link', rows().filter((li) => ['projetos', 'momentos'].includes(li.dataset.type)).map((li) => !!li.querySelector('a')), [false, false]);
          eq('see site on phone', shown($(`main a.btn[href="#/inicio"]`)), true);
          eq('no field or toolbar', [$$('main input, main textarea').length, bar()], [0, []]);

          // move and remove act at once
          await click($(`#act-${seed[0]}-dn`));
          eq('moved in store', ids().slice(0, 2), [seed[1], seed[0]]);
          await click($(`#act-${seed[0]}-up`));
          eq('moved back', ids(), seed);
          await click($(`#act-${seed[3]}-rm`));
          eq('removed in store', ids().includes(seed[3]), false);
          await click($('#snackbar button'));
          eq('undone in store', ids(), seed);

          // block page
          const text = s.getPage('inicio').blocks[4];
          await click($(`main .sec-list a[href="${base}/${text.id}"]`));
          eq('block page', [location.hash, $('main a.back-link')?.getAttribute('href'), bar()], [`${base}/${text.id}`, base, ['Cancelar', 'Salvar']]);
          eq('only own fields', $$('main input, main textarea, main select').map((n) => n.id), [`f-${text.id}-text`]);
          setVal(`#f-${text.id}-text`, '');
          await click(barBtn('Salvar'));
          eq('own error', [location.hash, txt($(`#f-${text.id}-text-err`)), s.getPage('inicio').blocks[4].text], [`${base}/${text.id}`, 'Escreva o texto ou remova o bloco.', text.text]);
          setVal(`#f-${text.id}-text`, 'Texto novo.');
          await click(barBtn('Salvar'));
          eq('saved', [location.hash, s.getPage('inicio').blocks[4].text, toast()], [base, 'Texto novo.', 'Página salva']);

          // title page, not blocked by another block's error
          const p = s.getPage('inicio');
          p.blocks[0].title = '';
          s.savePage(p);
          await go(base);
          eq('missing shown', txt(rows()[1].querySelector('.miss')), 'Escreva o título da faixa.');
          await go(`${base}/_titulo`);
          setVal('#pg-title', 'Começo');
          await click(barBtn('Cancelar'));
          eq('cancel changed asks', asked(), true);
          await click(dlgBtn('Continuar editando'));
          await click(barBtn('Salvar'));
          eq('title saved', [location.hash, s.getPage('inicio').title], [base, 'Começo']);

          // new block with fields: stored only when saved
          const before = ids();
          await click($('main .add-block [data-add="botao"]'));
          eq('new route', [location.hash, ids()], [`${base}/novo/botao`, before]);
          await click(barBtn('Cancelar'));
          eq('cancel new', [!!dialog(), location.hash, ids()], [false, base, before]);
          await click($('main .add-block [data-add="botao"]'));
          await click(barBtn('Salvar'));
          eq('new validates', [location.hash, ids()], [`${base}/novo/botao`, before]);
          setVal('main input.input', 'Ver projetos');
          await click(barBtn('Salvar'));
          const added = s.getPage('inicio').blocks.at(-1);
          eq('new stored', [location.hash, ids().length, added.type, added.label, before.includes(added.id)], [base, before.length + 1, 'botao', 'Ver projetos', false]);

          // new block without fields acts at once
          await click($('main .add-block [data-add="momentos"]'));
          const last = s.getPage('inicio').blocks.at(-1);
          eq('added at once', [location.hash, ids().length, last.type, document.activeElement?.id], [base, before.length + 2, 'momentos', `act-${last.id}-rm`]);

          for (const bad of ['nada', 'novo/nada', 'novo/momentos', last.id]) {
            await go(`${base}/${bad}`);
            eq(`overview for ${bad}`, [rows().length, bar()], [ids().length + 1, []]);
          }
          s.resetToSeed();
        } catch (e) { f.push(`exception: ${e.message}`); }
      });
      return { section, failures: await collect() };
    }

    if (section === 'lf-sec-proj') {
      await page.evaluate(async () => {
        const { wait, txt, $, $$, shown, setVal, click, go, dialog, dlgBtn } = window.__lf;
        const { f, eq, s, bar, barBtn, toast, asked } = window.__lfa;
        try {
          const project = (id) => s.getProjects().find((p) => p.id === id);
          const patch = (id, fn) => { const p = structuredClone(project(id)); fn(p); s.saveProject(p); };
          const rows = (tab) => $$(`#panel-${tab} .sec-list > li`);
          const titles = (tab) => rows(tab).map((li) => txt(li.querySelector('strong')));
          const hrefs = (tab) => rows(tab).map((li) => li.querySelector('a')?.getAttribute('href'));
          const missing = (tab) => rows(tab).map((li) => txt(li.querySelector('.miss')));
          const selected = () => $('main [role="tab"][aria-selected="true"]')?.id;
          const fields = () => $$('main input:not([type="radio"]), main textarea, main select').map((n) => n.id);
          const headBtns = () => $$('main .ed-head .acts button').filter(shown).map((n) => n.getAttribute('aria-label') || txt(n));
          const page_ = () => [location.hash, txt($('main h1')), $('main a.back-link')?.getAttribute('href')];
          const blockers = () => $$('main .ed-notes a').map((a) => [txt(a), a.getAttribute('href')]);

          // overview of a published project
          const base = '#/admin/projetos/bale';
          await go(base);
          eq('head', [txt($('main h1')), !!$('main .ed-head .chip'), $('main a.back-link')?.getAttribute('href')], ['Balé infantil', true, '#/admin/projetos']);
          eq('tabs', [$$('main [role="tab"]').map((t) => t.id), selected()], [['tab-projeto', 'tab-inscricao'], 'tab-projeto']);
          eq('projeto rows', [titles('projeto'), hrefs('projeto')], [['Nome e descrição', 'Datas e local', 'Fotos'], [`${base}/dados`, `${base}/datas`, `${base}/fotos`]]);
          eq('inscricao rows', [titles('inscricao'), hrefs('inscricao')], [['Como se inscrever', 'Depois do envio', 'Perguntas'], [`${base}/inscricao`, `${base}/depois`, `${base}/perguntas`]]);
          eq('summaries', ['projeto', 'inscricao'].flatMap((t) => rows(t).map((li) => txt(li).length > txt(li.querySelector('strong')).length)), Array(6).fill(true));
          eq('overview has no field', $$('main input, main textarea, main select').length, 0);
          eq('published: menu, no toolbar', [bar(), headBtns()], [[], ['Mais ações']]);

          // each section page has only its own fields and returns to its tab
          const after = project('bale').signup.after.map((_, i) => `f-after-${i}`);
          const sections = [
            ['dados', 'Nome e descrição', ['f-title', 'f-type', 'f-description', 'f-audience'], 'tab-projeto'],
            ['datas', 'Datas e local', ['f-when', 'f-where', 'f-start', 'f-end'], 'tab-projeto'],
            ['fotos', 'Fotos', ['f-photos', 'f-photo-0', 'f-photo-1'], 'tab-projeto'],
            ['inscricao', 'Como se inscrever', ['f-vacancies', 'f-deadline', 'f-before'], 'tab-inscricao'],
            ['depois', 'Depois do envio', after, 'tab-inscricao'],
            ['perguntas', 'Perguntas', [], 'tab-inscricao'],
          ];
          for (const [key, title, ids, tab] of sections) {
            await go(base);
            $(`#${tab}`).click();
            await click($(`main .sec-list a[href="${base}/${key}"]`));
            eq(`${key} page`, page_(), [`${base}/${key}`, title, base]);
            eq(`${key} fields`, fields(), ids);
            eq(`${key} toolbar`, bar(), ['Cancelar', 'Salvar e atualizar o site']);
            eq(`${key} no tabs`, $$('main [role="tab"]').length, 0);
            await click(barBtn('Cancelar'));
            eq(`${key} cancel returns to its tab`, [!!dialog(), location.hash, selected()], [false, base, tab]);
          }
          await go(`${base}/perguntas`);
          eq('perguntas content', [$$('main #f-questions .qcard').length, shown($('main .fb-consent')), shown($('main .ed-preview'))], [7, true, true]);

          // leave guard
          await go(`${base}/dados`);
          setVal('#f-description', 'Outro texto.');
          $('main a.back-link').click(); await wait(350);
          eq('back changed asks', asked(), true);
          await click(dlgBtn('Continuar editando'));
          eq('stays', [location.hash, $('#f-description')?.value], [`${base}/dados`, 'Outro texto.']);
          await click(barBtn('Cancelar'));
          await click(dlgBtn('Sair sem salvar'));
          eq('left unsaved', [location.hash, project('bale').description === 'Outro texto.'], [base, false]);

          // a section saves only its own part, and another section's error does not block it
          await go(`${base}/datas`);
          patch('bale', (p) => { p.title = ''; p.description = 'Mudou em outra aba.'; });
          setVal('#f-where', 'Quadra');
          await click(barBtn('Salvar e atualizar o site'));
          eq('own part only', [location.hash, project('bale').where, project('bale').title, project('bale').description, toast()], [base, 'Quadra', '', 'Mudou em outra aba.', 'Projeto salvo']);
          eq('missing on its row', missing('projeto'), ['Preencha o campo Título.', '', '']);
          eq('summary follows', txt(rows('projeto')[1]).includes('Quadra'), true);
          s.resetToSeed();

          // published: "Como se inscrever" is blocked by the how-to-join check
          await go(`${base}/inscricao`);
          await click($('#f-signup-none'));
          await click(barBtn('Salvar e atualizar o site'));
          eq('howToJoin blocks', [location.hash, txt($('main .ed-notes')).includes('Escreva como participar.'), project('bale').signup.open], [`${base}/inscricao`, true, true]);
          setVal('#f-howToJoin', 'Venha à sede.');
          await click(barBtn('Salvar e atualizar o site'));
          const bs = project('bale').signup;
          eq('saved mode', [location.hash, bs.open, bs.noForm, bs.howToJoin, bs.questions.length], [base, false, true, 'Venha à sede.', 7]);
          eq('mode in summary', txt(rows('inscricao')[0]).includes('Sem formulário'), true);
          await go(`${base}/perguntas`);
          eq('closed: questions kept, note, no preview', [$$('main #f-questions .qcard').length, txt($('main .note')).includes('não estão abertas'), shown($('main .ed-preview'))], [7, true, false]);
          await go(`${base}/depois`);
          eq('closed: depois note', txt($('main .note')).includes('não estão abertas'), true);
          s.resetToSeed();

          // draft: save rules
          const draft = '#/admin/projetos/costura';
          await go(`${draft}/dados`);
          eq('draft toolbar', bar(), ['Cancelar', 'Salvar']);
          setVal('#f-title', '');
          await click(barBtn('Salvar'));
          eq('title required', [location.hash, txt($('#f-title-err')), project('costura').title], [`${draft}/dados`, 'Dê um título ao projeto.', 'Oficina de costura']);
          setVal('#f-title', 'Costura criativa');
          await click(barBtn('Salvar'));
          eq('draft saved', [location.hash, project('costura').title, project('costura').status, txt($('main h1'))], [draft, 'Costura criativa', 'draft', 'Costura criativa']);
          await go(`${draft}/datas`);
          setVal('#f-start', '2027-03-01');
          setVal('#f-end', '2027-02-01');
          await click(barBtn('Salvar'));
          eq('end before start', [location.hash, txt($('#f-end-err')), project('costura').startDate], [`${draft}/datas`, 'A data de término vem depois do início.', '']);
          s.resetToSeed();

          // draft overview and publish blockers
          await go(draft);
          eq('draft overview', [bar(), headBtns(), $$('main .tab-badge').filter(shown).length], [['Publicar'], [], 0]);
          eq('draft missing', [missing('projeto'), missing('inscricao')], [['', '', 'Adicione uma foto de capa.'], ['', '', '']]);
          await click(barBtn('Publicar'));
          eq('blocker', [blockers(), txt($('#tab-projeto .tab-badge')), project('costura').status], [[['Adicione uma foto de capa.', `${draft}/fotos`]], '1', 'draft']);
          await click($('main .ed-notes a'));
          eq('blocker goes to field', [location.hash, document.activeElement?.id], [`${draft}/fotos`, 'f-photos']);

          const cover = project('bale').photos[0];
          const cases = [
            ['type', 'dados', 'f-type', (p) => { p.type = ''; p.photos = [cover]; }],
            ['alt', 'fotos', 'f-photo-0', (p) => { p.photos = [{ ...cover, alt: '' }]; }],
            ['questions', 'perguntas', 'f-questions', (p) => { p.photos = [cover]; p.signup.open = true; }],
            ['howToJoin', 'inscricao', 'f-howToJoin', (p) => { p.photos = [cover]; p.signup.noForm = true; }],
          ];
          for (const [name, key, field, fn] of cases) {
            s.resetToSeed();
            patch('costura', fn);
            await go(draft);
            await click(barBtn('Publicar'));
            eq(`${name} blocker link`, blockers().map((b) => b[1]), [`${draft}/${key}`]);
            await click($('main .ed-notes a'));
            eq(`${name} focus`, [location.hash, document.activeElement?.id], [`${draft}/${key}`, field]);
          }

          // publish and take down
          s.resetToSeed();
          patch('costura', (p) => { p.photos = [cover]; });
          await go(draft);
          await click(barBtn('Publicar'));
          eq('published', [location.hash, project('costura').status, toast(), $('#snackbar a')?.getAttribute('href')], [draft, 'published', 'Projeto publicado', '#/projetos/costura']);
          eq('after publish', [bar(), headBtns()], [[], ['Mais ações']]);
          await click($('main .ed-head [aria-label="Mais ações"]'));
          await click($('main .ed-head [role="menuitem"]'));
          await click(dlgBtn('Tirar do site'));
          eq('taken down', [project('costura').status, bar()], ['draft', ['Publicar']]);

          // unknown section keys and ids
          for (const bad of ['nada', 'nada/continuar', 'dados/continuar']) {
            await go(`${base}/${bad}`);
            eq(`overview for ${bad}`, [rows('projeto').length, rows('inscricao').length], [3, 3]);
          }
          await go('#/admin/projetos/nao-existe/dados');
          eq('unknown project', txt($('main h1')), 'Projeto não encontrado');

          // new project: three pages, then the overview
          s.resetToSeed();
          const count = s.getProjects().length;
          await go('#/admin/projetos/novo');
          eq('novo', page_(), ['#/admin/projetos/novo', 'Nome e descrição', '#/admin/projetos']);
          eq('novo fields', [fields(), bar()], [['f-title', 'f-type', 'f-description', 'f-audience'], ['Cancelar', 'Salvar e continuar']]);
          await click(barBtn('Salvar e continuar'));
          eq('novo needs title', [location.hash, !!$('#f-title-err'), s.getProjects().length], ['#/admin/projetos/novo', true, count]);
          setVal('#f-title', 'Oficina de teste');
          await click(barBtn('Cancelar'));
          eq('novo cancel asks', asked(), true);
          await click(dlgBtn('Continuar editando'));
          await click(barBtn('Salvar e continuar'));
          const made = '#/admin/projetos/oficina-de-teste';
          eq('then fotos', [...page_(), bar(), toast()], [`${made}/fotos/continuar`, 'Fotos', made, ['Cancelar', 'Salvar e continuar'], 'Projeto salvo']);
          eq('stored as draft', [s.getProjects().length, project('oficina-de-teste')?.status], [count + 1, 'draft']);
          await click(barBtn('Salvar e continuar'));
          eq('then datas', [...page_(), bar()], [`${made}/datas/continuar`, 'Datas e local', made, ['Cancelar', 'Salvar e continuar']]);
          setVal('#f-when', 'Sábados');
          await click(barBtn('Salvar e continuar'));
          eq('then overview', [location.hash, rows('projeto').length, selected(), txt($('main .ed-head .chip')), project('oficina-de-teste').when], [made, 3, 'tab-projeto', 'Rascunho', 'Sábados']);
          await go(`${made}/fotos/continuar`);
          await click(barBtn('Cancelar'));
          eq('cancel in the chain goes to overview', [!!dialog(), location.hash], [false, made]);
          s.resetToSeed();
        } catch (e) { f.push(`exception: ${e.message} ${e.stack?.split('\n')[1] ?? ''}`); }
      });
      return { section, failures: await collect() };
    }

    await page.evaluate(async () => {
      const { txt, $, setVal, click, go, dialog, dlgBtn } = window.__lf;
      const { f, eq, s, bar, barBtn, asked } = window.__lfa;
      try {
        await go('#/admin/contato/pagina');
        eq('contato toolbar', bar(), ['Cancelar', 'Salvar']);
        eq('contato inline', [...document.querySelectorAll('main .ed-save-inline .btn')].map(txt), ['Cancelar', 'Salvar']);
        await click(barBtn('Cancelar'));
        eq('contato cancel untouched', [!!dialog(), location.hash], [false, '#/admin/contato']);
        await go('#/admin/contato/pagina');
        const was = s.getContactPage().phone;
        setVal('#k-address', 'Rua de teste, 1');
        await click(barBtn('Cancelar'));
        eq('contato cancel changed asks', asked(), true);
        await click(dlgBtn('Continuar editando'));
        eq('contato stays', [location.hash, $('#k-address').value], ['#/admin/contato/pagina', 'Rua de teste, 1']);
        await click(barBtn('Salvar'));
        await click(barBtn('Cancelar'));
        eq('contato after save asks nothing', [!!dialog(), location.hash, s.getContactPage().address, s.getContactPage().phone], [false, '#/admin/contato', 'Rua de teste, 1', was]);

        await go('#/admin/momentos/mostra-de-danca');
        eq('momento toolbar', bar(), ['Cancelar', 'Salvar']);
        await click(barBtn('Cancelar'));
        eq('momento cancel untouched', [!!dialog(), location.hash], [false, '#/admin/momentos']);
        await go('#/admin/momentos/mostra-de-danca');
        setVal('main input[type="text"]', 'Outro nome');
        await click(barBtn('Cancelar'));
        eq('momento cancel changed asks', asked(), true);
        await click(dlgBtn('Sair sem salvar'));
        eq('momento left', location.hash, '#/admin/momentos');
        s.resetToSeed();
      } catch (e) { f.push(`exception: ${e.message}`); }
    });
    return { section, failures: await collect() };
  }

  return { section, failures: [`unknown section "${section}"`] };
}
