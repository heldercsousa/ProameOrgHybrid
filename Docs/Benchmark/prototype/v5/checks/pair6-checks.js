// Pair 6 check harness for Playwright MCP `browser_run_code_unsafe` (same shape as pair5-checks.js).
// One function expression; `?checks=<section>` selects. Every section starts from the seed (?reset=1).
//   ?checks=data6&hoje=2026-12-05            Task 2: admin-rules.js, store admins + session
//   ?checks=login&hoje=...                   Task 3: sign-in page, gate, Sair
//   ?checks=hoje&hoje=...                    Task 4: admin Hoje
//   ?checks=config&hoje=...                  Task 5: Configurações
//   ?checks=admins&hoje=...                  Task 5: Administradores
//   ?checks=publico6&hoje=...                Task 6: Acessibilidade, Termo
// Returns { section, failures: string[] }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  // ---------- section: data6 ----------
  if (section === 'data6') {
    return await page.evaluate(async () => {
      const failures = [];
      const eq = (label, got, want) => {
        const g = JSON.stringify(got); const w = JSON.stringify(want);
        if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
      };
      try {
        const m = await import('/v5/js/admin-rules.js');
        const s = await import('/v5/js/store.js');
        s.resetToSeed();

        // seed admins
        const admins = s.getAdmins();
        eq('seed admins', admins.map((a) => [a.id, a.name, a.email]), [['adm-1', 'Maria Aparecida', 'maria@proame.org'], ['adm-2', 'João Pedro', 'joao@proame.org']]);

        // validateAdmin
        let v = m.validateAdmin({ name: ' ', email: '' }, admins);
        eq('empty ok', v.ok, false);
        eq('empty errors', v.errors, { name: 'Informe o nome.', email: 'Informe o e-mail.' });
        v = m.validateAdmin({ name: 'Ana', email: 'ana@' }, admins);
        eq('bad email', v.errors.email, 'Use um e-mail válido, como nome@exemplo.org.');
        v = m.validateAdmin({ name: 'Ana', email: '  MARIA@Proame.org ' }, admins);
        eq('duplicate case/space', v.errors.email, 'Já existe um administrador com este e-mail.');
        v = m.validateAdmin({ id: 'adm-1', name: 'Maria A.', email: 'maria@proame.org' }, admins);
        eq('edit self ok', v.ok, true);
        v = m.validateAdmin({ name: ' Ana Lúcia ', email: ' ana@proame.org ' }, admins);
        eq('valid trimmed', [v.ok, v.value], [true, { name: 'Ana Lúcia', email: 'ana@proame.org' }]);
        eq('find by email', m.findAdminByEmail(admins, ' Joao@PROAME.org')?.id, 'adm-2');
        eq('find empty', m.findAdminByEmail(admins, '  '), null);

        // validateSettings
        const st = (x) => m.validateSettings({ editalMaxMb: x }).ok;
        eq('settings 0/1/50/51/2.5/abc/""/"12"', [st(0), st(1), st(50), st(51), st(2.5), st('abc'), st(''), st('12')], [false, true, true, false, false, false, false, true]);
        eq('settings msg', m.validateSettings({ editalMaxMb: 0 }).errors.editalMaxMb, 'Use um número inteiro de 1 a 50.');
        eq('settings value', m.validateSettings({ editalMaxMb: ' 12 ' }).value, { editalMaxMb: 12 });

        // todayTasks on the seed
        const ctx = (todayIso) => ({ signups: s.getSignups(), offers: s.getOffers(), editais: s.getEditais(), projects: s.getProjects(), todayIso, countFn: s.signupCount });
        let rows = m.todayTasks(ctx('2026-12-05'));
        eq('12-05 kinds', rows.map((r) => r.kind), ['inscricoes', 'ofertas', 'editais']);
        eq('12-05 texts', rows.map((r) => r.text), ['3 inscrições novas para revisar', '2 ofertas de ajuda sem resposta', '1 documento em rascunho']);
        eq('12-05 warn', rows.map((r) => r.warn), [true, true, false]);
        eq('12-05 hrefs', rows.map((r) => r.href), ['#/admin/inscricoes?situacao=nova', '#/admin/ofertas?situacao=nova', '#/admin/editais']);
        eq('12-05 labels', rows.map((r) => r.label), ['Revisar', 'Responder', 'Abrir documentos']);
        rows = m.todayTasks(ctx('2026-12-15'));
        const prazo = rows.find((r) => r.kind === 'prazo');
        const left = 20 - s.signupCount('bale');
        eq('12-15 prazo', prazo && [prazo.text, prazo.sub, prazo.href, prazo.label, prazo.warn], ['Inscrições de Balé infantil terminam em 20/12', `${left} ${left === 1 ? 'vaga restante' : 'vagas restantes'}.`, '#/admin/projetos/bale', 'Ver projeto', false]);
        eq('12-15 one prazo', rows.filter((r) => r.kind === 'prazo').length, 1);

        // singular + empty
        const one = m.todayTasks({ signups: [{ status: 'nova' }], offers: [{ status: 'nova' }], editais: [{ status: 'draft' }, { status: 'published' }], projects: [], todayIso: '2026-12-05', countFn: () => 0 });
        eq('singular', one.map((r) => r.text), ['1 inscrição nova para revisar', '1 oferta de ajuda sem resposta', '1 documento em rascunho']);
        const two = m.todayTasks({ signups: [], offers: [], editais: [{ status: 'draft' }, { status: 'draft' }], projects: [], todayIso: '2026-12-05', countFn: () => 0 });
        eq('plural editais', two.map((r) => r.text), ['2 documentos em rascunho']);
        eq('empty', m.todayTasks({ signups: [], offers: [], editais: [], projects: [], todayIso: '2026-12-05', countFn: () => 0 }), []);

        // deadline window edges (open project, no vacancy limit)
        const base = s.getProjects().find((p) => p.id === 'futsal');
        const mk = (deadline) => ({ ...base, id: 'x', title: 'Teste', signup: { ...base.signup, vacancies: null, deadline } });
        const pz = (deadline) => m.todayTasks({ signups: [], offers: [], editais: [], projects: [mk(deadline)], todayIso: '2026-12-05', countFn: () => 0 }).map((r) => r.sub);
        eq('day 0 in', pz('2026-12-05'), ['Sem limite de vagas.']);
        eq('day 7 in', pz('2026-12-12'), ['Sem limite de vagas.']);
        eq('day 8 out', pz('2026-12-13'), []);
        eq('past out', pz('2026-12-04'), []);

        // meters
        const meters = m.vacancyMeters(s.getProjects(), '2026-12-05', s.signupCount);
        eq('meters', meters.map((x) => [x.id, x.vacancies]), [['bale', 20]]);
        eq('meter taken', meters[0]?.taken, s.signupCount('bale'));

        // safeReturn
        eq('safeReturn ok', [m.safeReturn('#/admin/x'), m.safeReturn('#/admin/inscricoes?situacao=nova')], ['#/admin/x', '#/admin/inscricoes?situacao=nova']);
        eq('safeReturn rejects', ['#/inicio', 'javascript:alert(1)', '//x', '#/admin/entrar', '#/admin/entrar?volta=x', null, '#/admin/<x>'].map(m.safeReturn), [null, null, null, null, null, null, null]);

        // admins store
        const a = s.addAdmin({ name: 'Ana', email: 'ana@proame.org' });
        eq('add id', (a?.id ?? s.getAdmins().at(-1).id), 'adm-3');
        s.removeAdmin('adm-3');
        eq('removed', s.getAdmins().map((x) => x.id), ['adm-1', 'adm-2']);
        localStorage.setItem('proame-v5-admins', '{broken');
        eq('corrupt → seed', s.getAdmins().map((x) => x.id), ['adm-1', 'adm-2']);
        localStorage.setItem('proame-v5-admins', JSON.stringify([{ id: 'adm-1' }]));
        eq('invalid shape → seed', s.getAdmins().length, 2);
        s.resetToSeed();

        // session round trip
        s.signOut();
        eq('no session', s.getSession(), null);
        s.signIn('adm-2');
        eq('signed in', s.getSession()?.name, 'João Pedro');
        s.signIn('adm-9');
        eq('missing admin → null', s.getSession(), null);
        s.signOut();
        eq('signed out', s.getSession(), null);
        s.resetToSeed();
      } catch (e) { failures.push('exception: ' + e.message); }
      return { section: 'data6', failures };
    });
  }

  // ---------- section: login ----------
  if (section === 'login') {
    const failures = [];
    const eq = (label, got, want) => {
      const g = JSON.stringify(got); const w = JSON.stringify(want);
      if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
    };
    const nav = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(250); };
    const state = () => page.evaluate(() => ({
      hash: location.hash,
      h1: document.querySelector('h1')?.textContent.trim() ?? null,
      focus: document.activeElement?.id || document.activeElement?.tagName,
      adm: !!document.querySelector('.shell.adm'),
      alert: document.querySelector('[role="alert"]')?.textContent.trim() ?? null,
    }));
    try {
      // no login needed: a signed-out visitor opens admin pages directly
      await nav('#/admin/hoje');
      let st = await state();
      eq('admin open without login', [st.hash, st.adm], ['#/admin/hoje', true]);

      // the sample sign-in page, signed out
      await page.evaluate(() => sessionStorage.clear());
      await nav('#/admin/entrar');
      st = await state();
      eq('entrar h1', st.h1, 'Entrar');
      eq('h1 focused', st.focus, 'H1');
      eq('no admin chrome', st.adm, false);
      eq('auth fields', await page.evaluate(() => [...document.querySelectorAll('.auth-card input')].map((i) => [i.type, i.autocomplete, document.querySelector(`label[for="${i.id}"]`)?.textContent])),
        [['email', 'username', 'E-mail'], ['password', 'current-password', 'Senha']]);
      eq('back link', await page.evaluate(() => document.querySelector('.auth-back')?.getAttribute('href')), '#/inicio');

      // demo credentials start filled (prototype only)
      eq('prefilled', [await page.inputValue('#l-mail'), await page.inputValue('#l-pw')], ['maria@proame.org', 'prototipo']);

      // empty submit
      await page.fill('#l-mail', '');
      await page.fill('#l-pw', '');
      await page.click('.auth-card button[type="submit"]');
      st = await state();
      eq('empty summary', st.alert, 'Faltam corrigir 2 itens.');
      eq('empty field errors', await page.evaluate(() => [...document.querySelectorAll('.auth-card .err')].map((e) => e.textContent.trim())), ['Informe seu e-mail.', 'Informe sua senha.']);
      eq('empty focus', st.focus, 'l-mail');
      eq('aria-invalid', await page.evaluate(() => document.getElementById('l-mail').getAttribute('aria-describedby')), 'l-mail-err');

      // unknown e-mail (typed markup stays text)
      await page.fill('#l-mail', '<img src=x onerror="window.__pwn=1">');
      await page.fill('#l-pw', 'x');
      await page.click('.auth-card button[type="submit"]');
      st = await state();
      eq('wrong alert', st.alert, 'E-mail ou senha incorretos.');
      eq('wrong focus', st.focus, 'l-mail');
      eq('markup kept as text', await page.evaluate(() => [document.getElementById('l-mail').value, window.__pwn ?? null, document.querySelectorAll('main img').length]), ['<img src=x onerror="window.__pwn=1">', null, 0]);
      eq('password cleared', await page.inputValue('#l-pw'), '');
      eq('still signed out', await page.evaluate(() => sessionStorage.length), 0);

      // valid sign-in lands on volta (case/space-insensitive e-mail)
      await nav('#/admin/entrar?volta=%23%2Fadmin%2Feditais');
      await page.fill('#l-mail', '  MARIA@proame.org ');
      await page.fill('#l-pw', 'qualquer');
      await page.click('.auth-card button[type="submit"]');
      await page.waitForTimeout(250);
      st = await state();
      eq('lands on volta', st.hash, '#/admin/editais');
      eq('admin chrome', st.adm, true);

      // signed in, the sample page still opens
      await nav('#/admin/entrar');
      eq('signed-in entrar shows', (await state()).h1, 'Entrar');
      await nav('#/admin/hoje');

      // Sair (desktop app bar)
      await page.click('.a-acts button:text-is("Sair")');
      await page.waitForTimeout(250);
      st = await state();
      eq('sair → entrar', st.hash, '#/admin/entrar');
      eq('sair toast', await page.evaluate(() => document.getElementById('snackbar').textContent.trim()), 'Você saiu.');
      await page.evaluate(() => history.back());
      await page.waitForTimeout(350);
      st = await state();
      eq('back after sair reopens admin', [st.adm, st.hash], [true, '#/admin/hoje']);

      // unsafe volta → hoje
      await nav('#/admin/entrar?volta=https%3A%2F%2Fevil.example');
      await page.fill('#l-mail', 'joao@proame.org');
      await page.fill('#l-pw', 'x');
      await page.click('.auth-card button[type="submit"]');
      await page.waitForTimeout(250);
      eq('bad volta → hoje', (await state()).hash, '#/admin/hoje');
      eq('drawer has Sair', await page.evaluate(() => !!document.querySelector('#adm-drawer .drawer-sair')), true);
      eq('ver site', await page.evaluate(() => document.querySelector('.a-acts a')?.getAttribute('href')), '#/inicio');

      // unknown hash → início
      await nav('#/nada-aqui');
      eq('unknown → inicio', (await state()).hash, '#/inicio');
      await page.evaluate(() => sessionStorage.clear());
    } catch (e) { failures.push('exception: ' + e.message); }
    return { section: 'login', failures };
  }

  // ---------- section: hoje ----------
  if (section === 'hoje') {
    const failures = [];
    const eq = (label, got, want) => {
      const g = JSON.stringify(got); const w = JSON.stringify(want);
      if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
    };
    const base = 'http://127.0.0.1:8765/v5/?reset=1&checks=hoje';
    const read = () => page.evaluate(() => ({
      hash: location.hash,
      h1: document.querySelector('h1')?.textContent.trim() ?? null,
      date: document.querySelector('.hoje-date')?.textContent ?? null,
      rows: [...document.querySelectorAll('.tasks li')].map((li) => [li.dataset.kind, li.querySelector('strong').textContent, li.querySelector('.txt span').textContent, li.querySelector('a').getAttribute('href'), li.querySelector('a').textContent]),
      empty: document.querySelector('.hoje-empty')?.textContent ?? null,
      meters: [...document.querySelectorAll('[role="meter"]')].map((m) => [document.getElementById(m.getAttribute('aria-labelledby'))?.textContent, m.getAttribute('aria-valuenow'), m.getAttribute('aria-valuemax'), m.closest('.meter').querySelector('.meter-txt span').textContent]),
      imgs: document.querySelectorAll('main img').length,
      cur: document.querySelector('[aria-current="page"]')?.textContent.trim() ?? null,
      novo: document.querySelector('.main-top a.btn--filled')?.getAttribute('href') ?? null,
    }));
    try {
      await page.goto(`${base}&hoje=2026-12-05#/admin/hoje`);
      await page.waitForTimeout(500);
      let st = await read();
      eq('h1', st.h1, 'Hoje');
      eq('date line', st.date, 'Sábado, 5 de dezembro');
      eq('seed rows', st.rows, [
        ['inscricoes', '3 inscrições novas para revisar', 'Confira os dados e mude a situação.', '#/admin/inscricoes?situacao=nova', 'Revisar'],
        ['ofertas', '2 ofertas de ajuda sem resposta', 'Quem quer ajudar espera um retorno.', '#/admin/ofertas?situacao=nova', 'Responder'],
        ['editais', '1 documento em rascunho', 'Rascunhos não aparecem em Transparência.', '#/admin/editais', 'Abrir documentos'],
      ]);
      eq('meters', st.meters, [['Balé infantil', '12', '20', '12 de 20']]);
      eq('nav current', st.cur, 'Hoje');
      eq('novo href', st.novo, '#/admin/projetos/novo');
      await page.click('.main-top a.btn--filled');
      await page.waitForTimeout(300);
      eq('novo → editor', await page.evaluate(() => location.hash), '#/admin/projetos/novo');

      // deadline row inside the window
      await page.goto(`${base}&hoje=2026-12-15#/admin/hoje`);
      await page.waitForTimeout(500);
      st = await read();
      eq('deadline row', st.rows[3], ['prazo', 'Inscrições de Balé infantil terminam em 20/12', '8 vagas restantes.', '#/admin/projetos/bale', 'Ver projeto']);

      // store changes redraw the rows
      await page.goto(`${base}&hoje=2026-12-05#/admin/hoje`);
      await page.waitForTimeout(500);
      await page.evaluate(async () => {
        const s = await import('/v5/js/store.js');
        for (const x of s.getSignups().filter((y) => y.status === 'nova')) s.updateSignup(x.protocol, { status: 'aprovada' });
      });
      await page.waitForTimeout(200);
      eq('signups reviewed → row 1 gone', (await read()).rows.map((r) => r[0]), ['ofertas', 'editais']);
      await page.evaluate(async () => {
        const s = await import('/v5/js/store.js');
        s.saveEditais(s.getEditais().map((e) => (e.status === 'draft' ? { ...e, status: 'published', publishedOn: '2026-12-05' } : e)));
      });
      await page.waitForTimeout(200);
      eq('edital published → row gone', (await read()).rows.map((r) => r[0]), ['ofertas']);
      await page.evaluate(async () => {
        const s = await import('/v5/js/store.js');
        for (const o of s.getOffers().filter((y) => y.status === 'nova')) s.updateOffer(o.id, { status: 'contato' });
      });
      await page.waitForTimeout(200);
      st = await read();
      eq('all cleared → empty', [st.rows.length, st.empty], [0, 'Tudo em dia. Nada para fazer agora.']);

      // markup in a title stays text
      await page.evaluate(async () => {
        const s = await import('/v5/js/store.js');
        const p = s.getProjects().find((x) => x.id === 'bale');
        s.saveProject({ ...p, title: '<img src=x onerror="window.__xss=1">Balé' });
      });
      await page.waitForTimeout(200);
      st = await read();
      eq('title as text', [st.meters[0]?.[0], st.imgs, await page.evaluate(() => window.__xss ?? null)], ['<img src=x onerror="window.__xss=1">Balé', 0, null]);
    } catch (e) { failures.push('exception: ' + e.message); }
    return { section: 'hoje', failures };
  }

  const eqFor = (failures) => (label, got, want) => {
    const g = JSON.stringify(got); const w = JSON.stringify(want);
    if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
  };
  const toastText = () => page.evaluate(() => document.querySelector('#snackbar .msg')?.textContent ?? null);

  // ---------- section: config ----------
  if (section === 'config') {
    const failures = [];
    const eq = eqFor(failures);
    const base = 'http://127.0.0.1:8765/v5/?reset=1&checks=config&hoje=2026-12-05';
    const read = () => page.evaluate(async () => {
      const s = await import('/v5/js/store.js');
      const inp = document.querySelector('#cfg-max');
      return {
        h1: document.querySelector('h1')?.textContent.trim() ?? null,
        label: document.querySelector('label[for="cfg-max"]')?.textContent ?? null,
        value: inp?.value ?? null,
        invalid: inp?.getAttribute('aria-invalid') ?? null,
        err: document.querySelector('#cfg-max-err')?.textContent ?? null,
        sum: document.querySelector('.note--err[role="alert"]')?.textContent ?? null,
        focus: document.activeElement?.id ?? null,
        saved: s.getSettings().editalMaxMb,
      };
    });
    const setAndSave = async (v) => {
      await page.fill('#cfg-max', v);
      await page.click('form button[type="submit"]');
      await page.waitForTimeout(150);
    };
    try {
      await page.goto(`${base}#/admin/configuracoes`);
      await page.waitForTimeout(500);
      let st = await read();
      eq('h1', st.h1, 'Configurações');
      eq('label', st.label, 'Tamanho máximo do PDF do documento (MB)');
      eq('seed value', st.value, '10');
      eq('nav current', await page.evaluate(() => document.querySelector('[aria-current="page"]')?.textContent.trim()), 'Configurações');
      for (const bad of ['', '0', '51', '2,5', 'abc']) {
        await setAndSave(bad);
        st = await read();
        eq(`"${bad}" rejected`, [st.invalid, st.err, st.sum, st.focus, st.saved], ['true', 'Use um número inteiro de 1 a 50.', 'Falta corrigir 1 item.', 'cfg-max', 10]);
      }
      await setAndSave('1');
      st = await read();
      eq('1 saved', [st.invalid, st.err, st.sum, st.saved, st.value], [null, null, null, 1, '1']);
      eq('saved toast', await toastText(), 'Configurações salvas.');

      // the editais upload follows the new cap
      const upload = async () => {
        await page.goto(`${base.replace('reset=1&', '')}#/admin/editais`);
        await page.waitForTimeout(500);
        await page.click('main .btn--filled');
        await page.waitForTimeout(300);
        await page.evaluate(() => {
          const inp = document.querySelector('[role="dialog"] input[type="file"]');
          const dt = new DataTransfer();
          dt.items.add(new File([new Uint8Array(2 * 1024 * 1024)], 'grande.pdf', { type: 'application/pdf' }));
          inp.files = dt.files;
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        });
        await page.waitForTimeout(200);
        return page.evaluate(() => document.querySelector('[role="dialog"] .err')?.textContent.trim() ?? null);
      };
      eq('2 MB over 1 MB cap', await upload(), 'O arquivo tem 2 MB. Escolha um PDF de até 1 MB.');
      await page.keyboard.press('Escape');
      await page.goto(`${base.replace('reset=1&', '')}#/admin/configuracoes`);
      await page.waitForTimeout(500);
      eq('cap persisted', (await read()).value, '1');
      await setAndSave('10');
      eq('2 MB under 10 MB cap', await upload(), null);
    } catch (e) { failures.push('exception: ' + e.message); }
    return { section: 'config', failures };
  }

  // ---------- section: admins ----------
  if (section === 'admins') {
    const failures = [];
    const eq = eqFor(failures);
    const read = () => page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.trim() ?? null,
      rows: [...document.querySelectorAll('.adm-rows li')].map((li) => [li.querySelector('strong').textContent, li.querySelector('.txt .muted').textContent, li.querySelector('.chip')?.textContent ?? null, li.querySelector('button')?.getAttribute('aria-label') ?? null]),
      errs: [...document.querySelectorAll('.adm-form .err')].map((e) => [e.id, e.textContent]),
      sum: document.querySelector('.adm-form .note--err')?.textContent ?? null,
      focus: document.activeElement?.id ?? null,
      imgs: document.querySelectorAll('main img').length,
    }));
    const submit = async (name, email) => {
      await page.fill('#adm-name', name);
      await page.fill('#adm-mail', email);
      await page.click('.adm-form button[type="submit"]');
      await page.waitForTimeout(150);
    };
    try {
      await page.goto('http://127.0.0.1:8765/v5/?reset=1&checks=admins&hoje=2026-12-05#/admin/administradores');
      await page.waitForTimeout(500);
      let st = await read();
      eq('h1', st.h1, 'Administradores');
      eq('seed rows', st.rows, [
        ['Maria Aparecida', 'maria@proame.org', 'Você', null],
        ['João Pedro', 'joao@proame.org', null, 'Remover João Pedro'],
      ]);
      await submit('', 'nao-e-email');
      st = await read();
      eq('two errors', [st.errs, st.sum, st.focus], [[['adm-name-err', 'Informe o nome.'], ['adm-mail-err', 'Use um e-mail válido, como nome@exemplo.org.']], 'Faltam corrigir 2 itens.', 'adm-name']);
      eq('kept email draft', await page.inputValue('#adm-mail'), 'nao-e-email');
      await submit('Ana Lúcia', 'MARIA@proame.org ');
      st = await read();
      eq('duplicate', [st.errs, st.focus, st.rows.length], [[['adm-mail-err', 'Já existe um administrador com este e-mail.']], 'adm-mail', 2]);
      await submit('Ana Lúcia', 'ana@proame.org');
      st = await read();
      eq('added', [st.rows[2], st.errs, st.sum], [['Ana Lúcia', 'ana@proame.org', null, 'Remover Ana Lúcia'], [], null]);
      eq('form cleared', [await page.inputValue('#adm-name'), await page.inputValue('#adm-mail')], ['', '']);
      eq('add toast', await toastText(), 'Ana Lúcia foi adicionado(a).');

      // remove: cancel keeps, confirm removes
      await page.click('button[aria-label="Remover João Pedro"]');
      await page.waitForTimeout(300);
      eq('dialog title', await page.evaluate(() => document.querySelector('[role="dialog"] h2')?.textContent.trim() ?? null), 'Remover João Pedro?');
      await page.click('[role="dialog"] button:has-text("Cancelar")');
      await page.waitForTimeout(300);
      eq('cancel keeps', (await read()).rows.map((r) => r[0]), ['Maria Aparecida', 'João Pedro', 'Ana Lúcia']);
      await page.click('button[aria-label="Remover João Pedro"]');
      await page.waitForTimeout(300);
      await page.click('[role="dialog"] button:has-text("Remover")');
      await page.waitForTimeout(300);
      eq('confirm removes', (await read()).rows.map((r) => r[0]), ['Maria Aparecida', 'Ana Lúcia']);
      eq('remove toast', await toastText(), 'João Pedro foi removido(a).');
      eq('store', await page.evaluate(async () => (await import('/v5/js/store.js')).getAdmins().map((a) => a.email)), ['maria@proame.org', 'ana@proame.org']);

      // markup in a name stays text
      await submit('<img src=x onerror="window.__xss=1">Zé', 'ze@proame.org');
      st = await read();
      eq('name as text', [st.rows[2]?.[0], st.imgs, await page.evaluate(() => window.__xss ?? null)], ['<img src=x onerror="window.__xss=1">Zé', 0, null]);
    } catch (e) { failures.push('exception: ' + e.message); }
    return { section: 'admins', failures };
  }

  // ---------- section: publico6 ----------
  if (section === 'publico6') {
    const failures = [];
    const eq = eqFor(failures);
    const base = 'http://127.0.0.1:8765/v5/?reset=1&checks=publico6&hoje=2026-12-05';
    const open = async (h) => { await page.goto(`${base.replace('reset=1&', '')}${h}`); await page.waitForTimeout(400); };
    try {
      await page.goto(`${base}#/acessibilidade`);
      await page.waitForTimeout(500);
      let st = await page.evaluate(() => ({
        h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
        h2: [...document.querySelectorAll('main h2')].map((h) => h.textContent.trim()),
        cur: document.querySelector('footer [aria-current="page"]')?.textContent.trim() ?? null,
        mail: document.querySelector('main a[href^="mailto:"]')?.getAttribute('href') ?? null,
        items: document.querySelectorAll('main .a11y-list li').length,
      }));
      eq('a11y headings', [st.h1, st.h2], [['Acessibilidade'], ['Nosso compromisso', 'O que o site oferece', 'Encontrou uma barreira?']]);
      eq('a11y has no footer links', st.cur, null);
      eq('a11y mail + list', [st.mail, st.items], ['mailto:contato@proame.org', 6]);

      await open('#/termo');
      st = await page.evaluate(() => ({
        h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
        h2: [...document.querySelectorAll('main h2')].map((h) => h.textContent.trim()),
        ver: document.querySelector('main p.muted')?.textContent.trim() ?? null,
        note: document.querySelector('main .note[role="note"]')?.textContent.trim() ?? null,
        cur: document.querySelector('footer [aria-current="page"]')?.textContent.trim() ?? null,
        a11y: document.querySelector('main a[href="#/acessibilidade"]')?.textContent.trim() ?? null,
      }));
      eq('termo headings', [st.h1, st.h2], [['Termo de privacidade'], ['Quais dados pedimos', 'Para que usamos', 'Quem vê seus dados', 'Por quanto tempo guardamos', 'Seus direitos', 'Como pedir']]);
      eq('termo: no version line, notice', [st.ver, st.note], [null, 'Texto provisório. A versão final será escrita pela PROAME com apoio jurídico.']);
      eq('termo: no footer links, link to the accessibility statement', [st.cur, st.a11y], [null, 'Declaração de acessibilidade']);

      // consent links still point at the termo
      await open('#/colaborar/oferta/x');
      eq('colaborar termo link', await page.evaluate(() => document.querySelector('a.sf-term')?.getAttribute('href') ?? null), '#/termo');
      const insc = await page.evaluate(async () => (await fetch('/v5/js/pages/inscricao.js?' + Date.now())).text());
      eq('signup termo link', (await page.evaluate(async () => (await fetch('/v5/js/ui.js?' + Date.now())).text())).includes("a.href = '#/termo';") && insc.includes('termLink()'), true);

      // no route is left as "Em construção" (admin signed in by checks mode)
      const ids = await page.evaluate(async () => {
        const s = await import('/v5/js/store.js');
        return { p: s.getProjects()[0].id, i: s.getSignups()[0]?.protocol, o: s.getOffers()[0]?.id, pg: 'inicio' };
      });
      const routes = ['#/inicio', '#/quem-somos', '#/o-que-realizamos', '#/projetos', `#/projetos/${ids.p}`, `#/projetos/${ids.p}/inscricao`, '#/colaborar', '#/colaborar/oferta/cesta', '#/contato', '#/contato/mensagem', '#/transparencia', '#/acessibilidade', '#/termo',
        '#/admin/hoje', '#/admin/projetos', `#/admin/projetos/${ids.p}`, '#/admin/inscricoes', `#/admin/inscricoes/${ids.i}`, '#/admin/ofertas', `#/admin/ofertas/${ids.o}`,
        '#/admin/editais', '#/admin/paginas', `#/admin/paginas/${ids.pg}`, '#/admin/configuracoes', '#/admin/administradores'];
      for (const h of routes) {
        await open(h);
        const r = await page.evaluate(() => ({ stub: /Em construção/.test(document.querySelector('main')?.textContent ?? ''), h1: document.querySelectorAll('h1').length }));
        if (r.stub || r.h1 !== 1) failures.push(`${h}: stub=${r.stub} h1=${r.h1}`);
      }
    } catch (e) { failures.push('exception: ' + e.message); }
    return { section: 'publico6', failures };
  }

  return { section, failures: [`unknown section "${section}"`] };
}
