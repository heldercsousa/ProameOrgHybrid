// Pair 4 check harness for Playwright MCP `browser_run_code_unsafe` (same shape as pair3-checks.js).
// One function expression; `?checks=<section>` selects. Every section starts from the seed (?reset=1).
//   ?checks=data4&hoje=2026-12-05            Task 2: offers.js rules, store offers/colaborar, seed
//   ?checks=ofertas&hoje=...                 Task 3: admin Ofertas list + nav badge
//   ?checks=oferta&hoje=...                  Task 4: admin Oferta detail
//   ?checks=colaborar-admin&hoje=...         Task 5: admin Colaborar page editor
//   ?checks=colaborar&hoje=...               Task 6: public Colaborar form + confirmation
// Returns { section, failures: string[] }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  // ---------- section: data4 ----------
  if (section === 'data4') {
    return await page.evaluate(async () => {
      const failures = [];
      const eq = (label, got, want) => {
        const g = JSON.stringify(got); const w = JSON.stringify(want);
        if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
      };
      try {
        const m = await import('/v5/js/offers.js');
        const s = await import('/v5/js/store.js');
        s.resetToSeed();
        const page0 = s.getColaborarPage();
        const types = page0.types;

        // statuses
        eq('OFFER_STATUSES ids', m.OFFER_STATUSES.map((x) => x.id), ['nova', 'contato', 'combinada', 'encerrada']);
        eq('status labels', m.OFFER_STATUSES.map((x) => x.label), ['Nova', 'Em contato', 'Combinada', 'Encerrada']);
        eq('status fallback', m.offerStatusInfo('xyz').id, 'nova');

        // seed
        eq('seed type ids', types.map((t) => t.id), ['dinheiro', 'cesta', 'alimentos', 'servico', 'voluntariado', 'formacao', 'outro']);
        eq('seed all shown', types.every((t) => t.shown), true);
        eq('seed intro', page0.intro, 'Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.');
        eq('seed pix non-empty', page0.pix.trim().length > 0, true);
        const offers = s.getOffers();
        eq('seed offer ids', offers.map((o) => o.id), ['OF-2026-0001', 'OF-2026-0002', 'OF-2026-0003', 'OF-2026-0004', 'OF-2026-0005', 'OF-2026-0006']);
        eq('seed consent', offers.every((o) => o.consentVersion === '2026-11'), true);
        eq('seed 0006 no email', offers[5].email, '');
        eq('newOfferCount', s.newOfferCount(), 2);

        // validation
        const ok = { typeId: 'cesta', name: 'Ana', phone: '(61) 99999-0000', email: '', consent: true };
        const v = (patch) => m.validateOffer({ ...ok, ...patch }, types);
        eq('valid, email empty', v({}), { ok: true, errors: {} });
        eq('no type', v({ typeId: '' }).errors.typeId, 'Escolha um tipo de ajuda.');
        eq('unknown type', v({ typeId: 'xyz' }).errors.typeId, 'Escolha um tipo de ajuda.');
        eq('no name', v({ name: '   ' }).errors.name, 'Escreva seu nome.');
        eq('no phone', v({ phone: '' }).errors.phone, 'Escreva um telefone com DDD.');
        eq('phone 10 ok', v({ phone: '6133334444' }).ok, true);
        eq('phone 11 ok', v({ phone: '61 99999-0000' }).ok, true);
        eq('phone +55 ok', v({ phone: '+55 61 99999-0000' }).ok, true);
        eq('phone 9 rejected', v({ phone: '999990000' }).errors.phone, 'Escreva um telefone com DDD.');
        eq('phone 12 not 55 rejected', v({ phone: '116199990000' }).ok, false);
        eq('email ok', v({ email: 'ana@x.org' }).ok, true);
        for (const bad of ['ana@x', 'ana x@y.z', '@y.z']) eq(`email bad ${bad}`, v({ email: bad }).errors.email, 'Confira o e-mail.');
        eq('no consent', v({ consent: false }).errors.consent, 'Para enviar, aceite o termo.');
        eq('no either-or message', JSON.stringify(m.validateOffer({}, types)).includes(' ou '), false);
        const hidden = types.map((t) => (t.id === 'formacao' ? { ...t, shown: false } : t));
        eq('hidden type rejected', m.validateOffer({ ...ok, typeId: 'formacao' }, hidden).errors.typeId, 'Escolha um tipo de ajuda.');
        eq('shownTypes', m.shownTypes(hidden).map((t) => t.id), ['dinheiro', 'cesta', 'alimentos', 'servico', 'voluntariado', 'outro']);

        // labels and helpers
        eq('typeLabel', m.typeLabel(offers[2], hidden), 'Formação');
        eq('typeLabel removed', m.typeLabel({ typeId: 'gone' }, types), 'Tipo removido');
        eq('newTypeId', m.newTypeId(types), 'tipo-1');
        eq('newTypeId skips used', m.newTypeId([...types, { id: 'tipo-1' }, { id: 'tipo-3' }]), 'tipo-2');
        eq('showPix dinheiro', m.showPix(page0, 'dinheiro'), true);
        eq('showPix cesta', m.showPix(page0, 'cesta'), false);
        eq('showPix empty text', m.showPix({ ...page0, pix: '   ' }, 'dinheiro'), false);
        eq('firstName', m.firstName('  Maria José Ferreira '), 'Maria');

        // filtering
        eq('filter newest first', m.filterOffers(offers).map((o) => o.id.slice(-1)), ['6', '5', '4', '3', '2', '1']);
        eq('filter type', m.filterOffers(offers, { typeId: 'cesta' }).map((o) => o.id), ['OF-2026-0005', 'OF-2026-0001']);
        eq('filter status', m.filterOffers(offers, { status: 'nova' }).map((o) => o.id), ['OF-2026-0006', 'OF-2026-0005']);
        eq('search accent', m.filterOffers(offers, { query: 'joao' }).map((o) => o.name), ['João Batista Lima']);
        eq('search case', m.filterOffers(offers, { query: 'LÚCIA' }).length, 1);

        // page validation
        eq('page valid', m.validateColaborarPage(page0).ok, true);
        const allHidden = { ...page0, types: types.map((t) => ({ ...t, shown: false })) };
        eq('page all hidden', m.validateColaborarPage(allHidden).errors.types, 'Deixe pelo menos um tipo de ajuda visível no site.');
        const noLabel = { ...page0, types: [...types, { id: 'tipo-1', label: ' ', description: '', shown: true }] };
        eq('page empty label', m.validateColaborarPage(noLabel).errors['tipo-1'], 'Dê um nome a este tipo.');

        // store writes
        const added = s.addOffer({ typeId: 'cesta', name: 'Ana', phone: '61999990000', email: '', note: '', consentVersion: '2026-11' });
        eq('addOffer id', added, 'OF-2026-0007');
        const got = s.getOffers().find((o) => o.id === added);
        eq('addOffer stored', [got?.status, got?.note, got?.teamNote, got?.createdOn], ['nova', '', '', '2026-12-05']);
        eq('badge after add', s.newOfferCount(), 3);
        eq('updateOffer', s.updateOffer(added, { status: 'contato', teamNote: 'Ligar sexta' }), true);
        eq('updateOffer stored', [s.getOffers().find((o) => o.id === added).status, s.getOffers().find((o) => o.id === added).teamNote], ['contato', 'Ligar sexta']);
        eq('updateOffer missing', s.updateOffer('OF-2026-9999', { status: 'nova' }), false);
        s.deleteOffer(added);
        eq('deleted', s.getOffers().length, 6);
        eq('id not reused after deleting newest', s.addOffer({ typeId: 'cesta', name: 'B', phone: '61999990000', email: '', note: '', consentVersion: '2026-11' }), 'OF-2026-0008');
        s.saveColaborarPage({ ...page0, intro: 'Novo texto' });
        eq('saveColaborarPage', s.getColaborarPage().intro, 'Novo texto');
        s.resetToSeed();
        eq('reset offers', s.getOffers().length, 6);
        eq('reset page', s.getColaborarPage().intro, page0.intro);
        eq('reset seq', s.addOffer({ typeId: 'cesta', name: 'C', phone: '61999990000', email: '', note: '', consentVersion: '2026-11' }), 'OF-2026-0007');
        s.resetToSeed();
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      }
      return { section: 'data4', failures };
    });
  }

  const installHelpers = () => page.evaluate(() => {
    window.__h = {
      wait: (ms) => new Promise((res) => setTimeout(res, ms)),
      txt: (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : null),
      btn: (label, root = document) => [...root.querySelectorAll('button, a.btn')].find((b) => (b.textContent.replace(/\s+/g, ' ').trim() === label || b.getAttribute('aria-label') === label) && b.offsetParent !== null),
      dlg: () => document.querySelector('.dialog'),
      snack: () => { const m = document.querySelector('#snackbar .msg'); return m ? m.textContent : null; },
      setVal: (sel, v) => { const n = document.querySelector(sel); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); },
      eqFactory: (failures) => (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) failures.push(`${label}: got ${g}, want ${w}`); },
    };
  });

  // ---------- section: ofertas ----------
  if (section === 'ofertas') {
    await installHelpers();
    const a = await page.evaluate(async () => {
      const { wait, txt, btn, setVal } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        location.hash = '#/admin/ofertas';
        await wait(300);
        const rows = () => [...document.querySelectorAll('.main .tbl tbody tr')];
        const names = () => rows().map((r) => txt(r.querySelector('[data-k="Nome"]')));
        const status = () => txt(document.querySelector('.main [role="status"]'));
        const chip = (v) => document.querySelector(`.main .filters button[data-v="${v}"]`);
        eq('h1', txt(document.querySelector('h1')), 'Ofertas de ajuda');
        eq('page link', btn('Editar página Colaborar')?.getAttribute('href'), '#/admin/ofertas/pagina');
        const nav = document.querySelector('.side .nav-i[href="#/admin/ofertas"]');
        eq('badge', txt(nav?.querySelector('.badge')), '2');
        eq('badge sr', txt(nav?.querySelector('.vh')), '2 novas');
        eq('nav current', nav?.getAttribute('aria-current'), 'page');
        eq('inscricoes badge still 3', txt(document.querySelector('.side .nav-i[href="#/admin/inscricoes"] .badge')), '3');
        eq('rows newest first', names(), ['Lúcia Helena Prado', 'Mercado Bom Preço', 'Carlos Eduardo Rocha', 'Ana Paula Souza', 'João Batista Lima', 'Maria José Ferreira']);
        const r0 = rows()[0];
        eq('row tipo', txt(r0?.querySelector('[data-k="Tipo"]')), 'Formação');
        eq('row enviada', txt(r0?.querySelector('[data-k="Enviada em"]')), '4 de dezembro de 2026');
        eq('row chip', txt(r0?.querySelector('[data-k="Situação"] .chip')), 'Nova');
        const open = r0?.querySelector('a.btn');
        eq('abrir href', open?.getAttribute('href'), '#/admin/ofertas/OF-2026-0006');
        eq('abrir label', open?.getAttribute('aria-label'), 'Abrir oferta de Lúcia Helena Prado');
        eq('count', status(), '6 ofertas');
        eq('chip labels', ['', 'nova', 'contato', 'combinada', 'encerrada'].map((v) => txt(chip(v))), ['Todas 6', 'Nova 2', 'Em contato 2', 'Combinada 1', 'Encerrada 1']);
        eq('tipo options', [...document.querySelectorAll('#f-tipo option')].map((o) => o.textContent), ['Todos os tipos', 'Doação em dinheiro', 'Cesta básica', 'Alimentos ou lanche', 'Mão de obra ou serviço', 'Voluntariado (aulas, monitoria, segurança)', 'Formação', 'Outro']);

        setVal('#f-tipo', 'cesta');
        await wait(100);
        eq('tipo rows', names(), ['Mercado Bom Preço', 'Maria José Ferreira']);
        eq('chip counts follow tipo', txt(chip('')), 'Todas 2');
        eq('hash tipo', location.hash, '#/admin/ofertas?tipo=cesta');
        chip('nova').click();
        await wait(100);
        eq('tipo + nova rows', names(), ['Mercado Bom Preço']);
        eq('hash tipo + situacao', location.hash, '#/admin/ofertas?tipo=cesta&situacao=nova');
        eq('count one', status(), '1 oferta');
        setVal('#f-busca', 'zzz');
        await wait(100);
        eq('no match empty', txt(document.querySelector('.main .empty .t-h3')), 'Nenhuma oferta com estes filtros');
        btn('Limpar filtros')?.click();
        await wait(100);
        eq('cleared rows', rows().length, 6);
        eq('cleared hash', location.hash, '#/admin/ofertas');
        setVal('#f-busca', 'joao');
        await wait(100);
        eq('search accent', names(), ['João Batista Lima']);
        eq('search not in url', location.href.toLowerCase().includes('joao'), false);
        setVal('#f-busca', '');
        setVal('#f-tipo', 'servico');
        chip('contato').click();
        setVal('#f-busca', 'lima');
        await wait(100);
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });

    await page.reload();
    await page.waitForTimeout(600);
    await installHelpers();
    const b = await page.evaluate(async () => {
      const { wait, txt } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        const s = await import('/v5/js/store.js');
        const rows = () => [...document.querySelectorAll('.main .tbl tbody tr')];
        const names = () => rows().map((r) => txt(r.querySelector('[data-k="Nome"]')));
        eq('reload tipo', document.querySelector('#f-tipo')?.value, 'servico');
        eq('reload situacao', document.querySelector('.main .filters button[aria-pressed="true"]')?.dataset.v, 'contato');
        eq('reload search empty', document.querySelector('#f-busca')?.value, '');
        eq('reload rows', names(), ['João Batista Lima']);

        // a hidden type stays filterable, marked "(oculto)"
        const pg = s.getColaborarPage();
        s.saveColaborarPage({ ...pg, types: pg.types.map((t) => (t.id === 'formacao' ? { ...t, shown: false } : t)) });
        location.hash = '#/admin/ofertas';
        await wait(300);
        const opt = [...document.querySelectorAll('#f-tipo option')].find((o) => o.value === 'formacao');
        eq('hidden option label', opt?.textContent, 'Formação (oculto)');
        window.__h.setVal('#f-tipo', 'formacao');
        await wait(100);
        eq('hidden type filters', names(), ['Lúcia Helena Prado', 'Ana Paula Souza']);
        window.__h.setVal('#f-tipo', '');
        await wait(100);

        s.addOffer({ typeId: 'cesta', name: '<img src=x onerror="window.__xss=1">', phone: '61999990000', email: '', note: '', consentVersion: '2026-11' });
        await wait(150);
        eq('xss no img', document.querySelectorAll('.main img').length, 0);
        eq('xss as text', txt(rows()[0]?.querySelector('[data-k="Nome"]')), '<img src=x onerror="window.__xss=1">');
        eq('xss not run', window.__xss, undefined);
        eq('badge after add', txt(document.querySelector('.side .nav-i[href="#/admin/ofertas"] .badge')), '3');

        for (const o of s.getOffers()) s.deleteOffer(o.id);
        await wait(150);
        eq('empty title', txt(document.querySelector('.main .empty .t-h3')), 'Nenhuma oferta ainda');
        eq('empty link', document.querySelector('.main .empty a.btn')?.getAttribute('href'), '#/colaborar');
        eq('empty keeps page link', !!document.querySelector('.main-top a.btn[href="#/admin/ofertas/pagina"]'), true);
        eq('badge gone', document.querySelector('.side .nav-i[href="#/admin/ofertas"] .badge'), null);
        eq('inscricoes badge kept', txt(document.querySelector('.side .nav-i[href="#/admin/inscricoes"] .badge')), '3');
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });
    return { section: 'ofertas', failures: [...a, ...b] };
  }

  // ---------- section: oferta ----------
  if (section === 'oferta') {
    await installHelpers();
    const a = await page.evaluate(async () => {
      const { wait, txt, btn, dlg, snack, setVal } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        const s = await import('/v5/js/store.js');
        const go = async (h) => { location.hash = h; await wait(250); };
        const open = (id) => go(`#/admin/ofertas/${id}`);
        const radio = (v) => document.querySelector(`.main [role=radio][data-v="${v}"]`);
        const badge = () => txt(document.querySelector('.side .nav-i[href="#/admin/ofertas"] .badge'));
        const statusOf = (id) => s.getOffers().find((x) => x.id === id)?.status;
        const undo = () => [...document.querySelectorAll('#snackbar button')].find((b) => txt(b) === 'Desfazer');
        const dd = () => [...document.querySelectorAll('.main dl.answers > div')].map((d) => [txt(d.querySelector('dt')), txt(d.querySelector('dd'))]);

        // back link keeps the list filters
        await go('#/admin/ofertas?tipo=servico');
        await open('OF-2026-0002');
        eq('back href', document.querySelector('.main a.back-link')?.getAttribute('href'), '#/admin/ofertas?tipo=servico');
        eq('back label', txt(document.querySelector('.main a.back-link')), 'Todas as ofertas');
        eq('h1', txt(document.querySelector('.main h1')), 'João Batista Lima');
        eq('meta', txt(document.querySelector('.main .meta')), 'OF-2026-0002 · Mão de obra ou serviço · Enviada em 24 de novembro de 2026');
        eq('contato', dd(), [['Telefone', '(61) 9 9222-2222'], ['E-mail', 'joao.lima@exemplo.com.br']]);
        eq('tel', document.querySelector('.main dl.answers a[href^="tel:"]')?.getAttribute('href'), 'tel:+5561992222222');
        eq('mailto', document.querySelector('.main dl.answers a[href^="mailto:"]')?.getAttribute('href'), 'mailto:joao.lima@exemplo.com.br');
        eq('their note', txt(document.querySelector('.main .offer-note')), 'Posso fazer pequenos reparos elétricos aos sábados.');
        eq('consent', txt(document.querySelector('.main .consent')), 'Termo de privacidade, versão 2026-11, aceito em 24 de novembro de 2026');
        eq('checked', radio('contato')?.getAttribute('aria-checked'), 'true');
        eq('radios', [...document.querySelectorAll('.main [role=radio]')].map(txt), ['Nova', 'Em contato', 'Combinada', 'Encerrada']);

        // no e-mail, no note, hidden + removed type
        await open('OF-2026-0006');
        eq('no email', dd()[1], ['E-mail', 'Não informado']);
        eq('no note', txt(document.querySelector('.main .offer-note')), 'Sem observação');
        const pg = s.getColaborarPage();
        s.saveColaborarPage({ ...pg, types: pg.types.map((t) => (t.id === 'formacao' ? { ...t, shown: false } : t)) });
        await wait(150);
        eq('hidden type label', txt(document.querySelector('.main .meta')).includes('Formação'), true);
        s.updateOffer('OF-2026-0006', { typeId: 'gone' });
        await wait(150);
        eq('removed type', txt(document.querySelector('.main .meta')).includes('Tipo removido'), true);
        s.updateOffer('OF-2026-0006', { typeId: 'formacao' });
        s.saveColaborarPage(pg);
        await wait(150);

        // status change + undo + badge
        eq('badge start', badge(), '2');
        radio('contato').click();
        await wait(150);
        eq('status contato', statusOf('OF-2026-0006'), 'contato');
        eq('snack', snack(), 'Situação: Em contato');
        eq('badge 1', badge(), '1');
        eq('checked contato', radio('contato')?.getAttribute('aria-checked'), 'true');
        undo()?.click();
        await wait(150);
        eq('undo restores', statusOf('OF-2026-0006'), 'nova');
        eq('badge 2', badge(), '2');
        eq('checked nova', radio('nova')?.getAttribute('aria-checked'), 'true');

        // undo after navigating to the list
        radio('combinada').click();
        await wait(150);
        await go('#/admin/ofertas');
        eq('list chip', txt(document.querySelector('.main .tbl tbody tr [data-k="Situação"] .chip')), 'Combinada');
        undo()?.click();
        await wait(250);
        eq('undo away', statusOf('OF-2026-0006'), 'nova');
        eq('list chip back', txt(document.querySelector('.main .tbl tbody tr [data-k="Situação"] .chip')), 'Nova');

        // team note saved; an unsaved edit survives an external store change
        await open('OF-2026-0003');
        setVal('.main textarea', 'Ligar em março.');
        btn('Salvar observação')?.click();
        await wait(150);
        eq('note saved', s.getOffers().find((x) => x.id === 'OF-2026-0003')?.teamNote, 'Ligar em março.');
        eq('snack note', snack(), 'Observação salva');
        setVal('.main textarea', 'Rascunho não salvo');
        s.updateOffer('OF-2026-0001', { status: 'encerrada' });
        await wait(150);
        eq('draft kept', document.querySelector('.main textarea')?.value, 'Rascunho não salvo');

        // escaping
        s.updateOffer('OF-2026-0003', { name: '<img src=x onerror="window.__xss=1">', note: '<img src=y>' });
        await wait(150);
        eq('xss h1', txt(document.querySelector('.main h1')), '<img src=x onerror="window.__xss=1">');
        eq('xss no img', document.querySelectorAll('.main img').length, 0);
        eq('xss not run', window.__xss, undefined);

        // delete
        await go('#/admin/ofertas');
        await open('OF-2026-0006');
        btn('Apagar oferta')?.click();
        await wait(150);
        eq('dlg title', txt(dlg()?.querySelector('h2')), 'Apagar a oferta de Lúcia Helena Prado?');
        btn('Apagar', dlg())?.click();
        await wait(300);
        eq('after delete hash', location.hash, '#/admin/ofertas');
        eq('rows 5', document.querySelectorAll('.main .tbl tbody tr').length, 5);
        eq('snack deleted', snack(), 'Oferta apagada');
        const added = s.addOffer({ typeId: 'cesta', name: 'Nova Pessoa', phone: '61999990000', email: '', note: '', consentVersion: '2026-11' });
        eq('next id', added, 'OF-2026-0007');

        // not found
        await open('OF-2026-9999');
        eq('not found', txt(document.querySelector('.main .empty .t-h3')), 'Oferta não encontrada');
        eq('not found link', document.querySelector('.main .empty a.btn')?.getAttribute('href'), '#/admin/ofertas');
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });
    return { section: 'oferta', failures: a };
  }

  // ---------- section: colaborar-admin ----------
  if (section === 'colaborar-admin') {
    await installHelpers();
    const a = await page.evaluate(async () => {
      const { wait, txt, btn, snack, setVal } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        const s = await import('/v5/js/store.js');
        const go = async (key = '') => {
          location.hash = '#/admin/ofertas'; await wait(150);
          btn('Sair sem salvar')?.click(); await wait(50);
          location.hash = `#/admin/ofertas/pagina${key}`; await wait(250);
        };
        const cards = () => [...document.querySelectorAll('.main .type-card')];
        const sw = (i) => cards()[i]?.querySelector('[role=switch]');
        const errs = () => [...document.querySelectorAll('.main .err')].map(txt);
        const save = async () => { btn('Salvar')?.click(); await wait(200); };
        await go();
        eq('h1', txt(document.querySelector('.main h1')), 'Página Colaborar');
        eq('back', document.querySelector('.main a.back-link')?.getAttribute('href'), '#/admin/ofertas');
        eq('nav current', document.querySelector('.side .nav-i[href="#/admin/ofertas"]')?.getAttribute('aria-current'), 'page');
        eq('rows', [...document.querySelectorAll('.main .sec-list a')].map((a) => a.getAttribute('href').split('/').at(-1)), ['texto', 'tipos', 'campos', 'pix']);
        await go('/texto');
        eq('intro', document.querySelector('#c-intro')?.value, 'Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.');
        await go('/pix');
        eq('pix', document.querySelector('#c-pix')?.value.startsWith('Chave Pix'), true);
        eq('pix help', txt(document.querySelector('#c-pix-help')), 'Aparece quando a pessoa escolhe Doação em dinheiro. Deixe vazio para não mostrar.');
        await go('/tipos');
        eq('cards', cards().length, 7);
        eq('card 0 name', cards()[0]?.querySelector('input')?.value, 'Doação em dinheiro');
        eq('card 0 desc', cards()[0]?.querySelectorAll('input')[1]?.value, 'Pix ou depósito, qualquer valor.');
        eq('switch on', sw(0)?.getAttribute('aria-checked'), 'true');

        // hide all → error, nothing saved
        for (let i = 0; i < 7; i++) { sw(i).click(); await wait(30); }
        eq('all off', [0, 1, 2, 3, 4, 5, 6].map((i) => sw(i)?.getAttribute('aria-checked')), Array(7).fill('false'));
        await save();
        eq('all hidden err', errs(), ['Deixe pelo menos um tipo de ajuda visível no site.']);
        eq('nothing saved', s.getColaborarPage().types.every((t) => t.shown), true);
        for (const i of [0, 1, 2, 3, 4, 6]) { sw(i).click(); await wait(30); } // all but Formação

        // hide Formação + save, then edit intro + save → both stored
        await save();
        eq('snack', snack(), 'Página Colaborar salva');
        eq('snack link', !![...document.querySelectorAll('#snackbar button')].find((b) => txt(b) === 'Ver no site'), true);
        eq('no errs', errs(), []);
        await go('/texto');
        setVal('#c-intro', 'Ajude o PROAME.');
        await save();
        const saved = s.getColaborarPage();
        eq('intro saved', saved.intro, 'Ajude o PROAME.');
        eq('formacao hidden', saved.types.find((t) => t.id === 'formacao')?.shown, false);
        eq('others shown', saved.types.filter((t) => t.shown).length, 6);

        // add type with empty name → error next to it; focus moves there
        await go('/tipos');
        btn('Adicionar tipo')?.click();
        await wait(100);
        eq('8 cards', cards().length, 8);
        eq('new shown', sw(6)?.getAttribute('aria-checked'), 'true');
        eq('focus new name', document.activeElement === cards()[6]?.querySelector('input'), true);
        await save();
        eq('empty name err', errs(), ['Dê um nome a este tipo.']);
        eq('err invalid', cards()[6]?.querySelector('input')?.getAttribute('aria-invalid'), 'true');
        eq('not saved', s.getColaborarPage().types.length, 7);

        // escaping: label typed as html stays text
        setVal(`#${cards()[6].querySelector('input').id}`, '<img src=x onerror="window.__xss=1">');
        await save();
        const t5 = s.getColaborarPage().types[6]; // new types go before "Outro"
        eq('xss saved', t5?.label, '<img src=x onerror="window.__xss=1">');
        eq('new id', t5?.id, 'tipo-1');
        await go('/tipos');
        eq('xss no img', document.querySelectorAll('.main img').length, 0);
        eq('xss not run', window.__xss, undefined);

        // external change redraws when not dirty
        await go('/texto');
        s.saveColaborarPage({ ...s.getColaborarPage(), intro: 'Outra' });
        await wait(150);
        eq('redraw', document.querySelector('#c-intro')?.value, 'Outra');
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });
    return { section: 'colaborar-admin', failures: a };
  }

  // ---------- section: colaborar ----------
  if (section === 'colaborar') {
    await installHelpers();
    const a = await page.evaluate(async () => {
      const { wait, txt, btn, setVal } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        const s = await import('/v5/js/store.js');
        const { go: nav } = await import('/v5/js/router.js'); // skips the "Sair sem enviar?" guard
        const go = async (h) => { nav('#/x'); await wait(80); nav(h); await wait(300); };
        const tiles = () => [...document.querySelectorAll('main .tile')];
        const tile = (id) => document.querySelector(`main .tile[data-tid="${id}"]`);
        const errs = () => [...document.querySelectorAll('main .err')].map(txt);
        const pix = () => document.querySelector('main .pix-note');
        const consent = () => document.querySelector('#c-consent');
        await go('#/colaborar');
        eq('h1', txt(document.querySelector('main h1')), 'Como posso colaborar');
        eq('intro', txt(document.querySelector('main .colab-intro')), 'Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.');
        await go('#/colaborar/oferta/x');
        eq('tiles', tiles().length, 7);
        eq('none pressed', tiles().every((t) => t.getAttribute('aria-pressed') === 'false'), true);
        eq('pix hidden', pix()?.hidden, true);
        eq('labels', [...document.querySelectorAll('main .field label')].map(txt), ['Como você quer ajudar? (opcional)', 'Seu nome', 'Telefone', 'E-mail (opcional)', 'Observação (opcional)']);
        eq('tel inputmode', document.querySelector('#c-phone')?.inputMode, 'tel');
        eq('email type', document.querySelector('#c-email')?.type, 'email');
        eq('phone help', txt(document.querySelector('#c-phone-help')), 'Usamos só para combinar a ajuda.');
        eq('note ph', document.querySelector('#c-note')?.placeholder, 'Quantas cestas, melhor dia para entregar');
        eq('term href', document.querySelector('main a.sf-term')?.getAttribute('href'), '#/termo');
        eq('consent text', txt(consent()?.closest('label')).includes('versão 2026-11'), true);
        eq('consent visible', (consent()?.closest('label')?.getBoundingClientRect().height ?? 0) >= 48, true); // filter lists hide .sf-consent

        // tiles: one choice, pix only for dinheiro
        tile('cesta').click(); await wait(50);
        eq('cesta pressed', tiles().map((t) => t.getAttribute('aria-pressed')), ['false', 'true', 'false', 'false', 'false', 'false', 'false']);
        eq('pix still hidden', pix()?.hidden, true);
        tile('dinheiro').click(); await wait(50);
        eq('one pressed', tiles().filter((t) => t.getAttribute('aria-pressed') === 'true').length, 1);
        eq('pix shown', pix()?.hidden, false);
        eq('pix text', txt(pix()?.querySelector('.pix-text')).startsWith('Chave Pix'), true);

        // all errors at once, focus to first
        const pg = s.getColaborarPage();
        await go('#/colaborar/oferta/x');
        btn('Enviar oferta')?.click(); await wait(100);
        eq('all errs', errs(), ['Escolha um tipo de ajuda.', 'Escreva seu nome.', 'Escreva um telefone com DDD.', 'Para enviar, aceite o termo.']);
        eq('summary', !!document.querySelector('main [role=alert]'), true);
        eq('focus first tile', document.activeElement === tiles()[0], true);
        eq('nothing stored', s.getOffers().length, 6);

        // bad e-mail + short phone, kept values
        tile('cesta').click();
        setVal('#c-name', 'Maria Souza');
        setVal('#c-phone', '9999-1234');
        setVal('#c-email', 'maria@');
        btn('Enviar oferta')?.click(); await wait(100);
        eq('two errs', errs(), ['Escreva um telefone com DDD.', 'Confira o e-mail.', 'Para enviar, aceite o termo.']);
        eq('focus phone', document.activeElement?.id, 'c-phone');
        eq('kept name', document.querySelector('#c-name')?.value, 'Maria Souza');
        eq('kept tile', tile('cesta')?.getAttribute('aria-pressed'), 'true');
        eq('phone invalid', document.querySelector('#c-phone')?.getAttribute('aria-invalid'), 'true');

        // empty e-mail accepted; success
        setVal('#c-phone', '(61) 9 9555-1234');
        setVal('#c-email', '');
        setVal('#c-note', 'Duas cestas no sábado');
        consent().click();
        btn('Enviar oferta')?.click(); await wait(150);
        eq('thanks', txt(document.querySelector('main h1')), 'Obrigado, Maria!');
        eq('thanks focus', document.activeElement === document.querySelector('main h1'), true);
        const body = txt(document.querySelector('main'));
        eq('type shown', body.includes('Cesta básica'), true);
        eq('next', body.includes('A equipe vai ligar ou mandar mensagem para combinar.'), true);
        eq('no phone on screen', body.includes('9555'), false);
        const o = s.getOffers().at(-1);
        eq('stored', [o.name, o.typeId, o.email, o.note, o.consentVersion, o.status], ['Maria Souza', 'cesta', '', 'Duas cestas no sábado', '2026-11', 'nova']);
        eq('count', s.getOffers().length, 7);
        eq('new count', s.newOfferCount(), 3);

        // outra oferta resets
        btn('Fazer outra oferta')?.click(); await wait(100);
        eq('reset name', document.querySelector('#c-name')?.value, '');
        eq('reset tiles', tiles().every((t) => t.getAttribute('aria-pressed') === 'false'), true);
        eq('reset consent', consent()?.checked, false);

        // admin list shows it first, badge 3
        await go('#/admin/ofertas');
        eq('admin first', txt(document.querySelector('.main .tbl tbody tr')).includes('Maria Souza'), true);
        eq('badge', txt(document.querySelector('.side .nav-i[href="#/admin/ofertas"] .badge')), '3');

        // admin edits reach the page: intro, hidden type, empty pix
        s.saveColaborarPage({ ...pg, intro: 'Ajude o PROAME.', pix: '  ', types: pg.types.map((t) => (t.id === 'formacao' ? { ...t, shown: false } : t)) });
        await go('#/colaborar');
        eq('intro edited', txt(document.querySelector('main .colab-intro')), 'Ajude o PROAME.');
        eq('6 links', tiles().length, 6);
        await go('#/colaborar/oferta/x');
        eq('6 tiles', tiles().length, 6);
        eq('formacao gone', !!tile('formacao'), false);
        tile('dinheiro').click(); await wait(50);
        eq('empty pix hidden', pix()?.hidden, true);

        // escaping
        s.saveColaborarPage(pg);
        await go('#/colaborar/oferta/x');
        tile('servico').click();
        setVal('#c-name', '<img src=x onerror="window.__xss=1"> Ana');
        setVal('#c-phone', '61999990000');
        consent().click();
        btn('Enviar oferta')?.click(); await wait(150);
        eq('xss h1', txt(document.querySelector('main h1')), 'Obrigado, <img!');
        eq('xss no img', document.querySelectorAll('main img').length, 0);
        eq('xss not run', window.__xss, undefined);
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });
    return { section: 'colaborar', failures: a };
  }

  return { section, failures: [`unknown section "${section}"`] };
}
