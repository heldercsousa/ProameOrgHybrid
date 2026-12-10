// Pair 3 check harness for Playwright MCP `browser_run_code_unsafe` (same shape as pair2-checks.js).
// One function expression; `?checks=<section>` selects. Every section starts from the seed (?reset=1).
//   ?checks=data3&hoje=2026-12-05       Task 1: signups.js rules, store status/note/delete, seed
//   ?checks=inscricoes&hoje=...         Task 2: admin Inscrições list + nav badge
//   ?checks=detalhe&hoje=...            Task 3: admin Inscrição detail
//   ?checks=export&hoje=...             Task 4: export dialog + CSV download
// Returns { section, failures: string[] }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  // ---------- section: data3 ----------
  if (section === 'data3') {
    return await page.evaluate(async () => {
      const failures = [];
      const eq = (label, got, want) => {
        const g = JSON.stringify(got); const w = JSON.stringify(want);
        if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
      };
      try {
        const m = await import('/v5/js/signups.js');
        const s = await import('/v5/js/store.js');
        s.resetToSeed();
        const projects = s.getProjects();
        const bale = projects.find((p) => p.id === 'bale');

        // STATUSES / statusInfo
        eq('STATUSES ids', m.STATUSES.map((x) => x.id), ['nova', 'aprovada', 'espera', 'cancelada']);
        eq('statusInfo espera', m.statusInfo('espera').label, 'Lista de espera');
        eq('statusInfo fallback', m.statusInfo('xyz').id, 'nova');

        // seed shape
        const all = s.getSignups();
        eq('seed count', all.length, 12);
        eq('seed status default present', all.every((x) => typeof x.status === 'string' && typeof x.note === 'string'), true);
        eq('seed consentVersion', all.every((x) => x.consentVersion === '2026-11'), true);
        eq('seed no cancelada', all.some((x) => x.status === 'cancelada'), false);
        eq('seed nova count', all.filter((x) => x.status === 'nova').length, 3);
        eq('seed espera count', all.filter((x) => x.status === 'espera').length, 1);
        eq('seed one note', all.filter((x) => x.note).length, 1);
        eq('newSignupCount', s.newSignupCount(), 3);
        eq('bale signupCount', s.signupCount('bale'), 12);

        // signupName / signupPhone
        const first = all.find((x) => x.protocol === 'PRO-2026-0001');
        eq('signupName name kind', m.signupName(first, bale), 'Ana Souza');
        eq('signupPhone', m.signupPhone(first, bale).startsWith('(61)'), true);
        const shortOnly = { id: 'x', signup: { questions: [{ id: 'a', kind: 'short', label: 'Apelido' }] } };
        eq('signupName short fallback', m.signupName({ protocol: 'P-1', answers: { a: 'Zé' } }, shortOnly), 'Zé');
        eq('signupName protocol fallback', m.signupName({ protocol: 'P-1', answers: {} }, shortOnly), 'P-1');
        eq('signupName no project', m.signupName({ protocol: 'P-2', answers: {} }, undefined), 'P-2');
        eq('signupPhone none', m.signupPhone({ answers: {} }, shortOnly), '');

        // filterSignups
        const f0 = m.filterSignups(all, {}, projects);
        eq('filter newest first', f0.slice(0, 2).map((x) => x.protocol), ['PRO-2026-0012', 'PRO-2026-0011']);
        eq('filter status nova', m.filterSignups(all, { status: 'nova' }, projects).length, 3);
        eq('filter project other', m.filterSignups(all, { projectId: 'futsal' }, projects).length, 0);
        eq('filter accent-insensitive', m.filterSignups(all, { query: 'julia' }, projects).map((x) => x.protocol), ['PRO-2026-0010']);
        eq('filter case-insensitive', m.filterSignups(all, { query: 'ANA' }, projects).map((x) => x.protocol), ['PRO-2026-0001']);
        eq('filter query trimmed', m.filterSignups(all, { query: '  souza ' }, projects).length, 12);

        // answerText
        eq('answerText date', m.answerText({ kind: 'birthdate' }, '2016-02-15'), '15/02/2016');
        eq('answerText yesno', m.answerText({ kind: 'yesno' }, false), 'Não');
        eq('answerText multi', m.answerText({ kind: 'multi' }, ['A', 'B']), 'A, B');
        eq('answerText address', m.answerText({ kind: 'address' }, { cep: '72400-000', street: 'Rua 1' }), '72400-000, Rua 1');
        eq('answerText empty', m.answerText({ kind: 'short' }, '  '), null);

        // toCsv
        const csv = m.toCsv(all, projects);
        eq('csv BOM', csv.charCodeAt(0), 0xfeff);
        const lines = csv.slice(1).split('\r\n');
        eq('csv header', lines[0], 'Protocolo;Projeto;Enviada em;Situação;Consentimento;Nome da criança;Data de nascimento da criança;Nome do responsável;Telefone do responsável;Turno preferido;CEP e endereço;NIS / CadÚnico;Respostas a perguntas removidas');
        eq('csv rows', lines.filter(Boolean).length, 13);
        eq('csv ends CRLF', csv.endsWith('\r\n'), true);
        eq('csv no bare LF', /[^\r]\n/.test(csv), false);
        const evil = [{ protocol: 'PRO-2026-0099', projectId: 'bale', createdOn: '2026-12-01', status: 'nova', note: 'NOTA-INTERNA', consentVersion: '2026-11',
          answers: { 'q-bale-nome': '=1+1', 'q-bale-resp': 'a;b', 'q-bale-turno': 'diz "oi"\nfim', 'q-bale-tel': '-5', 'q-gone': '\tx', 'q-gone2': 'y' } }];
        const row = m.toCsv(evil, projects).slice(1).split('\r\n')[1];
        eq('csv formula guard', row.includes(";'=1+1;"), true);
        eq('csv minus guard', row.includes(";'-5;"), true);
        eq('csv quote ;', row.includes(';"a;b";'), true);
        eq('csv quote newline + quotes', row.includes(';"diz ""oi""\nfim";'), true);
        eq('csv removed answers column + TAB guard', row.endsWith(";'\tx | y"), true);
        eq('csv note absent', m.toCsv(evil, projects).includes('NOTA-INTERNA'), false);
        eq('csv date + status', row.startsWith('PRO-2026-0099;Balé infantil;01/12/2026;Nova;2026-11;'), true);

        eq('countsTowardVacancy', [m.countsTowardVacancy({ status: 'nova' }), m.countsTowardVacancy({ status: 'cancelada' })], [true, false]);

        // store: update / delete / count / protocol not reused
        eq('updateSignup ok', s.updateSignup('PRO-2026-0012', { status: 'cancelada' }), true);
        eq('updateSignup missing', s.updateSignup('PRO-2026-9999', { status: 'aprovada' }), false);
        eq('signupCount excludes cancelada', s.signupCount('bale'), 11);
        eq('newSignupCount after cancel', s.newSignupCount(), 2);
        s.updateSignup('PRO-2026-0012', { note: 'ligar sexta' });
        eq('update keeps status', s.getSignups().find((x) => x.protocol === 'PRO-2026-0012').status, 'cancelada');
        s.deleteSignup('PRO-2026-0012');
        eq('delete count', s.getSignups().length, 11);
        const added = s.addSignup({ projectId: 'bale', answers: {}, consentVersion: '2026-11' });
        eq('protocol not reused', added.protocol, 'PRO-2026-0013');
        eq('addSignup status', [added.status, added.note], ['nova', '']);
        s.deleteSignup('PRO-2026-0013');
        eq('protocol not reused after deleting max', s.addSignup({ projectId: 'bale', answers: {}, consentVersion: '2026-11' }).protocol, 'PRO-2026-0014');
        s.resetToSeed();
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      }
      return { section: 'data3', failures };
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

  // ---------- section: inscricoes ----------
  if (section === 'inscricoes') {
    await installHelpers();
    const a = await page.evaluate(async () => {
      const { wait, txt, btn, setVal } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        const s = await import('/v5/js/store.js');
        location.hash = '#/admin/inscricoes';
        await wait(300);
        const rows = () => [...document.querySelectorAll('.main .tbl tbody tr')];
        const names = () => rows().map((r) => txt(r.querySelector('[data-k="Nome"]')));
        const status = () => txt(document.querySelector('.main [role="status"]'));
        eq('h1', txt(document.querySelector('h1')), 'Inscrições');
        const navItem = document.querySelector('.side .nav-i[href="#/admin/inscricoes"]');
        eq('badge', txt(navItem?.querySelector('.badge')), '3');
        eq('badge sr text', txt(navItem?.querySelector('.vh')), '3 novas');
        eq('nav current', navItem?.getAttribute('aria-current'), 'page');
        eq('row count', rows().length, 12);
        eq('newest first', names().slice(0, 2), ['Maria Souza', 'Larissa Souza']);
        const r0 = rows()[0];
        eq('row projeto', txt(r0?.querySelector('[data-k="Projeto"]')), 'Balé infantil');
        eq('row enviada', txt(r0?.querySelector('[data-k="Enviada em"]')), '21 de novembro de 2026');
        eq('row chip', txt(r0?.querySelector('[data-k="Situação"] .chip')), 'Nova');
        const open = r0?.querySelector('a.btn');
        eq('abrir href', open?.getAttribute('href'), '#/admin/inscricoes/PRO-2026-0012');
        eq('abrir label', open?.getAttribute('aria-label'), 'Abrir inscrição de Maria Souza');
        eq('status count', status(), '12 inscrições');
        eq('export button', !!btn('Exportar planilha'), true);
        const chip = (v) => document.querySelector(`.main .filters button[data-v="${v}"]`);
        eq('chip labels', ['', 'nova', 'aprovada', 'espera', 'cancelada'].map((v) => txt(chip(v))), ['Todas 12', 'Nova 3', 'Aprovada 8', 'Lista de espera 1', 'Cancelada 0']);
        eq('todas pressed', chip('')?.getAttribute('aria-pressed'), 'true');

        chip('nova').click();
        await wait(100);
        eq('nova rows', names(), ['Maria Souza', 'Larissa Souza', 'Júlia Souza']);
        eq('nova pressed', chip('nova')?.getAttribute('aria-pressed'), 'true');
        eq('hash situacao', location.hash, '#/admin/inscricoes?situacao=nova');
        eq('status nova', status(), '3 inscrições');

        setVal('#f-busca', 'julia');
        await wait(100);
        eq('search accent', names(), ['Júlia Souza']);
        eq('status one', status(), '1 inscrição');
        eq('search not in url', location.href.toLowerCase().includes('julia'), false);

        setVal('#f-busca', 'zzz');
        await wait(100);
        eq('no match empty', txt(document.querySelector('.main .empty .t-h3')), 'Nenhuma inscrição com estes filtros');
        btn('Limpar filtros')?.click();
        await wait(100);
        eq('cleared rows', rows().length, 12);
        eq('cleared search', document.querySelector('#f-busca')?.value, '');
        eq('cleared hash', location.hash, '#/admin/inscricoes');

        // a second project with a signup → project filter
        s.addSignup({ projectId: 'informatica', answers: { 'q-inf-nome': 'Pedro Lima', 'q-inf-tel': '(61) 9 9000-0000' }, consentVersion: '2026-11' });
        await wait(100);
        eq('live add rows', rows().length, 13);
        eq('badge after add', txt(document.querySelector('.side .nav-i[href="#/admin/inscricoes"] .badge')), '4');
        eq('project options', [...document.querySelectorAll('#f-projeto option')].map((o) => o.textContent), ['Todos os projetos', 'Balé infantil', 'Informática básica']);
        setVal('#f-projeto', 'informatica');
        await wait(100);
        eq('project rows', names(), ['Pedro Lima']);
        chip('nova').click();
        await wait(100);
        setVal('#f-busca', 'pedro');
        await wait(100);
        eq('hash projeto + situacao', location.hash, '#/admin/inscricoes?projeto=informatica&situacao=nova');
        eq('search not in url 2', location.href.toLowerCase().includes('pedro'), false);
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
        eq('reload projeto', document.querySelector('#f-projeto')?.value, 'informatica');
        eq('reload situacao', document.querySelector('.main .filters button[aria-pressed="true"]')?.dataset.v, 'nova');
        eq('reload search empty', document.querySelector('#f-busca')?.value, '');
        eq('reload rows', rows().length, 1);

        location.hash = '#/admin/inscricoes';
        await wait(300);
        s.addSignup({ projectId: 'bale', answers: { 'q-bale-nome': '<img src=x onerror="window.__xss=1">' }, consentVersion: '2026-11' });
        await wait(150);
        eq('xss no img', document.querySelectorAll('.main img').length, 0);
        eq('xss as text', txt(rows()[0]?.querySelector('[data-k="Nome"]')), '<img src=x onerror="window.__xss=1">');
        eq('xss not run', window.__xss, undefined);

        for (const x of s.getSignups()) s.deleteSignup(x.protocol);
        await wait(150);
        eq('empty title', txt(document.querySelector('.main .empty .t-h3')), 'Nenhuma inscrição ainda');
        eq('empty link', document.querySelector('.main .empty a.btn')?.getAttribute('href'), '#/admin/projetos');
        eq('empty no export', !!document.querySelector('.main-top button'), false);
        eq('badge gone', document.querySelector('.side .nav-i[href="#/admin/inscricoes"] .badge'), null);
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });
    return { section: 'inscricoes', failures: [...a, ...b] };
  }

  // ---------- section: detalhe ----------
  if (section === 'detalhe') {
    await installHelpers();
    const a = await page.evaluate(async () => {
      const { wait, txt, btn, dlg, snack, setVal } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        const s = await import('/v5/js/store.js');
        const go = async (h) => { location.hash = h; await wait(250); };
        const open = (p) => go(`#/admin/inscricoes/${p}`);
        const radio = (v) => document.querySelector(`.main [role=radio][data-v="${v}"]`);
        const badge = () => txt(document.querySelector('.side .nav-i[href="#/admin/inscricoes"] .badge'));
        const statusOf = (p) => s.getSignups().find((x) => x.protocol === p)?.status;
        const undo = () => [...document.querySelectorAll('#snackbar button')].find((b) => txt(b) === 'Desfazer');

        // back link keeps the list filters
        await go('#/admin/inscricoes?situacao=aprovada');
        await open('PRO-2026-0005');
        eq('back href', document.querySelector('.main a.back-link')?.getAttribute('href'), '#/admin/inscricoes?situacao=aprovada');
        eq('h1', txt(document.querySelector('.main h1')), 'Eduarda Souza');
        eq('project link', document.querySelector('.main .meta a')?.getAttribute('href'), '#/admin/projetos/bale');
        eq('answers order', [...document.querySelectorAll('.main dl.answers:not(.removed) dt')].map(txt),
          ['Nome da criança', 'Data de nascimento da criança', 'Nome do responsável', 'Telefone do responsável', 'Turno preferido', 'CEP e endereço', 'NIS / CadÚnico']);
        eq('tel link', document.querySelector('.main dl.answers a[href^="tel:"]')?.getAttribute('href'), 'tel:+5561991041028');
        eq('note value', document.querySelector('.main textarea')?.value, 'Mãe pediu turma da manhã. Confirmar em fevereiro.');
        eq('consent', txt(document.querySelector('.main .consent')), 'Termo de privacidade, versão 2026-11, aceito em 14 de novembro de 2026');
        eq('checked', radio('aprovada')?.getAttribute('aria-checked'), 'true');

        // empty answer + no consent
        const one = s.getSignups().find((x) => x.protocol === 'PRO-2026-0001');
        const ans = { ...one.answers };
        delete ans['q-bale-resp'];
        s.updateSignup('PRO-2026-0001', { answers: ans, consentVersion: '' });
        await open('PRO-2026-0001');
        eq('sem resposta', [...document.querySelectorAll('.main dl.answers dd')].map(txt)[2], 'Sem resposta');
        eq('no consent', txt(document.querySelector('.main .consent')), 'Sem registro de consentimento');

        // removed question group
        const p = s.getProjects().find((x) => x.id === 'bale');
        s.saveProject({ ...p, signup: { ...p.signup, questions: p.signup.questions.filter((q) => q.id !== 'q-bale-turno') } });
        await open('PRO-2026-0005');
        eq('removed heading', [...document.querySelectorAll('.main h2')].map(txt).includes('Respostas a perguntas removidas'), true);
        eq('removed dl', [...document.querySelectorAll('.main dl.answers.removed > div')].map((d) => [txt(d.querySelector('dt')), txt(d.querySelector('dd'))]), [['Pergunta removida', 'Manhã']]);
        s.saveProject(p);
        await wait(150);

        // status change + undo + badge
        eq('badge start', badge(), '3');
        radio('nova').click();
        await wait(150);
        eq('status nova', statusOf('PRO-2026-0005'), 'nova');
        eq('snack nova', snack(), 'Situação: Nova');
        eq('badge 4', badge(), '4');
        eq('checked nova', radio('nova')?.getAttribute('aria-checked'), 'true');
        undo()?.click();
        await wait(150);
        eq('undo restores', statusOf('PRO-2026-0005'), 'aprovada');
        eq('badge 3', badge(), '3');

        // Cancelada frees a vacancy; undo after navigating away
        radio('cancelada').click();
        await wait(150);
        await go('#/projetos/bale');
        eq('9 left', txt(document.querySelector('.meter-txt strong')), 'Restam 9 vagas');
        eq('undo reachable', !!undo(), true);
        undo()?.click();
        await wait(250);
        eq('undo away', statusOf('PRO-2026-0005'), 'aprovada');
        eq('8 left', txt(document.querySelector('.meter-txt strong')), 'Restam 8 vagas');

        // full → cancel one reopens
        s.saveProject({ ...p, signup: { ...p.signup, vacancies: 12 } });
        await go('#/projetos');
        await go('#/projetos/bale');
        eq('full', document.querySelector('main').textContent.includes('Vagas preenchidas'), true);
        await open('PRO-2026-0002');
        radio('cancelada').click();
        await wait(150);
        await go('#/projetos/bale');
        eq('1 left', txt(document.querySelector('.meter-txt strong')), 'Resta 1 vaga');
        s.saveProject(p);

        // note
        await open('PRO-2026-0003');
        setVal('.main textarea', 'Ligar na segunda.');
        btn('Salvar observação')?.click();
        await wait(150);
        eq('note saved', s.getSignups().find((x) => x.protocol === 'PRO-2026-0003')?.note, 'Ligar na segunda.');
        eq('snack note', snack(), 'Observação salva');

        // delete (from the unfiltered list, so all remaining rows show)
        await go('#/admin/inscricoes');
        await open('PRO-2026-0012');
        btn('Apagar inscrição')?.click();
        await wait(150);
        eq('dlg title', txt(dlg()?.querySelector('h2')), 'Apagar a inscrição de Maria Souza?');
        btn('Apagar', dlg())?.click();
        await wait(300);
        eq('after delete hash', location.hash.split('?')[0], '#/admin/inscricoes');
        eq('rows 11', document.querySelectorAll('.main .tbl tbody tr').length, 11);
        eq('snack deleted', snack(), 'Inscrição apagada');
        const added = s.addSignup({ projectId: 'bale', answers: {}, consentVersion: '2026-11' });
        eq('next protocol', added.protocol, 'PRO-2026-0013');

        // not found
        await open('PRO-2026-9999');
        eq('not found', txt(document.querySelector('.main .empty .t-h3')), 'Inscrição não encontrada');
        eq('not found link', document.querySelector('.main .empty a.btn')?.getAttribute('href'), '#/admin/inscricoes');
        s.resetToSeed();
      } catch (e) { failures.push(`exception: ${e.message}`); }
      return failures;
    });
    return { section: 'detalhe', failures: a };
  }

  // ---------- section: export ----------
  if (section === 'export') {
    await installHelpers();
    const failures = [];
    const eq = (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) failures.push(`${label}: got ${g}, want ${w}`); };
    // The MCP browser emits no 'download' event for blob anchors, so the anchor click is captured and its blob read back.
    const download = async () => {
      await page.evaluate(() => {
        window.__dl = null;
        if (window.__dlHooked) return;
        window.__dlHooked = true;
        const orig = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () { if (this.download) window.__dl = { name: this.download, href: this.href }; return orig.call(this); };
      });
      await page.click('.dialog .dialog-actions button:has-text("Baixar planilha")');
      return page.evaluate(async () => { const d = window.__dl; return d ? { name: d.name, text: new TextDecoder('utf-8', { ignoreBOM: true }).decode(await (await fetch(d.href)).arrayBuffer()) } : { name: null, text: '' }; });
    };
    const openExport = (setup) => page.evaluate(async (setup) => {
      const { wait, txt, btn, dlg, setVal } = window.__h;
      const s = await import('/v5/js/store.js');
      if (setup === 'init') { s.resetToSeed(); s.updateSignup(s.getSignups().find((x) => x.projectId === 'bale').protocol, { note: 'NOTA-SECRETA' }); }
      location.hash = setup === 'bale' ? '#/admin/inscricoes?projeto=bale' : '#/admin/inscricoes';
      await wait(300);
      if (setup === 'none') { setVal('#f-busca', 'zzzz'); await wait(100); }
      btn('Exportar planilha')?.click();
      await wait(150);
      const d = dlg();
      const go = d ? [...d.querySelectorAll('.dialog-actions button')].find((b) => txt(b) === 'Baixar planilha') : null;
      return {
        title: txt(d?.querySelector('h2')), notice: txt(d?.querySelector('.note--warn')), count: txt(d?.querySelector('.dialog-body p.count')),
        actions: d ? [...d.querySelectorAll('.dialog-actions button')].map(txt) : [], disabled: go?.disabled ?? null,
        bale: s.getSignups().filter((x) => x.projectId === 'bale').length, all: s.getSignups().length,
      };
    }, setup);
    try {
      let r = await openExport('init');
      eq('title', r.title, 'Exportar planilha');
      eq('notice', r.notice, 'Dados pessoais: A planilha tem nomes, telefones e outras respostas. Guarde em local protegido e apague quando não precisar mais.');
      eq('count all', r.count, `Vai exportar ${r.all} inscrições (filtros atuais).`);
      eq('actions', r.actions, ['Cancelar', 'Baixar planilha']);
      eq('enabled', r.disabled, false);
      const d1 = await download();
      eq('file all', d1.name, 'inscricoes-todas-2026-12-05.csv');
      const c1 = d1.text;
      eq('bom', c1.charCodeAt(0), 0xfeff);
      eq('header', c1.slice(1).split('\r\n')[0].startsWith('Protocolo;Projeto;Enviada em;Situação;Consentimento;'), true);
      eq('lines all', c1.split('\r\n').filter(Boolean).length, 13);
      eq('note absent', c1.includes('NOTA-SECRETA'), false);
      const after = await page.evaluate(() => ({ dlg: !!document.querySelector('.dialog'), snack: window.__h.snack() }));
      eq('closed', after.dlg, false);
      eq('snack', after.snack, 'Planilha baixada');

      r = await openExport('bale');
      eq('count bale', r.count, `Vai exportar ${r.bale} inscrições (filtros atuais).`);
      const d2 = await download();
      eq('file bale', d2.name, 'inscricoes-bale-2026-12-05.csv');
      eq('lines bale', d2.text.split('\r\n').filter(Boolean).length, r.bale + 1);

      r = await openExport('none');
      eq('count none', r.count, 'Nenhuma inscrição para exportar com estes filtros.');
      eq('disabled', r.disabled, true);
      await page.evaluate(() => window.__h.btn('Cancelar', document.querySelector('.dialog'))?.click());
      eq('cancel closes', await page.evaluate(() => !!document.querySelector('.dialog')), false);
      await page.evaluate(async () => (await import('/v5/js/store.js')).resetToSeed());
    } catch (e) { failures.push(`exception: ${e.message}`); }
    return { section: 'export', failures };
  }

  return { section, failures: [`unknown section "${section}"`] };
}
