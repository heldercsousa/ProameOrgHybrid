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

  return { section, failures: [`unknown section "${section}"`] };
}
