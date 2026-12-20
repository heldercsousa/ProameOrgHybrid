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
        eq('seed type ids', types.map((t) => t.id), ['dinheiro', 'cesta', 'alimentos', 'servico', 'voluntariado', 'formacao']);
        eq('seed all shown', types.every((t) => t.shown), true);
        eq('seed intro', page0.intro, 'Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.');
        eq('seed pix non-empty', page0.pix.trim().length > 0, true);
        const offers = s.getOffers();
        eq('seed offer ids', offers.map((o) => o.id), ['OF-2026-0001', 'OF-2026-0002', 'OF-2026-0003', 'OF-2026-0004', 'OF-2026-0005', 'OF-2026-0006']);
        eq('seed consent', offers.every((o) => o.consentVersion === '2026-11'), true);
        eq('seed 0006 no email', offers[5].email, '');
        eq('newOfferCount', s.newOfferCount(), 2);

        // validation
        const ok = { typeIds: ['cesta'], other: '', name: 'Ana', phone: '(61) 99999-0000', email: '', consent: true };
        const v = (patch) => m.validateOffer({ ...ok, ...patch }, types);
        eq('valid, email empty', v({}), { ok: true, errors: {} });
        const either = 'Escolha um tipo de ajuda ou escreva em “Outro / observações”.';
        eq('no type and no other', v({ typeIds: [] }).errors.typeIds, either);
        eq('no type, blank other', v({ typeIds: [], other: '   ' }).errors.typeIds, either);
        eq('other alone is enough', v({ typeIds: [], other: 'Posso doar livros' }).ok, true);
        eq('two types ok', v({ typeIds: ['cesta', 'dinheiro'] }).ok, true);
        eq('type plus other ok', v({ typeIds: ['cesta'], other: 'Também livros' }).ok, true);
        eq('unknown type', v({ typeIds: ['xyz'] }).errors.typeIds, 'Escolha só tipos da lista.');
        eq('one unknown among valid', v({ typeIds: ['cesta', 'xyz'] }).errors.typeIds, 'Escolha só tipos da lista.');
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
        const hidden = types.map((t) => (t.id === 'formacao' ? { ...t, shown: false } : t));
        eq('hidden type rejected', m.validateOffer({ ...ok, typeIds: ['formacao'] }, hidden).errors.typeIds, 'Escolha só tipos da lista.');
        eq('shownTypes', m.shownTypes(hidden).map((t) => t.id), ['dinheiro', 'cesta', 'alimentos', 'servico', 'voluntariado']);

        // labels and helpers
        eq('typeLabel', m.typeLabel(offers[2], hidden), 'Formação');
        eq('typeLabel removed', m.typeLabel({ typeId: 'gone' }, types), 'Tipo removido');
        eq('typeLabel several', m.typeLabel({ typeIds: ['cesta', 'dinheiro'] }, types), 'Cesta básica, Doação em dinheiro');
        eq('typeLabel none', m.typeLabel({ typeIds: [], other: 'x' }, types), 'Sem tipo');
        eq('legacy outro has no type', m.offerTypeIds({ typeId: 'outro' }), []);
        eq('MAX_CARD_TYPES', m.MAX_CARD_TYPES, 4);
        eq('newTypeId', m.newTypeId(types), 'tipo-1');
        eq('newTypeId skips used', m.newTypeId([...types, { id: 'tipo-1' }, { id: 'tipo-3' }]), 'tipo-2');
        eq('showPix dinheiro', m.showPix(page0, ['dinheiro']), true);
        eq('showPix among several', m.showPix(page0, ['cesta', 'dinheiro']), true);
        eq('showPix none', m.showPix(page0, []), false);
        eq('showPix cesta', m.showPix(page0, ['cesta']), false);
        eq('showPix empty text', m.showPix({ ...page0, pix: '   ' }, ['dinheiro']), false);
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
        eq('page all hidden is fine (Outro stays)', m.validateColaborarPage(allHidden).ok, true);
        const noLabel = { ...page0, types: [...types, { id: 'tipo-1', label: ' ', description: '', shown: true }] };
        eq('page empty label', m.validateColaborarPage(noLabel).errors['tipo-1'], 'Dê um nome a este tipo.');

        // store writes
        const added = s.addOffer({ typeIds: ['cesta', 'dinheiro'], other: ' Livros ', name: 'Ana', phone: '61999990000', email: '', consentVersion: '2026-11' });
        eq('addOffer id', added, 'OF-2026-0007');
        const got = s.getOffers().find((o) => o.id === added);
        eq('addOffer stored', [got?.status, got?.typeIds, got?.other, got?.teamNote, got?.createdOn], ['nova', ['cesta', 'dinheiro'], 'Livros', '', '2026-12-05']);
        eq('badge after add', s.newOfferCount(), 3);
        eq('updateOffer', s.updateOffer(added, { status: 'contato', teamNote: 'Ligar sexta' }), true);
        eq('updateOffer stored', [s.getOffers().find((o) => o.id === added).status, s.getOffers().find((o) => o.id === added).teamNote], ['contato', 'Ligar sexta']);
        eq('updateOffer missing', s.updateOffer('OF-2026-9999', { status: 'nova' }), false);
        s.deleteOffer(added);
        eq('deleted', s.getOffers().length, 6);
        eq('id not reused after deleting newest', s.addOffer({ typeIds: ['cesta'], other: '', name: 'B', phone: '61999990000', email: '', consentVersion: '2026-11' }), 'OF-2026-0008');
        s.saveColaborarPage({ ...page0, intro: 'Novo texto' });
        eq('saveColaborarPage', s.getColaborarPage().intro, 'Novo texto');
        s.resetToSeed();
        eq('reset offers', s.getOffers().length, 6);
        eq('reset page', s.getColaborarPage().intro, page0.intro);
        eq('reset seq', s.addOffer({ typeIds: ['cesta'], other: '', name: 'C', phone: '61999990000', email: '', consentVersion: '2026-11' }), 'OF-2026-0007');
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
        eq('tipo options', [...document.querySelectorAll('#f-tipo option')].map((o) => o.textContent), ['Todos os tipos', 'Doação em dinheiro', 'Cesta básica', 'Alimentos ou lanche', 'Mão de obra ou serviço', 'Voluntariado (aulas, monitoria, segurança)', 'Formação']);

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
        eq('consent', txt(document.querySelector('.main .consent')), 'Termo de privacidade aceito em 24 de novembro de 2026');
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
        s.updateOffer('OF-2026-0006', { typeIds: ['gone'] });
        await wait(150);
        eq('removed type', txt(document.querySelector('.main .meta')).includes('Tipo removido'), true);
        s.updateOffer('OF-2026-0006', { typeIds: ['formacao'] });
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
        s.updateOffer('OF-2026-0003', { name: '<img src=x onerror="window.__xss=1">', other: '<img src=y>' });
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
        const added = s.addOffer({ typeIds: ['cesta'], other: '', name: 'Nova Pessoa', phone: '61999990000', email: '', consentVersion: '2026-11' });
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
        eq('pix help', txt(document.querySelector('#c-pix-help')), 'Aparece quando a pessoa escolhe Doação em dinheiro (pode ser um entre vários tipos). Deixe vazio para não mostrar.');
        await go('/tipos');
        eq('cards', cards().length, 6);
        eq('card 0 name', cards()[0]?.querySelector('input')?.value, 'Doação em dinheiro');
        eq('card 0 desc', cards()[0]?.querySelectorAll('input')[1]?.value, 'Pix ou depósito, qualquer valor.');
        eq('switch on', sw(0)?.getAttribute('aria-checked'), 'true');

        // hide all → error, nothing saved
        // hiding every type is allowed now: "Outro / observações" always stays on the public form
        for (let i = 0; i < 6; i++) { sw(i).click(); await wait(30); }
        await save();
        eq('all hidden saves', [errs(), s.getColaborarPage().types.every((t) => !t.shown)], [[], true]);
        await go('/tipos');
        for (let i = 0; i < 5; i++) { sw(i).click(); await wait(30); } // all but Formação (the last card)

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
        eq('others shown', saved.types.filter((t) => t.shown).length, 5);

        // add type with empty name → error next to it; focus moves there
        await go('/tipos');
        btn('Adicionar tipo')?.click();
        await wait(100);
        eq('7 cards', cards().length, 7);
        eq('new shown', sw(6)?.getAttribute('aria-checked'), 'true');
        eq('focus new name', document.activeElement === cards()[6]?.querySelector('input'), true);
        await save();
        eq('empty name err', errs(), ['Dê um nome a este tipo.']);
        eq('err invalid', cards()[6]?.querySelector('input')?.getAttribute('aria-invalid'), 'true');
        eq('not saved', s.getColaborarPage().types.length, 6);

        // escaping: label typed as html stays text
        setVal(`#${cards()[6].querySelector('input').id}`, '<img src=x onerror="window.__xss=1">');
        await save();
        const t5 = s.getColaborarPage().types[6]; // new types go last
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
        // Six shown types = the multi-select list; four or fewer = cards.
        const boxes = () => [...document.querySelectorAll('main .msel input[type=checkbox]')];
        const cards = () => [...document.querySelectorAll('main .tiles .tile')];
        const box = (id) => document.querySelector(`main .msel input[data-tid="${id}"]`);
        const card = (id) => document.querySelector(`main .tile[data-tid="${id}"]`);
        const errs = () => [...document.querySelectorAll('main .err')].map(txt);
        const pix = () => document.querySelector('main .pix-note');
        const consent = () => document.querySelector('#c-consent');
        const picks = () => [...document.querySelectorAll('main .msel-picks .cchip')].map((c) => c.dataset.tid);
        const only = (ids) => ({ ...s.getColaborarPage(), types: s.getColaborarPage().types.map((t) => ({ ...t, shown: ids.includes(t.id) })) });
        await go('#/colaborar');
        eq('h1', txt(document.querySelector('main h1')), 'Como posso colaborar');
        eq('intro', txt(document.querySelector('main .colab-intro')), 'Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.');
        await go('#/colaborar/oferta/x');
        eq('dropdown for 6 types', [boxes().length, cards().length], [6, 0]);
        eq('none checked', boxes().every((t) => !t.checked), true);
        eq('panel closed', document.querySelector('main .msel-panel')?.hidden, true);
        eq('pix hidden', pix()?.hidden, true);
        eq('labels', [...document.querySelectorAll('main .field label')].map(txt), ['Outro / observações (opcional)', 'Seu nome', 'Telefone', 'E-mail (opcional)']);
        eq('no note field', !!document.querySelector('#c-note'), false);
        eq('other is single line', document.querySelector('#c-other')?.tagName, 'INPUT');
        eq('other sits right below the types', document.querySelector('main fieldset.colab-types #c-other') !== null, true);
        eq('tel inputmode', document.querySelector('#c-phone')?.inputMode, 'tel');
        eq('email type', document.querySelector('#c-email')?.type, 'email');
        eq('phone help', txt(document.querySelector('#c-phone-help')), 'Número de fora do Brasil? Comece com +'); // §2 Telefone: one helper line
        eq('term href', document.querySelector('main a.sf-term')?.getAttribute('href'), '#/termo');
        eq('consent text', [txt(consent()?.closest('label')).includes('versão'), txt(consent()?.closest('label')?.querySelector('a.sf-term'))], [false, 'termo de privacidade']);
        eq('consent visible', (consent()?.closest('label')?.getBoundingClientRect().height ?? 0) >= 48, true);
        // every text field carries a leading icon (catalog rule)
        eq('icons', [...document.querySelectorAll('main .field input.input')].map((i) => !!i.closest('.adorn')?.querySelector(':scope > svg.ico')), [true, true, true, true]);

        // dropdown: open, Escape closes, several picks, chips, summary, pix follows "dinheiro"
        const btnSel = document.querySelector('#c-types-btn');
        btnSel.click(); await wait(50);
        eq('opens', [document.querySelector('main .msel-panel')?.hidden, btnSel.getAttribute('aria-expanded')], [false, 'true']);
        btnSel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(50);
        eq('escape closes', [document.querySelector('main .msel-panel')?.hidden, btnSel.getAttribute('aria-expanded')], [true, 'false']);
        box('cesta').click(); await wait(50);
        eq('summary 1', txt(document.querySelector('main .msel-text')), '1 tipo escolhido');
        eq('pix still hidden', pix()?.hidden, true);
        box('dinheiro').click(); await wait(50);
        eq('two checked', boxes().filter((t) => t.checked).length, 2);
        eq('summary 2', txt(document.querySelector('main .msel-text')), '2 tipos escolhidos');
        eq('chips in pick order', picks(), ['cesta', 'dinheiro']);
        eq('pix shown (money among several)', pix()?.hidden, false);
        eq('pix text', txt(pix()?.querySelector('.pix-text')).startsWith('Chave Pix'), true);
        document.querySelector('main .msel-picks .cchip[data-tid="dinheiro"] button').click(); await wait(50);
        eq('chip removal unchecks', [box('dinheiro').checked, picks()], [false, ['cesta']]);
        eq('pix hidden again', pix()?.hidden, true);

        // nothing picked and "Outro" empty: blocked, one either-or message, focus on the picker
        const pg = s.getColaborarPage();
        await go('#/colaborar/oferta/x');
        btn('Enviar oferta')?.click(); await wait(100);
        const either = 'Escolha um tipo de ajuda ou escreva em “Outro / observações”.';
        eq('all errs', errs(), [either, 'Escreva seu nome.', 'Escreva um telefone com DDD.', 'Para enviar, aceite o termo.']);
        eq('summary', !!document.querySelector('main [role=alert]'), true);
        eq('focus picker', document.activeElement === document.querySelector('#c-types-btn'), true);
        eq('nothing stored', s.getOffers().length, 6);
        // whitespace-only "Outro" still counts as empty
        setVal('#c-other', '   ');
        btn('Enviar oferta')?.click(); await wait(100);
        eq('blank other still blocked', errs()[0], either);

        // "Outro" alone is enough
        await go('#/colaborar/oferta/x');
        setVal('#c-other', 'Posso doar livros');
        setVal('#c-name', 'Livia Prado');
        setVal('#c-phone', '(61) 9 9444-1234');
        consent().click();
        btn('Enviar oferta')?.click(); await wait(150);
        eq('other alone sends', txt(document.querySelector('main h1')), 'Obrigado, Livia!');
        const lo = s.getOffers().at(-1);
        eq('other alone stored', [lo.typeIds, lo.other, lo.note], [[], 'Posso doar livros', '']);
        eq('admin list shows other', (await (async () => { await go('#/admin/ofertas'); return txt(document.querySelector('.main .tbl tbody tr')); })()).includes('Posso doar livros'), true);

        // bad e-mail + short phone, kept values
        await go('#/colaborar/oferta/x');
        box('cesta').click();
        setVal('#c-name', 'Maria Souza');
        setVal('#c-phone', '9999-1234');
        setVal('#c-email', 'maria@');
        btn('Enviar oferta')?.click(); await wait(100);
        eq('two errs', errs(), ['Escreva um telefone com DDD.', 'Confira o e-mail.', 'Para enviar, aceite o termo.']);
        eq('focus phone', document.activeElement?.id, 'c-phone');
        eq('kept name', document.querySelector('#c-name')?.value, 'Maria Souza');
        eq('kept pick', box('cesta')?.checked, true);
        eq('phone invalid', document.querySelector('#c-phone')?.getAttribute('aria-invalid'), 'true');

        // two types + other, empty e-mail; success
        box('formacao').click();
        setVal('#c-phone', '(61) 9 9555-1234');
        setVal('#c-email', '');
        setVal('#c-other', 'Duas cestas no sábado');
        consent().click();
        btn('Enviar oferta')?.click(); await wait(150);
        eq('thanks', txt(document.querySelector('main h1')), 'Obrigado, Maria!');
        eq('thanks focus', document.activeElement === document.querySelector('main h1'), true);
        const body = txt(document.querySelector('main'));
        eq('types shown', body.includes('Cesta básica, Formação'), true);
        eq('next', body.includes('A equipe vai ligar ou mandar mensagem para combinar.'), true);
        eq('no phone on screen', body.includes('9555'), false);
        const o = s.getOffers().at(-1);
        eq('stored', [o.name, o.typeIds, o.email, o.other, o.consentVersion, o.status], ['Maria Souza', ['cesta', 'formacao'], '', 'Duas cestas no sábado', '2026-11', 'nova']);
        eq('count', s.getOffers().length, 8);
        eq('new count', s.newOfferCount(), 4);

        // outra oferta resets
        btn('Fazer outra oferta')?.click(); await wait(100);
        eq('reset name', document.querySelector('#c-name')?.value, '');
        eq('reset picks', boxes().every((t) => !t.checked), true);
        eq('reset other', document.querySelector('#c-other')?.value, '');
        eq('reset consent', consent()?.checked, false);

        // admin list: newest first, shows both types; filter by one of them finds it
        await go('#/admin/ofertas');
        const row = txt(document.querySelector('.main .tbl tbody tr'));
        eq('admin first', row.includes('Maria Souza') && row.includes('Cesta básica, Formação'), true);
        eq('badge', txt(document.querySelector('.side .nav-i[href="#/admin/ofertas"] .badge')), '4');

        // up to four shown types = cards that toggle (multi), no dropdown
        s.saveColaborarPage(only(['dinheiro', 'cesta', 'alimentos', 'servico']));
        await go('#/colaborar/oferta/x');
        eq('cards for 4', [cards().length, boxes().length], [4, 0]);
        eq('card text', [txt(cards()[0].querySelector('strong')), txt(cards()[0].querySelector('small'))], ['Doação em dinheiro', 'Pix ou depósito, qualquer valor.']);
        eq('none pressed', cards().every((c) => c.getAttribute('aria-pressed') === 'false'), true);
        card('cesta').click(); card('servico').click(); await wait(50);
        eq('two pressed', cards().map((c) => c.getAttribute('aria-pressed')), ['false', 'true', 'false', 'true']);
        eq('pix hidden', pix()?.hidden, true);
        card('dinheiro').click(); await wait(50);
        eq('pix for card', pix()?.hidden, false);
        card('cesta').click(); await wait(50);
        eq('toggle off', card('cesta').getAttribute('aria-pressed'), 'false');
        btn('Enviar oferta')?.click(); await wait(100);
        eq('a pressed card satisfies the type rule', errs()[0], 'Escreva seu nome.');
        card('dinheiro').click(); card('servico').click(); await wait(50);
        btn('Enviar oferta')?.click(); await wait(100);
        eq('unpressing the last card blocks again', errs()[0], 'Escolha um tipo de ajuda ou escreva em “Outro / observações”.');
        eq('focus first card', document.activeElement === cards()[0], true);
        // preset from the /oferta/:tipo route
        await go('#/colaborar/oferta/cesta');
        eq('preset', card('cesta')?.getAttribute('aria-pressed'), 'true');

        // five shown types = dropdown again
        s.saveColaborarPage(only(['dinheiro', 'cesta', 'alimentos', 'servico', 'formacao']));
        await go('#/colaborar/oferta/x');
        eq('dropdown for 5', [boxes().length, cards().length], [5, 0]);
        // no type shown at all: only "Outro / observações"
        s.saveColaborarPage(only([]));
        await go('#/colaborar/oferta/x');
        eq('no types', [boxes().length, cards().length, !!document.querySelector('#c-other')], [0, 0, true]);

        // admin edits reach the page: intro, empty pix
        s.saveColaborarPage({ ...pg, intro: 'Ajude o PROAME.', pix: '  ' });
        await go('#/colaborar');
        eq('intro edited', txt(document.querySelector('main .colab-intro')), 'Ajude o PROAME.');
        box('dinheiro').click(); await wait(50);
        eq('empty pix hidden', pix()?.hidden, true);

        // escaping
        s.saveColaborarPage(pg);
        await go('#/colaborar/oferta/x');
        box('servico').click();
        setVal('#c-name', '<img src=x onerror="window.__xss=1"> Ana');
        setVal('#c-other', '<img src=y>');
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
