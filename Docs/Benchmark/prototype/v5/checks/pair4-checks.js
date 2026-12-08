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
        eq('seed type ids', types.map((t) => t.id), ['dinheiro', 'cesta', 'servico', 'formacao']);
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
        eq('shownTypes', m.shownTypes(hidden).map((t) => t.id), ['dinheiro', 'cesta', 'servico']);

        // labels and helpers
        eq('typeLabel', m.typeLabel(offers[2], hidden), 'Formação (aulas, oficinas)');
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
        eq('row tipo', txt(r0?.querySelector('[data-k="Tipo"]')), 'Formação (aulas, oficinas)');
        eq('row enviada', txt(r0?.querySelector('[data-k="Enviada em"]')), '4 de dezembro de 2026');
        eq('row chip', txt(r0?.querySelector('[data-k="Situação"] .chip')), 'Nova');
        const open = r0?.querySelector('a.btn');
        eq('abrir href', open?.getAttribute('href'), '#/admin/ofertas/OF-2026-0006');
        eq('abrir label', open?.getAttribute('aria-label'), 'Abrir oferta de Lúcia Helena Prado');
        eq('count', status(), '6 ofertas');
        eq('chip labels', ['', 'nova', 'contato', 'combinada', 'encerrada'].map((v) => txt(chip(v))), ['Todas 6', 'Nova 2', 'Em contato 2', 'Combinada 1', 'Encerrada 1']);
        eq('tipo options', [...document.querySelectorAll('#f-tipo option')].map((o) => o.textContent), ['Todos os tipos', 'Doação em dinheiro', 'Cesta básica', 'Mão de obra ou serviço', 'Formação (aulas, oficinas)']);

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
        eq('hidden option label', opt?.textContent, 'Formação (aulas, oficinas) (oculto)');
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

  return { section, failures: [`unknown section "${section}"`] };
}
