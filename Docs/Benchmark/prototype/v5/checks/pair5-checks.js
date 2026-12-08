// Pair 5 check harness for Playwright MCP `browser_run_code_unsafe` (same shape as pair4-checks.js).
// One function expression; `?checks=<section>` selects. Every section starts from the seed (?reset=1).
//   ?checks=data5&hoje=2026-12-05            Task 2: page-rules.js, store pages, seed
//   ?checks=paginas&hoje=...                 Task 3: admin Páginas list
//   ?checks=pagina-editor&hoje=...           Task 4: admin page editor
//   ?checks=publico&hoje=...                 Task 5: public Início, Quem somos, O que realizamos
// Returns { section, failures: string[] }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  // ---------- section: data5 ----------
  if (section === 'data5') {
    return await page.evaluate(async () => {
      const failures = [];
      const eq = (label, got, want) => {
        const g = JSON.stringify(got); const w = JSON.stringify(want);
        if (g !== w) failures.push(`${label}: got ${g}, want ${w}`);
      };
      try {
        const m = await import('/v5/js/page-rules.js');
        const s = await import('/v5/js/store.js');
        const pr = await import('/v5/js/projects.js');
        s.resetToSeed();

        // types and targets
        eq('PAGE_IDS', m.PAGE_IDS, ['inicio', 'quem-somos', 'o-que-realizamos']);
        eq('block ids', m.BLOCK_TYPES.map((t) => t.id), ['faixa', 'titulo', 'texto', 'imagem', 'botao', 'lista', 'projetos']);
        eq('block labels', m.BLOCK_TYPES.map((t) => t.label), ['Faixa de destaque', 'Título', 'Texto', 'Imagem', 'Botão', 'Lista de itens', 'Projetos abertos']);
        eq('icons distinct', new Set(m.BLOCK_TYPES.map((t) => t.icon)).size, 7);
        eq('LINK_TARGETS hashes', m.LINK_TARGETS.map((t) => t[0]), ['#/inicio', '#/projetos', '#/colaborar', '#/transparencia', '#/quem-somos', '#/o-que-realizamos']);
        eq('routes', m.PAGE_IDS.map((id) => m.PAGE_ROUTES[id]), ['#/inicio', '#/quem-somos', '#/o-que-realizamos']);

        // seed
        const pages = s.getPages();
        eq('seed ids', pages.map((p) => p.id), m.PAGE_IDS);
        eq('seed titles', pages.map((p) => p.title), ['Início', 'Quem somos', 'O que realizamos']);
        eq('inicio types', pages[0].blocks.map((b) => b.type), ['faixa', 'projetos', 'titulo', 'texto', 'botao']);
        eq('quem types', pages[1].blocks.map((b) => b.type), ['texto', 'imagem', 'titulo', 'texto', 'botao']);
        eq('realizamos types', pages[2].blocks.map((b) => b.type), ['texto', 'lista', 'imagem', 'botao']);
        eq('lista 4 items', pages[2].blocks[1].items.map((i) => i.title), ['Esporte', 'Arte e cultura', 'Cursos e formação', 'Apoio às famílias']);
        eq('seed all valid', pages.map((p) => m.validatePage(p).ok), [true, true, true]);
        eq('seed images from samples', pages.flatMap((p) => p.blocks).filter((b) => b.type === 'imagem').every((b) => b.src.startsWith('assets/samples/')), true);
        eq('seed links are targets', pages.flatMap((p) => p.blocks).filter((b) => b.type === 'botao').every((b) => m.LINK_TARGETS.some((t) => t[0] === b.link)), true);

        // newBlock: defaults and ids never reissued
        const draft = structuredClone(pages[0]);
        const b1 = m.newBlock('texto', draft);
        eq('new id', b1.id, 'b-6');
        eq('new texto fields', { text: b1.text, type: b1.type }, { text: '', type: 'texto' });
        draft.blocks.push(b1);
        draft.blocks = draft.blocks.filter((b) => b.id !== 'b-6'); // removed (Desfazer could bring it back)
        const b2 = m.newBlock('botao', draft);
        eq('id not reissued', b2.id, 'b-7');
        eq('botao default link', b2.link, '#/projetos');
        eq('lista default one item', m.newBlock('lista', draft).items.length, 1);
        eq('imagem defaults', (({ src, alt, caption }) => ({ src, alt, caption }))(m.newBlock('imagem', draft)), { src: '', alt: '', caption: '' });

        // validation
        const v = (blocks, title = 'X') => Object.keys(m.validatePage({ title, blocks }).errors);
        eq('title required', v([], ' '), ['title']);
        eq('empty page ok', m.validatePage({ title: 'X', blocks: [] }).ok, true);
        eq('faixa title', v([{ id: 'b-1', type: 'faixa', title: '', text: 'x', buttonLabel: '', buttonLink: '#/projetos' }]), ['b-1.title']);
        eq('faixa text optional', v([{ id: 'b-1', type: 'faixa', title: 'T', text: '', buttonLabel: '', buttonLink: '#/projetos' }]), []);
        eq('titulo', v([{ id: 'b-1', type: 'titulo', text: ' ' }]), ['b-1.text']);
        eq('texto', v([{ id: 'b-2', type: 'texto', text: '' }]), ['b-2.text']);
        eq('imagem', v([{ id: 'b-3', type: 'imagem', src: '', alt: '', caption: '' }]), ['b-3.src', 'b-3.alt']);
        eq('botao', v([{ id: 'b-4', type: 'botao', label: '', link: '#/inicio' }]), ['b-4.label']);
        eq('lista empty', v([{ id: 'b-5', type: 'lista', items: [] }]), ['b-5.items']);
        eq('lista item title', v([{ id: 'b-5', type: 'lista', items: [{ title: 'a', text: '' }, { title: '', text: 'x' }] }]), ['b-5.items.1.title']);
        eq('projetos no fields', v([{ id: 'b-6', type: 'projetos' }]), []);

        // moveBlock
        const arr = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
        eq('move down', m.moveBlock(arr, 0, 1).map((x) => x.id), ['b', 'a', 'c']);
        eq('move up', m.moveBlock(arr, 2, -1).map((x) => x.id), ['a', 'c', 'b']);
        eq('edge no-op top', m.moveBlock(arr, 0, -1).map((x) => x.id), ['a', 'b', 'c']);
        eq('edge no-op bottom', m.moveBlock(arr, 2, 1).map((x) => x.id), ['a', 'b', 'c']);
        eq('move is pure', arr.map((x) => x.id), ['a', 'b', 'c']);

        // paragraphs
        eq('paragraphs', m.paragraphs('a\n\n\nb\n'), ['a', 'b']);
        eq('single break stays', m.paragraphs('a\nb\n\nc'), ['a\nb', 'c']);
        eq('blank text', m.paragraphs('  \n '), []);

        // openProjects (hoje = 2026-12-05): bale has a deadline, futsal has none → bale first
        const today = pr.todayIso?.() ?? '2026-12-05';
        eq('open seed', m.openProjects(s.getProjects(), today, s.signupCount).map((p) => p.id), ['bale', 'futsal']);
        const many = ['a', 'b', 'c', 'd'].map((id, i) => ({ ...s.getProjects().find((p) => p.id === 'futsal'), id, title: id.toUpperCase(), signup: { ...s.getProjects().find((p) => p.id === 'futsal').signup, deadline: i === 3 ? '' : `2026-12-2${3 - i}` } }));
        eq('order + max 3', m.openProjects(many, today, () => 0).map((p) => p.id), ['c', 'b', 'a']);

        // store
        const qs = s.getPage('quem-somos');
        qs.title = 'Quem somos nós';
        s.savePage(qs);
        eq('savePage persists', s.getPage('quem-somos').title, 'Quem somos nós');
        eq('others untouched', s.getPage('inicio').blocks.length, 5);
        eq('unknown page', s.getPage('nada'), null);
        localStorage.setItem('proame-v5-pages', '{"broken":');
        eq('corrupt falls back', s.getPages().length, 3);
        localStorage.setItem('proame-v5-pages', JSON.stringify([{ id: 'inicio', title: 'x', nextSeq: 1, blocks: [] }]));
        eq('missing page falls back', s.getPages().length, 3);
        s.resetToSeed();
        eq('reset restores', s.getPage('quem-somos').title, 'Quem somos');
      } catch (e) { failures.push('exception: ' + e.message); }
      return { section: 'data5', failures };
    });
  }

  return { section, failures: [`unknown section "${section}"`] };
}
