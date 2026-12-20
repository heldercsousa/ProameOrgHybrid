// Pair 2 check harness for Playwright MCP `browser_run_code_unsafe`.
// Load: eval(await (await page.request.get(base + '/v5/checks/pair2-checks.js')).text())
// One function expression; `?checks=<section>` selects. Every section starts from the seed (?reset=1).
//   ?checks=data2&hoje=2026-12-05   Task 1: questions.js, projects.js, store, router contract
//   ?checks=admin-list&hoje=...     Task 2: admin Projetos list
//   ?checks=editor&hoje=...         Task 2: project editor (save, publish summary, types, photos, quota, guard, unpublish)
//   ?checks=builder&hoje=...        Task 3: Inscrição tab form builder
//   ?checks=public&hoje=...         Task 4: public Projetos list, project page, Termo stub
//   ?checks=signup&hoje=...         Task 5: signup flow, review, consent, confirmation, preview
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
        eq('KINDS count', q.KINDS.length, 13);
        eq('KINDS ready', q.KINDS.filter((k) => k.group === 'ready').map((k) => k.kind), ['name', 'phone', 'email', 'cpf', 'nis', 'address']);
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
        eq('date in range ok', V('date', '2018-01-10', { minDate: '2014-01-01', maxDate: '2020-12-31' }), null);
        eq('date outside range', V('date', '2010-01-10', { minDate: '2014-01-01', maxDate: '2020-12-31' }), 'Digite uma data de 01/01/2014 a 31/12/2020.');
        eq('date before min', V('date', '2010-01-10', { minDate: '2014-01-01' }), 'Digite uma data a partir de 01/01/2014.');
        eq('date after max', V('date', '2099-01-10', { maxDate: '2020-12-31' }), 'Digite uma data até 31/12/2020.');
        eq('date without limits', V('date', '2099-01-10'), null);
        eq('date bad', V('date', '10/01/2018'), 'Digite uma data válida.');
        eq('saved birthdate still checked', V('birthdate', '2099-01-10'), 'Digite uma data de nascimento válida.');
        eq('saved birthdate reads as Data', q.kindInfo('birthdate').label, 'Data');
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
        eq('seed project count', projects.length, 7);
        const bale = projects.find((x) => x.id === 'bale');
        eq('bale publishable', p.validateForPublish(bale), []);
        eq('bale signups', s.signupCount('bale'), 12);
        eq('bale state', p.projectState(bale, T, s.signupCount('bale')), 'open');
        const st = (id) => { const x = projects.find((y) => y.id === id); return p.projectState(x, T, s.signupCount(id)); };
        eq('seed states', ['futsal', 'informatica', 'reforco', 'costura'].map(st), ['open', 'closed', 'past', 'draft']);
        eq('seed types', s.getTypes(), ['Dança', 'Esporte', 'Curso', 'Reforço escolar', 'Oficina', 'Leitura']);
        eq('protocol 1', s.addSignup({ projectId: 'futsal', answers: {} }).protocol, 'PRO-2026-0013');
        eq('protocol 2', s.addSignup({ projectId: 'futsal', answers: {} }).protocol, 'PRO-2026-0014');
        eq('signups futsal', s.getSignups('futsal').length, 2);
        const turno = bale.signup.questions.find((x) => x.kind === 'single');
        eq('answeredCount turno', s.answeredCount('bale', turno.id) > 0, true);

        localStorage.setItem('proame-v5-projects', '{not json');
        eq('projects after bad JSON', s.getProjects().length, 7);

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
        eq('reset restores types', s.getTypes().length, 6);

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

  // ---------- shared helpers for the UI sections (installed on window) ----------
  const installHelpers = () => page.evaluate(() => {
    window.__h = {
      wait: (ms) => new Promise((res) => setTimeout(res, ms)),
      txt: (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : null),
      btn: (label, root = document) => [...root.querySelectorAll('button, a.btn, [role="menuitem"]')].find((b) => (b.textContent.replace(/\s+/g, ' ').trim() === label || b.getAttribute('aria-label') === label) && b.offsetParent !== null),
      dlg: () => document.querySelector('.dialog'),
      snack: () => { const m = document.querySelector('#snackbar .msg'); return m ? m.textContent : null; },
      setVal: (sel, v) => { const n = document.querySelector(sel); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); },
      upload: async (names) => {
        const files = [];
        for (const n of names) {
          const b = await (await fetch(`/v5/assets/samples/${n}`)).blob();
          files.push(new File([b], n, { type: 'image/jpeg' }));
        }
        const input = document.querySelector('#f-photos');
        const dt = new DataTransfer();
        files.forEach((f) => dt.items.add(f));
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise((res) => setTimeout(res, 400));
      },
    };
  });

  // ---------- section: admin-list ----------
  if (section === 'admin-list') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt, btn } = window.__h;
      const failures = [];
      const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) failures.push(`${label}: got ${g}, want ${w}`); };
      try {
        location.hash = '#/admin/projetos';
        await wait(300);
        eq('h1', txt(document.querySelector('h1')), 'Projetos');
        const rows = [...document.querySelectorAll('.tbl tbody tr')];
        eq('row count', rows.length, 7);
        const row = (title) => rows.find((r) => txt(r.querySelector('[data-k="Projeto"]'))?.startsWith(title));
        const bale = row('Balé infantil');
        eq('bale tipo', txt(bale?.querySelector('[data-k="Tipo"]')), 'Dança');
        eq('bale chip', txt(bale?.querySelector('[data-k="Situação"] .chip')), 'No site, inscrições abertas');
        eq('bale inscricoes', txt(bale?.querySelector('[data-k="Inscrições"]')), '12 inscrições');
        eq('costura chip', txt(row('Oficina de costura')?.querySelector('.chip')), 'Rascunho');
        eq('informatica chip', txt(row('Informática básica')?.querySelector('.chip')), 'No site, inscrições encerradas');
        eq('futsal inscricoes', txt(row('Futsal na quadra')?.querySelector('[data-k="Inscrições"]')), 'Nenhuma inscrição');
        eq('every row has a chip', rows.every((r) => r.querySelector('.chip')), true);
        eq('nav current', txt(document.querySelector('.nav-i[aria-current="page"]')), 'Projetos');
        const edit = bale?.querySelector('a.btn');
        eq('bale edit href', edit?.getAttribute('href'), '#/admin/projetos/bale');
        const add = btn('Novo projeto');
        eq('novo href', add?.getAttribute('href'), '#/admin/projetos/novo');
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return { section: 'admin-list', failures };
    });
  }

  // ---------- section: editor ----------
  if (section === 'editor') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt, btn, dlg, snack, setVal, upload } = window.__h;
      const failures = [];
      const errors = [];
      const origError = console.error;
      console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };
      const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) failures.push(`${label}: got ${g}, want ${w}`); };
      const projects = () => JSON.parse(localStorage.getItem('proame-v5-projects'));
      try {
        // New project: the first section alone (no tabs), saving goes on to the next one
        location.hash = '#/admin/projetos/novo';
        await wait(300);
        eq('new h1', txt(document.querySelector('h1')), 'Nome e descrição');
        eq('new has no tabs', document.querySelector('#tab-projeto'), null);
        eq('new next step', !!btn('Salvar e continuar'), true);

        // Empty title → inline error, nothing saved
        const before = projects().length;
        btn('Salvar e continuar').click();
        await wait(150);
        eq('title err', txt(document.querySelector('#f-title-err')), 'Dê um título ao projeto.');
        eq('title invalid', document.querySelector('#f-title').getAttribute('aria-invalid'), 'true');
        eq('nothing saved', projects().length, before);

        // With a title → saved as draft, URL gets the id, goes on to Fotos and then Datas
        setVal('#f-title', 'Capoeira para jovens');
        btn('Salvar e continuar').click();
        await wait(300);
        eq('saved count', projects().length, before + 1);
        eq('snack saved', snack(), 'Projeto salvo');
        const created = projects().at(-1);
        const base = `#/admin/projetos/${created.id}`;
        const stored = () => projects().find((p) => p.id === created.id);
        eq('created status', created.status, 'draft');
        eq('url has id', location.hash, `${base}/fotos/continuar`);
        btn('Salvar e continuar').click();
        await wait(300);
        eq('chain to dates', location.hash, `${base}/datas/continuar`);

        // End date before start
        setVal('#f-start', '2027-03-01');
        setVal('#f-end', '2027-02-01');
        btn('Salvar e continuar').click();
        await wait(150);
        eq('end err', txt(document.querySelector('#f-end-err')), 'A data de término vem depois do início.');
        eq('dates not saved', [stored().startDate, stored().endDate], ['', '']);
        setVal('#f-end', '2027-12-01');
        btn('Salvar e continuar').click();
        await wait(300);
        eq('chain ends on overview', location.hash, base);
        eq('h1 after save', txt(document.querySelector('h1')), 'Capoeira para jovens');
        eq('chip after save', txt(document.querySelector('.ed-head .chip')), 'Rascunho');

        // Publicar on the draft → error summary (Tipo + Foto de capa), badge counts
        btn('Publicar').click();
        await wait(150);
        const sum = document.querySelector('.note--err');
        eq('summary links', [...(sum?.querySelectorAll('a') ?? [])].map(txt), ['Escolha um Tipo para o projeto.', 'Adicione uma foto de capa.']);
        eq('projeto badge', txt(document.querySelector('#tab-projeto .tab-badge')), '2');
        eq('still draft', stored().status, 'draft');
        sum.querySelectorAll('a')[0].click();
        await wait(300);
        eq('link opens section', location.hash, `${base}/dados`);
        eq('link focuses type', document.activeElement?.id, 'f-type');

        // Back on the overview the tabs switch
        document.querySelector('main a.back-link').click();
        await wait(300);
        document.querySelector('#tab-inscricao').click();
        await wait(100);
        eq('inscricao tab selected', document.querySelector('#tab-inscricao')?.getAttribute('aria-selected'), 'true');
        document.querySelector('#tab-projeto').click();
        await wait(100);

        // Novo tipo dialog → adds and selects
        location.hash = `${base}/dados`;
        await wait(300);
        btn('Novo tipo').click();
        await wait(100);
        eq('type dialog', txt(dlg()?.querySelector('h2')), 'Novo tipo');
        setVal('#f-newtype', 'Capoeira');
        btn('Adicionar', dlg()).click();
        await wait(150);
        eq('type selected', document.querySelector('#f-type').value, 'Capoeira');
        eq('type stored', JSON.parse(localStorage.getItem('proame-v5-types')).includes('Capoeira'), true);
        btn('Salvar').click();
        await wait(300);
        eq('type saved on the project', stored().type, 'Capoeira');

        // Photos: upload, cover label, alt field, reorder, remove w/ confirm, limit 6
        location.hash = `${base}/fotos`;
        await wait(300);
        await upload(['futsal-1.jpg']);
        let cards = [...document.querySelectorAll('.photo-card')];
        eq('1 card', cards.length, 1);
        eq('card img', !!cards[0]?.querySelector('img[src^="data:image/"]'), true);
        eq('cover label', txt(cards[0]?.querySelector('.photo-cover')), 'Capa');
        eq('alt field', !!cards[0]?.querySelector('#f-photo-0'), true);
        eq('alt label', txt(cards[0]?.querySelector('label[for="f-photo-0"]')), 'Descreva a foto');
        await upload(['bale-1.jpg', 'bale-2.jpg']);
        cards = [...document.querySelectorAll('.photo-card')];
        eq('3 cards', cards.length, 3);
        const srcs = () => [...document.querySelectorAll('.photo-card img')].map((i) => i.getAttribute('src').slice(-24));
        const s0 = srcs();
        btn('Mover foto 2 para a esquerda').click();
        await wait(100);
        const s1 = srcs();
        eq('reorder', [s1[0], s1[1]], [s0[1], s0[0]]);
        eq('cover moved', !!document.querySelectorAll('.photo-card')[0].querySelector('.photo-cover'), true);
        btn('Remover foto 3').click();
        await wait(100);
        eq('remove confirm', txt(dlg()?.querySelector('h2')), 'Remover esta foto?');
        btn('Remover', dlg()).click();
        await wait(100);
        eq('2 cards', document.querySelectorAll('.photo-card').length, 2);
        await upload(['costura-1.jpg', 'informatica-1.jpg', 'reforco-1.jpg', 'futsal-1.jpg']);
        eq('6 cards', document.querySelectorAll('.photo-card').length, 6);
        await upload(['bale-1.jpg']);
        eq('limit 6', document.querySelectorAll('.photo-card').length, 6);
        eq('limit err', txt(document.querySelector('#f-photos-err')), 'Até 6 fotos por projeto.');

        // Quota: setItem throws → snackbar, still dirty, stored list unchanged
        const storedBefore = localStorage.getItem('proame-v5-projects');
        const origSet = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) { if (k === 'proame-v5-projects') throw new DOMException('full', 'QuotaExceededError'); return origSet.call(this, k, v); };
        btn('Salvar').click();
        await wait(200);
        Storage.prototype.setItem = origSet;
        eq('quota snack', snack(), 'Não foi possível salvar: o navegador ficou sem espaço. Use uma foto menor.');
        eq('quota unchanged', localStorage.getItem('proame-v5-projects'), storedBefore);

        // Dirty guard: nav link → dialog; Continuar editando stays
        document.querySelector('.nav-i[href="#/admin/projetos"]').click();
        await wait(200);
        eq('guard title', txt(dlg()?.querySelector('h2')), 'Sair sem salvar?');
        eq('guard actions', [...(dlg()?.querySelectorAll('.dialog-actions button') ?? [])].map(txt), ['Continuar editando', 'Sair sem salvar']);
        btn('Continuar editando', dlg()).click();
        await wait(200);
        eq('stayed', location.hash, `${base}/fotos`);
        // Browser back → dialog; Sair sem salvar leaves
        history.back();
        await wait(300);
        eq('guard on back', txt(dlg()?.querySelector('h2')), 'Sair sem salvar?');
        btn('Sair sem salvar', dlg()).click();
        await wait(300);
        eq('left editor', location.hash !== `${base}/fotos`, true);
        eq('draft photos not saved', stored().photos.length, 0);

        // Published project: sections update the site, Tirar do site via menu on the overview
        location.hash = '#/admin/projetos/bale/dados';
        await wait(300);
        eq('bale primary', !!btn('Salvar e atualizar o site'), true);
        location.hash = '#/admin/projetos/bale';
        await wait(300);
        eq('bale h1', txt(document.querySelector('h1')), 'Balé infantil');
        eq('bale no publicar', !!btn('Publicar'), false);
        btn('Mais ações').click();
        await wait(100);
        btn('Tirar do site').click();
        await wait(100);
        eq('unpublish confirm', txt(dlg()?.querySelector('h2')), 'Tirar o projeto do site?');
        btn('Tirar do site', dlg()).click();
        await wait(300);
        eq('bale draft', projects().find((p) => p.id === 'bale').status, 'draft');
        eq('bale chip', txt(document.querySelector('.ed-head .chip')), 'Rascunho');
        eq('unpublish snack', snack(), 'Projeto tirado do site');

        // Publish success on bale (complete) → snackbar with Ver no site
        btn('Publicar').click();
        await wait(300);
        eq('publish snack', snack(), 'Projeto publicado');
        eq('publish action', document.querySelector('#snackbar a')?.getAttribute('href'), '#/projetos/bale');
        eq('bale published', projects().find((p) => p.id === 'bale').status, 'published');
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      } finally {
        console.error = origError;
      }
      if (errors.length) failures.push(`console errors: ${errors.join(' | ')}`);
      return { section: 'editor', failures };
    });
  }

  // ---------- section: builder (Task 3: Inscrição tab form builder) ----------
  if (section === 'builder') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt, btn, dlg, snack, setVal } = window.__h;
      const failures = [];
      const errors = [];
      const origError = console.error;
      console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };
      const eq = (label, got, want) => {
        const g = JSON.stringify(got); const w = JSON.stringify(want);
        if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
      };
      const panel = () => document.querySelector('main section.panel');
      const cards = () => [...document.querySelectorAll('#f-questions .qcard')];
      const openCard = () => document.querySelector('#f-questions .qcard--open');
      const has = (t) => (panel()?.textContent ?? '').includes(t);
      const tile = (label) => [...(dlg()?.querySelectorAll('.tile') ?? [])].find((b) => txt(b.querySelector('strong') ?? b) === label);
      const hint = 'Este formulário não pede telefone nem e-mail. Como a equipe vai avisar a família?';
      try {
        const s = await import('/v5/js/store.js');
        const open = async (hash) => { location.hash = hash; await wait(300); };
        const costura = () => s.getProjects().find((p) => p.id === 'costura');
        await open('#/admin/projetos/costura/inscricao');

        // Signups closed → note, form hidden
        const mode = (id) => panel().querySelector(`#f-signup-${id}`);
        eq('signups closed', mode('closed')?.checked, true);
        eq('off note', has('O projeto aparece no site sem o botão de inscrição.'), true);
        eq('off no vagas', !!panel().querySelector('#f-vacancies'), false);
        eq('off no list', !!panel().querySelector('#f-questions .qcard, #f-questions .empty'), false);

        // Signups open → settings, saved by this section
        mode('open').click();
        await wait(100);
        eq('signups open', mode('open')?.checked, true);
        eq('choice keeps focus', document.activeElement === mode('open'), true);
        eq('vagas label', txt(panel().querySelector('label[for="f-vacancies"]')), 'Vagas (opcional)');
        eq('deadline label', txt(panel().querySelector('label[for="f-deadline"]')), 'Inscrições até');
        eq('before label', txt(panel().querySelector('label[for="f-before"]')), 'Antes de começar');
        btn('Salvar').click();
        await wait(300);
        eq('open saved', costura().signup.open, true);

        // Publish blocked: signup on with 0 questions
        await open('#/admin/projetos/costura');
        btn('Publicar').click();
        await wait(150);
        const links = [...(document.querySelector('.note--err')?.querySelectorAll('a') ?? [])].map(txt);
        eq('publish blocked msg', links.includes('Adicione pelo menos uma pergunta ou desligue as inscrições.'), true);
        eq('inscricao badge', !!document.querySelector('#tab-inscricao .tab-badge'), true);
        eq('still draft', costura().status, 'draft');

        // Depois do envio steps: add two, remove one
        await open('#/admin/projetos/costura/depois');
        eq('after heading', txt(document.querySelector('h1')), 'Depois do envio');
        btn('Adicionar passo', panel()).click();
        await wait(80);
        eq('step focus', document.activeElement?.id, 'f-after-0');
        setVal('#f-after-0', 'A equipe liga em até 3 dias.');
        btn('Adicionar passo', panel()).click();
        await wait(80);
        setVal('#f-after-1', 'Traga RG e comprovante.');
        eq('2 steps', panel().querySelectorAll('.fb-steps li').length, 2);
        btn('Remover passo 1', panel()).click();
        await wait(80);
        eq('1 step left', [...panel().querySelectorAll('.fb-steps input')].map((i) => i.value), ['Traga RG e comprovante.']);
        btn('Salvar').click();
        await wait(300);

        // Perguntas: empty form + consent footer
        await open('#/admin/projetos/costura/perguntas');
        eq('empty title', has('Este formulário ainda não tem perguntas'), true);
        eq('empty add', !!btn('Adicionar pergunta', panel()), true);
        eq('empty copy', !!btn('Copiar de outro projeto', panel()), true);
        eq('consent footer', txt(panel().querySelector('.fb-consent')), 'No fim, a família confirma os dados e aceita o termo de privacidade.');
        eq('no hint when empty', has(hint), false);

        // Add dialog: groups + tiles
        btn('Adicionar pergunta', panel()).click();
        await wait(120);
        eq('add dialog', txt(dlg()?.querySelector('h2')), 'Adicionar pergunta');
        eq('groups', [...(dlg()?.querySelectorAll('h3') ?? [])].map(txt), ['Prontas', 'Do seu jeito']);
        eq('tile counts', [...(dlg()?.querySelectorAll('.grid2') ?? [])].map((g) => g.querySelectorAll('.tile').length), [6, 7]);
        tile('Escolha uma opção').click();
        await wait(150);
        eq('dialog closed', !!dlg(), false);
        eq('1 card', cards().length, 1);
        eq('new card open', openCard() === cards()[0], true);
        const q1 = s.getProjects().length && openCard()?.dataset.qid;
        eq('focus pergunta', document.activeElement?.id, `q-${q1}-label`);
        eq('pergunta label', txt(openCard()?.querySelector(`label[for="q-${q1}-label"]`)), 'Pergunta');
        eq('options', [...openCard().querySelectorAll('.opt-row input')].map((i) => i.value), ['Opção 1', 'Opção 2']);
        eq('add option btn', !!btn('Adicionar opção', openCard()), true);
        eq('outro switch', !![...openCard().querySelectorAll('[role=switch]')].find((x) => txt(x).includes('Incluir “Outro” com espaço para escrever')), true);
        btn('Adicionar opção', openCard()).click();
        await wait(80);
        eq('3 options', openCard().querySelectorAll('.opt-row').length, 3);
        btn('Remover opção 3', openCard()).click();
        await wait(80);
        eq('2 options', openCard().querySelectorAll('.opt-row').length, 2);
        setVal(`#q-${q1}-label`, 'Qual turno?');
        eq('hint shown', has(hint), true);

        // Date card: min/max date; opening it closes the other card
        btn('Adicionar pergunta', panel()).click();
        await wait(120);
        tile('Data').click();
        await wait(150);
        eq('2 cards', cards().length, 2);
        eq('one open', document.querySelectorAll('#f-questions .qcard--open').length, 1);
        eq('first closed summary', txt(cards()[0].querySelector('.txt strong')), 'Qual turno?');
        eq('date range labels', /Data mínima.*Data máxima/.test(txt(openCard().querySelector('.fb-age'))), true);
        eq('no age wording', /idade|crian/i.test(txt(openCard().querySelector('.fb-age').parentElement)), false);
        eq('date inputs', openCard().querySelectorAll('.fb-age input[type=date]').length, 2);

        // Number card: Mínimo / Máximo
        btn('Adicionar pergunta', panel()).click();
        await wait(120);
        tile('Número').click();
        await wait(150);
        const nq = openCard().dataset.qid;
        eq('min label', txt(openCard().querySelector(`label[for="q-${nq}-min"]`)), 'Mínimo (opcional)');
        eq('max label', txt(openCard().querySelector(`label[for="q-${nq}-max"]`)), 'Máximo (opcional)');

        // Tap closed card → opens in place
        cards()[0].querySelector('.qcard-head').click();
        await wait(100);
        eq('tap opens first', openCard() === cards()[0], true);

        // Subir / Descer / Duplicar
        const ids = () => cards().map((c) => c.dataset.qid);
        const before = ids();
        btn('Descer', openCard()).click();
        await wait(100);
        eq('descer', ids(), [before[1], before[0], before[2]]);
        btn('Subir', openCard()).click();
        await wait(100);
        eq('subir', ids(), before);
        btn('Duplicar', openCard()).click();
        await wait(100);
        eq('duplicar count', cards().length, 4);
        eq('dup after orig', ids()[0] === before[0] && !before.includes(ids()[1]), true);
        eq('dup label', txt(cards()[1].querySelector('.txt strong')) || openCard()?.querySelector('input')?.value, 'Qual turno?');
        btn('Remover', openCard()).click();
        await wait(100);
        eq('remove confirm', txt(dlg()?.querySelector('h2')), 'Remover esta pergunta?');
        btn('Remover', dlg()).click();
        await wait(120);
        eq('removed', cards().length, 3);

        // Adding E-mail removes the hint; the hint can also be dismissed
        btn('Adicionar pergunta', panel()).click();
        await wait(120);
        tile('E-mail').click();
        await wait(150);
        eq('hint gone with email', has(hint), false);

        // Copiar de outro projeto → Balé, +5 with new ids
        const n0 = cards().length;
        btn('Copiar de outro projeto', panel()).click();
        await wait(120);
        eq('copy dialog', txt(dlg()?.querySelector('h2')), 'Copiar de outro projeto');
        const radio = dlg().querySelector('input[type=radio][value="bale"]');
        radio.click();
        await wait(80);
        eq('copy preview', [...dlg().querySelectorAll('.copy-preview li')].length, 7);
        btn('Copiar perguntas', dlg()).click();
        await wait(150);
        eq('copied count', cards().length, n0 + 7);
        const baleIds = s.getProjects().find((p) => p.id === 'bale').signup.questions.map((q) => q.id);
        eq('copied new ids', cards().slice(n0).every((c) => !baleIds.includes(c.dataset.qid)), true);

        // Save costura → stored
        btn('Salvar').click();
        await wait(250);
        eq('saved snack', snack(), 'Projeto salvo');
        eq('saved questions', s.getProjects().find((p) => p.id === 'costura').signup.questions.length, n0 + 7);
        eq('saved after steps', s.getProjects().find((p) => p.id === 'costura').signup.after, ['Traga RG e comprovante.']);

        // Balé: remove Telefone → answered warning; answers survive save
        await open('#/admin/projetos/bale/perguntas');
        const tel = cards().find((c) => c.dataset.qid === 'q-bale-tel');
        tel.querySelector('.qcard-head').click();
        await wait(100);
        eq('hint absent on bale', has(hint), false);
        btn('Remover', openCard()).click();
        await wait(100);
        eq('answered warning', txt(dlg()?.querySelector('.dialog-body')), '12 inscrições já responderam esta pergunta. As respostas continuam na lista de inscrições.');
        btn('Remover', dlg()).click();
        await wait(120);
        eq('bale 4 cards', cards().length, 6);
        eq('hint after tel removed', has(hint), true);
        btn('Dispensar aviso', panel()).click();
        await wait(80);
        eq('hint dismissed', has(hint), false);
        btn('Salvar e atualizar o site').click();
        await wait(250);
        eq('bale saved qs', s.getProjects().find((p) => p.id === 'bale').signup.questions.length, 6);
        const sg = s.getSignups('bale');
        eq('signups kept', sg.length, 12);
        eq('answers kept', sg.every((x) => x.answers && x.answers['q-bale-tel'] !== undefined), true);
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      } finally {
        console.error = origError;
      }
      if (errors.length) failures.push(`console errors: ${errors.join(' | ')}`);
      return { section: 'builder', failures };
    });
  }

  // ---------- section: public (Task 4: public Projetos list, project page, Termo stub) ----------
  if (section === 'public') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt, btn } = window.__h;
      const failures = [];
      const errors = [];
      const origError = console.error;
      console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };
      const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) failures.push(`${label}: got ${g}, want ${w}`); };
      const go = async (h) => { location.hash = h; await wait(300); };
      try {
        const s = await import('/v5/js/store.js');
        // List
        await go('#/projetos');
        eq('list h1', txt(document.querySelector('h1')), 'O que temos');
        const cards = () => [...document.querySelectorAll('li[data-type] > .item-card')].filter((c) => c.offsetParent !== null);
        const ttl = (c) => txt(c.querySelector('.item-card-t'));
        eq('card titles', cards().map(ttl), ['Balé infantil', 'Futsal na quadra', 'Informática básica', 'Jiu-Jitsu', 'Clube de leitura']);
        eq('oficina absent', document.body.textContent.includes('Oficina de costura'), false);
        const done = document.querySelector('#ja-realizados');
        eq('ja realizados heading', txt(done?.querySelector('h2')), 'Já realizados');
        eq('reforco under ja realizados', txt(done?.querySelector('.row-link .ttl')), 'Reforço escolar 2025');
        eq('every card cover alt', cards().every((c) => c.querySelector('img')?.alt?.length > 0), true);
        const card = (t) => cards().find((c) => ttl(c) === t);
        eq('bale chip', txt(card('Balé infantil')?.querySelector('.chip')), 'Inscrições abertas');
        eq('bale vagas', txt(card('Balé infantil')?.querySelector('.item-card-vagas')), '8 de 20 vagas livres');
        eq('futsal no vagas line', card('Futsal na quadra')?.querySelector('.item-card-vagas'), null);
        eq('informatica chip', txt(card('Informática básica')?.querySelector('.chip')), 'Inscrições encerradas');
        eq('bale card href', card('Balé infantil')?.querySelector('a')?.getAttribute('href'), '#/projetos/bale');
        const chips = [...document.querySelectorAll('.filters button')];
        eq('filter chips', chips.map(txt), ['Todos', 'Dança', 'Esporte', 'Curso', 'Leitura']);
        eq('todos pressed', chips[0]?.getAttribute('aria-pressed'), 'true');
        chips.find((c) => txt(c) === 'Esporte')?.click();
        await wait(100);
        eq('filter esporte', cards().map(ttl), ['Futsal na quadra', 'Jiu-Jitsu']);
        eq('esporte pressed', document.querySelector('.filters button[aria-pressed="true"]')?.textContent.trim(), 'Esporte');
        [...document.querySelectorAll('.filters button')].find((c) => txt(c) === 'Todos')?.click();
        await wait(100);
        eq('filter todos', cards().length, 5);

        // Balé page
        await go('#/projetos/bale');
        eq('bale h1', txt(document.querySelector('h1')), 'Balé infantil');
        eq('bale page chip', txt(document.querySelector('.proj .chip')), 'Inscrições abertas');
        eq('bale cover alt', document.querySelector('.proj-cover')?.alt, 'Grupo de jovens cantando no palco, com luzes coloridas (imagem ilustrativa)');
        eq('bale description', document.querySelector('.proj-desc')?.textContent.startsWith('Aulas de balé clássico'), true);
        eq('bale facts', [...document.querySelectorAll('.proj .facts .k')].map(txt), ['Quando', 'Onde', 'Para quem', 'Inscrições até']);
        eq('bale deadline', txt([...document.querySelectorAll('.proj .facts li')][3]?.querySelector('.v')), '20 de dezembro de 2026');
        eq('bale meter', txt(document.querySelector('.proj .meter-txt strong')), 'Restam 8 vagas');
        eq('bale meter value', document.querySelector('.proj [role="meter"]')?.getAttribute('aria-valuenow'), '12');
        eq('bale before note', document.querySelector('.proj .note')?.textContent.includes('A inscrição é feita pelo responsável'), true);
        eq('bale gallery', [...document.querySelectorAll('.gallery img')].map((i) => i.alt), ['Crianças e famílias sentadas no salão da sede (imagem ilustrativa)']);
        const cta = btn('Quero me inscrever');
        eq('bale cta href', cta?.getAttribute('href'), '#/projetos/bale/inscricao');
        eq('bale cta in sticky', !!cta?.closest('.p-sticky'), true);

        // Futsal: facts only when filled, no meter, no gallery
        await go('#/projetos/futsal');
        eq('futsal facts', [...document.querySelectorAll('.proj .facts .k')].map(txt), ['Quando', 'Onde', 'Para quem']);
        eq('futsal no meter', document.querySelector('.proj .meter'), null);
        eq('futsal no gallery', document.querySelector('.gallery'), null);
        eq('futsal cta', !!btn('Quero me inscrever'), true);

        // Closed
        await go('#/projetos/informatica');
        eq('informatica notice', txt(document.querySelector('.proj-closed strong')), 'Inscrições encerradas');
        eq('informatica no cta', btn('Quero me inscrever') ?? null, null);

        // Full
        const bale = s.getProjects().find((p) => p.id === 'bale');
        bale.signup.vacancies = 12;
        s.saveProject(bale);
        await go('#/projetos/futsal');
        await go('#/projetos/bale');
        eq('full notice', txt(document.querySelector('.proj-closed strong')), 'Vagas preenchidas');
        eq('full chip', txt(document.querySelector('.proj .chip')), 'Vagas preenchidas');
        eq('full no cta', btn('Quero me inscrever') ?? null, null);
        eq('full no meter', document.querySelector('.proj .meter'), null);

        // Signups off
        const fut = s.getProjects().find((p) => p.id === 'futsal');
        fut.signup.open = false;
        s.saveProject(fut);
        await go('#/projetos/bale');
        await go('#/projetos/futsal');
        eq('off no cta', btn('Quero me inscrever') ?? null, null);
        eq('off no notice', document.querySelector('.proj-closed'), null);
        eq('off no chip', document.querySelector('.proj .chip'), null);

        // Not found: unknown and draft
        for (const id of ['nao-existe', 'costura']) {
          await go(`#/projetos/${id}`);
          eq(`${id} h1`, txt(document.querySelector('h1')), 'Projeto não encontrado');
          const back = [...document.querySelectorAll('a')].find((a) => txt(a) === 'Ver todos os projetos');
          eq(`${id} back href`, back?.getAttribute('href'), '#/projetos');
          eq(`${id} no draft content`, document.body.textContent.includes('Costura básica'), false);
        }

        // Termo
        await go('#/termo');
        eq('termo h1', txt(document.querySelector('h1')), 'Termo de privacidade');
        eq('termo no version', document.body.textContent.includes('Versão 2026-11'), false);
        eq('termo placeholder', !!document.querySelector('main .note'), true);
        eq('termo not stub', document.body.textContent.includes('Em construção'), false);
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      } finally {
        console.error = origError;
      }
      if (errors.length) failures.push(`console errors: ${errors.join(' | ')}`);
      return { section: 'public', failures };
    });
  }

  // ---------- section: signup (Task 5: signup flow, review, consent, confirmation, preview) ----------
  if (section === 'signup') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt, btn, dlg, setVal } = window.__h;
      const failures = [];
      const errors = [];
      const origError = console.error;
      console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };
      const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) failures.push(`${label}: got ${g}, want ${w}`); };
      const go = async (h) => { location.hash = h; await wait(300); };
      const q = (root = document) => txt(root.querySelector('.sf .q'));
      const prog = (root = document) => txt(root.querySelector('.sf .progress-top'))?.match(/Pergunta \d+ de \d+/)?.[0];
      const type = async (sel, v) => { setVal(sel, v); await wait(30); };
      const cont = async (root = document) => { btn('Continuar', root).click(); await wait(120); };
      try {
        const s = await import('/v5/js/store.js');
        const printed = [];
        window.print = () => printed.push(1);

        // Question screen
        await go('#/projetos/bale/inscricao');
        eq('progress 1/5', prog(), 'Pergunta 1 de 7');
        eq('label is h1', document.querySelector('.sf .q')?.tagName, 'H1');
        eq('q1 label', q(), 'Nome da criança');
        eq('before note', !!document.querySelector('.sf-before'), true);
        eq('required no Pular', btn('Pular') ?? null, null);
        eq('back link', txt(document.querySelector('.back-link')), 'Balé infantil');
        // required empty → error on Continuar
        await cont();
        eq('required error', txt(document.querySelector('#sf-q-bale-nome-e')), 'Responda esta pergunta para continuar.');
        eq('still q1', prog(), 'Pergunta 1 de 7');
        await type('#sf-q-bale-nome', 'Ana Souza');
        await cont();
        eq('progress 2/5', prog(), 'Pergunta 2 de 7');
        eq('no before note on q2', document.querySelector('.sf-before'), null);
        await type('#sf-q-bale-nasc', '2010-01-01');
        await cont();
        eq('age error', txt(document.querySelector('#sf-q-bale-nasc-e')), 'Digite uma data de 01/01/2014 a 31/12/2020.');
        await type('#sf-q-bale-nasc', '2018-03-10');
        await cont();
        await type('#sf-q-bale-resp', 'Maria Souza');
        // Voltar keeps answers
        btn('Voltar').click(); await wait(120);
        eq('back to q2', prog(), 'Pergunta 2 de 7');
        eq('q2 kept', document.querySelector('#sf-q-bale-nasc')?.value, '2018-03-10');
        await cont();
        eq('q3 kept', document.querySelector('#sf-q-bale-resp')?.value, 'Maria Souza');
        await cont();
        // Phone: error on blur
        eq('phone help', txt(document.querySelector('#sf-q-bale-tel-h')), 'Usamos para avisar sobre as aulas.');
        const tel = document.querySelector('#sf-q-bale-tel');
        eq('tel input type', tel?.type, 'tel');
        await type('#sf-q-bale-tel', '1234');
        tel.dispatchEvent(new Event('blur')); tel.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        await wait(60);
        eq('phone blur error', txt(document.querySelector('#sf-q-bale-tel-e')), 'Digite o telefone com DDD, só números.');
        eq('phone aria-invalid', tel.getAttribute('aria-invalid'), 'true');
        await cont();
        eq('phone blocked', prog(), 'Pergunta 4 de 7');
        await type('#sf-q-bale-tel', '61999991234');
        await cont();
        // Single, 2 short options → segmented
        eq('turno seg', !!document.querySelector('.sf .seg[role="radiogroup"]'), true);
        const radios = [...document.querySelectorAll('.sf .seg [role="radio"]')];
        eq('turno options', radios.map(txt), ['Manhã', 'Tarde']);
        radios[1].click(); await wait(60);
        eq('tarde checked', document.querySelector('.sf .seg [data-v="Tarde"]')?.getAttribute('aria-checked'), 'true');
        await cont();
        // CEP and NIS are optional: skip both
        btn('Pular').click(); await wait(120);
        btn('Pular').click(); await wait(120);
        // Review
        eq('review title', q(), 'Confira antes de enviar');
        const rows = () => [...document.querySelectorAll('.review li')];
        eq('review labels', rows().map((r) => txt(r.querySelector('.k'))), ['Nome da criança', 'Data de nascimento da criança', 'Nome do responsável', 'Telefone do responsável', 'Turno preferido', 'CEP e endereço', 'NIS / CadÚnico']);
        eq('review turno', txt(rows()[4]?.querySelector('.v')), 'Tarde');
        // Alterar → that question → Continuar returns to review
        btn('Alterar Nome do responsável').click(); await wait(120);
        eq('alterar goes to q3', prog(), 'Pergunta 3 de 7');
        await type('#sf-q-bale-resp', 'Maria S. Souza');
        await cont();
        eq('back on review', q(), 'Confira antes de enviar');
        eq('review edited', txt(rows()[2]?.querySelector('.v')), 'Maria S. Souza');
        // Consent
        const send = btn('Enviar inscrição');
        eq('send disabled', send?.disabled, true);
        eq('consent text', [txt(document.querySelector('.sf-agree'))?.includes('versão'), txt(document.querySelector('.sf-agree a.sf-term'))], [false, 'termo de privacidade']);
        eq('consent visible', (document.querySelector('.sf-agree')?.getBoundingClientRect().height ?? 0) >= 48, true); // filter lists hide .sf-consent
        const term = document.querySelector('.sf-term');
        eq('term href', term?.getAttribute('href'), '#/termo');
        eq('term target', term?.target, '_blank');
        const cb = document.querySelector('#sf-consent');
        cb.click(); await wait(60);
        eq('send enabled', btn('Enviar inscrição')?.disabled, false);
        btn('Enviar inscrição').click(); await wait(200);
        // Confirmation
        eq('done h1', txt(document.querySelector('.sf .t-h1')), 'Inscrição enviada');
        eq('protocol', txt(document.querySelector('.protocol strong, .protocol b')), 'PRO-2026-0013');
        const after = s.getProjects().find((p) => p.id === 'bale').signup.after ?? [];
        if (after.length) eq('after steps', [...document.querySelectorAll('ol.steps li')].map(txt), after);
        else eq('generic after', document.body.textContent.includes('A equipe vai analisar sua inscrição e entrar em contato.'), true);
        btn('Salvar comprovante').click(); await wait(30);
        eq('print called', printed.length, 1);
        eq('home link', btn('Voltar ao início')?.getAttribute('href'), '#/');
        // Stored
        const sg = s.getSignups('bale');
        eq('count 13', sg.length, 13);
        const last = sg.find((x) => x.protocol === 'PRO-2026-0013');
        eq('consent version', last?.consentVersion, '2026-11');
        eq('stored answers', last?.answers?.['q-bale-resp'], 'Maria S. Souza');
        eq('stored turno', last?.answers?.['q-bale-turno'], 'Tarde');

        // Optional + 5 options + Outro (edit the seed via the store)
        const fut = s.getProjects().find((p) => p.id === 'futsal');
        fut.signup.open = true;
        fut.signup.questions = [
          { id: 'q-t-opt', kind: 'short', label: 'Apelido', help: '', required: false },
          { id: 'q-t-five', kind: 'single', label: 'Dia preferido', help: '', required: true, options: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'], allowOther: false },
          { id: 'q-t-multi', kind: 'multi', label: 'Como soube do projeto', help: '', required: true, options: ['Escola', 'Vizinhos'], allowOther: true },
        ];
        s.saveProject(fut);
        await go('#/projetos/futsal/inscricao');
        eq('optional label', document.querySelector('.sf-body .opt-tag')?.textContent, '(opcional)');
        eq('Pular shown', !!btn('Pular'), true);
        btn('Pular').click(); await wait(120);
        eq('skipped to q2', prog(), 'Pergunta 2 de 3');
        eq('five → radio rows', document.querySelectorAll('.sf .opts input[type="radio"]').length, 5);
        eq('five no seg', document.querySelector('.sf .seg'), null);
        document.querySelector('#sf-q-t-five-2').click(); await wait(40);
        await cont();
        eq('multi checkboxes', document.querySelectorAll('.sf .opts input[type="checkbox"]').length, 3);
        eq('outro hidden', document.querySelector('.sf-other')?.hidden ?? true, true);
        const boxes = [...document.querySelectorAll('.sf .opts label.check')];
        const outro = boxes.find((b) => txt(b) === 'Outro');
        outro?.querySelector('input').click(); await wait(60);
        eq('outro shown', document.querySelector('.sf-other') && !document.querySelector('.sf-other').hidden, true);
        await cont();
        eq('outro empty error', txt(document.querySelector('#sf-q-t-multi-e')), 'Escreva qual é a outra opção.');
        await type('#sf-q-t-multi-outro', 'Rádio');
        await cont();
        eq('futsal review', q(), 'Confira antes de enviar');
        const frows = [...document.querySelectorAll('.review li')];
        eq('skipped shows sem resposta', txt(frows[0]?.querySelector('.v')), 'Sem resposta');
        eq('outro in review', txt(frows[2]?.querySelector('.v'))?.includes('Rádio'), true);

        // Closed and full
        await go('#/projetos/informatica/inscricao');
        eq('informatica closed', txt(document.querySelector('.proj-closed strong')), 'Inscrições encerradas');
        eq('informatica no form', document.querySelector('.sf'), null);
        const bale = s.getProjects().find((p) => p.id === 'bale');
        bale.signup.vacancies = 13;
        s.saveProject(bale);
        await go('#/projetos/bale/inscricao');
        eq('bale full', txt(document.querySelector('.proj-closed strong')), 'Vagas preenchidas');
        // Not found
        for (const id of ['costura', 'nao-existe']) {
          await go(`#/projetos/${id}/inscricao`);
          eq(`${id} not found`, txt(document.querySelector('h1')), 'Projeto não encontrado');
        }

        // Preview in the editor: unsaved draft + new question, nothing saved
        bale.signup.vacancies = 20;
        s.saveProject(bale);
        const before = { n: s.getSignups().length, projects: localStorage.getItem('proame-v5-projects') };
        await go('#/admin/projetos/bale/perguntas');
        eq('preview row', !!btn('Ver como a família vê'), true);
        btn('Ver como a família vê').click(); await wait(200);
        const d = dlg();
        eq('preview dialog', !!d, true);
        eq('preview banner', txt(d?.querySelector('.sf-preview strong')), 'Prévia: nada é salvo');
        eq('preview heading h3', d?.querySelector('.sf .q')?.tagName, 'H3');
        eq('preview progress', prog(d), 'Pergunta 1 de 7');
        // Walk through with valid answers
        const fill = async (sel, v) => { const n = d.querySelector(sel); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); await wait(20); };
        await fill('#sf-q-bale-nome', 'Teste'); await cont(d);
        await fill('#sf-q-bale-nasc', '2018-01-01'); await cont(d);
        await fill('#sf-q-bale-resp', 'Resp'); await cont(d);
        await fill('#sf-q-bale-tel', '61999990000'); await cont(d);
        d.querySelector('.seg [data-v="Manhã"]').click(); await wait(40); await cont(d);
        btn('Pular', d).click(); await wait(120);
        btn('Pular', d).click(); await wait(120);
        d.querySelector('#sf-consent').click(); await wait(40);
        btn('Enviar inscrição', d).click(); await wait(200);
        eq('preview done', txt(d.querySelector('.t-h1')), 'Inscrição enviada');
        eq('preview no protocol', d.querySelector('.protocol')?.textContent.includes('Na prévia não há protocolo'), true);
        eq('preview signups unchanged', s.getSignups().length, before.n);
        eq('preview projects unchanged', localStorage.getItem('proame-v5-projects'), before.projects);
        btn('Voltar ao início', d).click(); await wait(200);
        eq('preview closed', dlg(), null);
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      } finally {
        console.error = origError;
      }
      if (errors.length) failures.push(`console errors: ${errors.join(' | ')}`);
      return { section: 'signup', failures };
    });
  }

  return { section, failures: [`unknown section "${section}"`] };
}
