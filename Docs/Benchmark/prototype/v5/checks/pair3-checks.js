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
        eq('csv header', lines[0], 'Protocolo;Projeto;Enviada em;Situação;Consentimento;Nome da criança;Data de nascimento da criança;Nome do responsável;Telefone do responsável;Turno preferido;Respostas a perguntas removidas');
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

  return { section, failures: [`unknown section "${section}"`] };
}
