// Pair 2 check harness for Playwright MCP `browser_run_code_unsafe`.
// Load: eval(await (await page.request.get(base + '/v5/checks/pair2-checks.js')).text())
// One function expression; `?checks=<section>` selects. Every section starts from the seed (?reset=1).
//   ?checks=data2&hoje=2026-12-05   Task 1: questions.js, projects.js, store, router contract
// Returns { section, failures: string[] }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  // ---------- section: data2 ----------
  if (section === 'data2') {
    return await page.evaluate(async () => {
      const failures = [];
      const errors = [];
      const origError = console.error;
      console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };
      const eq = (label, got, want) => {
        const g = JSON.stringify(got); const w = JSON.stringify(want);
        if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
      };
      const T = '2026-12-05';
      try {
        const q = await import('/v5/js/questions.js');
        const p = await import('/v5/js/projects.js');
        const s = await import('/v5/js/store.js');
        const r = await import('/v5/js/router.js');

        // questions.js
        eq('KINDS count', q.KINDS.length, 14);
        eq('KINDS ready', q.KINDS.filter((k) => k.group === 'ready').map((k) => k.kind), ['name', 'phone', 'email', 'cpf', 'nis', 'address', 'birthdate']);
        const nq = q.newQuestion('single');
        eq('newQuestion single', [nq.kind, nq.label, nq.required, nq.options, nq.allowOther], ['single', '', false, ['Opção 1', 'Opção 2'], false]);
        eq('newQuestion phone label', q.newQuestion('phone').label, 'Telefone');
        eq('newQuestion ids differ', q.newQuestion('short').id !== q.newQuestion('short').id, true);
        const V = (kind, value, extra = {}) => q.validateAnswer({ id: 'x', kind, label: 'L', help: '', required: true, ...extra }, value, T);
        eq('phone ok', V('phone', '(61) 9 9999-0000'), null);
        eq('phone bad', V('phone', '1234'), 'Digite o telefone com DDD, só números.');
        eq('email ok', V('email', 'a@b.co'), null);
        eq('email bad', V('email', 'a@b'), 'Digite um e-mail como nome@exemplo.com.');
        eq('cpf ok', V('cpf', '529.982.247-25'), null);
        eq('cpf bad', V('cpf', '111.111.111-11'), 'Este CPF não é válido. Confira os números.');
        eq('address ok', V('address', { cep: '72400-000', street: 'Q. 1' }), null);
        eq('address bad cep', V('address', { cep: '724', street: 'Q. 1' }), 'Digite os 8 números do CEP.');
        eq('birthdate ok', V('birthdate', '2018-01-10', { minAge: 6, maxAge: 12 }), null);
        eq('birthdate age', V('birthdate', '2010-01-10', { minAge: 6, maxAge: 12 }), 'A idade aceita é de 6 a 12 anos.');
        eq('number range', V('number', 7, { min: 1, max: 5 }), 'Digite um número de 1 a 5.');
        eq('required empty', V('short', ''), 'Responda esta pergunta para continuar.');
        eq('optional empty', V('short', '', { required: false }), null);
        eq('summary single', q.summary({ kind: 'single', label: 'Turno', required: false, options: ['Manhã', 'Tarde'] }), 'Escolha uma opção · Manhã, Tarde');
        eq('summary phone req', q.summary({ kind: 'phone', label: 'Telefone', required: true }), 'Telefone · Obrigatória');

        // projects.js
        const base = { id: 'x', title: 'X', type: 'Dança', status: 'published', endDate: '', photos: [], signup: { open: true, vacancies: null, deadline: '', questions: [] } };
        const mk = (o = {}, sg = {}) => ({ ...base, ...o, signup: { ...base.signup, ...sg } });
        eq('state deadline today', p.projectState(mk({}, { deadline: '2026-12-05' }), T, 0), 'open');
        eq('state deadline past', p.projectState(mk({}, { deadline: '2026-12-04' }), T, 0), 'closed');
        eq('state signup off', p.projectState(mk({}, { open: false }), T, 0), 'closed');
        eq('state full', p.projectState(mk({}, { vacancies: 20 }), T, 20), 'full');
        eq('state 19 of 20', p.projectState(mk({}, { vacancies: 20 }), T, 19), 'open');
        eq('state past', p.projectState(mk({ endDate: '2026-12-04' }), T, 0), 'past');
        eq('state draft', p.projectState(mk({ status: 'draft' }), T, 0), 'draft');
        eq('adminChip draft', p.adminChip('draft').label, 'Rascunho');
        eq('adminChip open', p.adminChip('open').label, 'No site, inscrições abertas');
        eq('adminChip full', p.adminChip('full').label, 'No site, inscrições encerradas');
        eq('adminChip past', p.adminChip('past').label, 'No site, inscrições encerradas');
        eq('publicChip open', p.publicChip('open').label, 'Inscrições abertas');
        eq('publicChip past', p.publicChip('past').label, 'Inscrições encerradas');
        eq('publicChip full', p.publicChip('full').label, 'Vagas preenchidas');

        const msgs = (proj) => p.validateForPublish(proj).map((e) => e.message);
        const empty = mk({ title: '', type: '' }, { open: false });
        const em = msgs(empty);
        eq('publish empty has Título', em.some((m) => m.includes('Título')), true);
        eq('publish empty has Tipo', em.some((m) => m.includes('Tipo')), true);
        eq('publish empty has foto de capa', em.some((m) => m.toLowerCase().includes('foto de capa')), true);
        eq('publish cover alt', msgs(mk({ photos: [{ src: 'a.jpg', alt: '' }] }, { open: false })).includes('Descreva a foto de capa.'), true);
        eq('publish photo 2 alt', msgs(mk({ photos: [{ src: 'a.jpg', alt: 'A' }, { src: 'b.jpg', alt: ' ' }] }, { open: false })).includes('Descreva a foto 2.'), true);
        const noQ = p.validateForPublish(mk({ photos: [{ src: 'a.jpg', alt: 'A' }] }, { open: true, questions: [] }));
        eq('publish no questions', noQ.map((e) => [e.tab, e.message]), [['inscricao', 'Adicione pelo menos uma pergunta ou desligue as inscrições.']]);

        // store
        const projects = s.getProjects();
        eq('seed project count', projects.length, 5);
        const bale = projects.find((x) => x.id === 'bale');
        eq('bale publishable', p.validateForPublish(bale), []);
        eq('bale signups', s.signupCount('bale'), 12);
        eq('bale state', p.projectState(bale, T, s.signupCount('bale')), 'open');
        const st = (id) => { const x = projects.find((y) => y.id === id); return p.projectState(x, T, s.signupCount(id)); };
        eq('seed states', ['futsal', 'informatica', 'reforco', 'costura'].map(st), ['open', 'closed', 'past', 'draft']);
        eq('seed types', s.getTypes(), ['Dança', 'Esporte', 'Curso', 'Reforço escolar', 'Oficina']);
        eq('protocol 1', s.addSignup({ projectId: 'futsal', answers: {} }).protocol, 'PRO-2026-0013');
        eq('protocol 2', s.addSignup({ projectId: 'futsal', answers: {} }).protocol, 'PRO-2026-0014');
        eq('signups futsal', s.getSignups('futsal').length, 2);
        const turno = bale.signup.questions.find((x) => x.kind === 'single');
        eq('answeredCount turno', s.answeredCount('bale', turno.id) > 0, true);

        localStorage.setItem('proame-v5-projects', '{not json');
        eq('projects after bad JSON', s.getProjects().length, 5);

        const before = localStorage.getItem('proame-v5-projects');
        const origSet = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (k === 'proame-v5-projects') throw new DOMException('full', 'QuotaExceededError');
          return origSet.call(this, k, v);
        };
        let ok;
        try { ok = s.saveProject({ ...bale, title: 'Mudou' }); } finally { Storage.prototype.setItem = origSet; }
        eq('saveProject quota → false', ok, false);
        eq('store unchanged after quota', localStorage.getItem('proame-v5-projects'), before);
        const snack = document.querySelector('[role="status"], .snackbar, .toast');
        eq('quota snackbar', !!snack && snack.textContent.includes('o navegador ficou sem espaço'), true);

        s.addType('Música');
        eq('addType', s.getTypes().includes('Música'), true);
        s.resetToSeed();
        eq('reset restores signups', s.signupCount('futsal'), 0);
        eq('reset restores types', s.getTypes().length, 5);

        // router
        const seen = [];
        r.addRoute('#/t/:id', (outlet, params) => { seen.push(params && params.id); outlet.innerHTML = '<h1>T</h1>'; }, null);
        location.hash = '#/t/abc?x=1';
        await new Promise((res) => setTimeout(res, 100));
        eq('route param', seen.at(-1), 'abc');
        r.setLeaveGuard(() => Promise.resolve(false));
        location.hash = '#/transparencia';
        await new Promise((res) => setTimeout(res, 150));
        eq('guard keeps hash', location.hash, '#/t/abc?x=1');
        eq('guard no re-render', seen.length, 1);
        r.setLeaveGuard(null);
        location.hash = '#/transparencia';
        await new Promise((res) => setTimeout(res, 100));
        eq('guard cleared', location.hash, '#/transparencia');
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      } finally {
        console.error = origError;
      }
      if (errors.length) failures.push(`console errors: ${errors.join(' | ')}`);
      return { section: 'data2', failures };
    });
  }

  return { section, failures: [`unknown section "${section}"`] };
}
