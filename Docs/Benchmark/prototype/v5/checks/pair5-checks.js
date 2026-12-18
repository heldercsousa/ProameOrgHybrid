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
        eq('block ids', m.BLOCK_TYPES.map((t) => t.id), ['faixa', 'titulo', 'texto', 'imagem', 'botao', 'lista', 'projetos', 'momentos', 'contato']);
        eq('block labels', m.BLOCK_TYPES.map((t) => t.label), ['Faixa de destaque', 'Título', 'Texto', 'Imagem', 'Botão', 'Lista de itens', 'Projetos abertos', 'Momentos', 'Fale conosco']);
        eq('icons distinct', new Set(m.BLOCK_TYPES.map((t) => t.icon)).size, 9);
        eq('LINK_TARGETS hashes', m.LINK_TARGETS.map((t) => t[0]), ['#/inicio', '#/projetos', '#/colaborar', '#/transparencia', '#/quem-somos', '#/o-que-realizamos', '#/contato']);
        eq('contato target label', m.LINK_TARGETS.at(-1)[1], 'Fale conosco (fim de Quem somos)');
        eq('routes', m.PAGE_IDS.map((id) => m.PAGE_ROUTES[id]), ['#/inicio', '#/quem-somos', '#/o-que-realizamos']);

        // seed
        const pages = s.getPages();
        eq('seed ids', pages.map((p) => p.id), m.PAGE_IDS);
        eq('seed titles', pages.map((p) => p.title), ['Início', 'Quem somos nós', 'O que realizamos']);
        eq('inicio types', pages[0].blocks.map((b) => b.type), ['faixa', 'projetos', 'momentos', 'titulo', 'lista', 'botao', 'titulo', 'texto', 'botao', 'botao']);
        eq('quem types', pages[1].blocks.map((b) => b.type), ['texto', 'imagem', 'titulo', 'texto', 'titulo', 'texto', 'titulo', 'texto', 'titulo', 'texto', 'botao', 'contato']);
        eq('realizamos types', pages[2].blocks.map((b) => b.type), ['texto', 'lista', 'titulo', 'lista', 'botao']);
        eq('lista with photos', pages[2].blocks[1].items.map((i) => [i.title, !!i.src && !!i.alt]), [['Bazar solidário', true], ['Jiu-Jitsu', true], ['Informática', true]]);
        eq('lista extra items', pages[2].blocks[3].items.map((i) => i.title), ['Cozinha e panificação', 'Musicalização e canto', 'Cuidador de idosos', 'Recepção']);
        eq('item photos from samples', pages[2].blocks[1].items.every((i) => i.src.startsWith('assets/samples/')), true);
        eq('seed all valid', pages.map((p) => m.validatePage(p).ok), [true, true, true]);
        eq('seed images from samples', pages.flatMap((p) => p.blocks).filter((b) => b.type === 'imagem').every((b) => b.src.startsWith('assets/samples/')), true);
        eq('seed links are targets', pages.flatMap((p) => p.blocks).filter((b) => b.type === 'botao').every((b) => m.LINK_TARGETS.some((t) => t[0] === b.link)), true);

        // newBlock: defaults and ids never reissued
        const draft = structuredClone(pages[0]);
        const b1 = m.newBlock('texto', draft);
        eq('new id', b1.id, 'b-12');
        eq('new texto fields', { text: b1.text, type: b1.type }, { text: '', type: 'texto' });
        draft.blocks.push(b1);
        draft.blocks = draft.blocks.filter((b) => b.id !== 'b-12'); // removed (Desfazer could bring it back)
        const b2 = m.newBlock('botao', draft);
        eq('id not reissued', b2.id, 'b-13');
        eq('botao default link', b2.link, '#/projetos');
        eq('lista default one item', m.newBlock('lista', draft).items.length, 1);
        eq('contato block has no fields', (({ id, ...rest }) => rest)(m.newBlock('contato', draft)), { type: 'contato' });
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
        eq('lista image needs alt', v([{ id: 'b-5', type: 'lista', items: [{ title: 'a', text: '', src: 'data:x', alt: '' }] }]), ['b-5.items.0.alt']);
        eq('contato no fields', v([{ id: 'b-7', type: 'contato' }]), []);
        eq('contato only once', v([{ id: 'b-7', type: 'contato' }, { id: 'b-8', type: 'contato' }]), ['b-8.type']);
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
        eq('others untouched', s.getPage('inicio').blocks.length, 10);
        eq('unknown page', s.getPage('nada'), null);
        localStorage.setItem('proame-v5-pages', '{"broken":');
        eq('corrupt falls back', s.getPages().length, 3);
        localStorage.setItem('proame-v5-pages', JSON.stringify([{ id: 'inicio', title: 'x', nextSeq: 1, blocks: [] }]));
        eq('missing page falls back', s.getPages().length, 3);
        s.resetToSeed();
        eq('reset restores', s.getPage('quem-somos').title, 'Quem somos nós');
      } catch (e) { failures.push('exception: ' + e.message); }
      return { section: 'data5', failures };
    });
  }

  const installHelpers = () => page.evaluate(() => {
    window.__h = {
      wait: (ms) => new Promise((res) => setTimeout(res, ms)),
      txt: (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : null),
      btn: (label, root = document) => [...root.querySelectorAll('button, a.btn')].find((b) => (b.textContent.replace(/\s+/g, ' ').trim() === label || b.getAttribute('aria-label') === label) && b.offsetParent !== null),
      dlg: () => document.querySelector('.dialog'),
      snack: () => { const m = document.querySelector('#snackbar .msg'); return m ? m.textContent : null; },
      setVal: (sel, v) => { const n = typeof sel === 'string' ? document.querySelector(sel) : sel; n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); },
      eqFactory: (failures) => (label, got, want) => { const g = JSON.stringify(got); const w = JSON.stringify(want); if (g !== w) failures.push(`${label}: got ${g}, want ${w}`); },
    };
  });

  // ---------- section: paginas ----------
  if (section === 'paginas') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt, btn } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      try {
        location.hash = '#/admin/paginas';
        await wait(300);
        const rows = () => [...document.querySelectorAll('.main .tbl tbody tr')];
        eq('h1', txt(document.querySelector('h1')), 'Páginas');
        eq('lead', txt(document.querySelector('.main .main-top .muted')), 'As páginas fixas do site. Cada uma é montada com blocos.');
        eq('nav current', document.querySelector('.side .nav-i[href="#/admin/paginas"]')?.getAttribute('aria-current'), 'page');
        eq('no stub', document.querySelector('.main .empty'), null);
        eq('names', rows().map((r) => txt(r.querySelector('[data-k="Página"]'))), ['Início', 'Quem somos nós', 'O que realizamos']);
        eq('counts', rows().map((r) => txt(r.querySelector('[data-k="Conteúdo"]'))), ['10 blocos', '12 blocos', '5 blocos']);
        eq('edit links', rows().map((r) => r.querySelector('a.btn--tonal')?.getAttribute('href')), ['#/admin/paginas/inicio', '#/admin/paginas/quem-somos', '#/admin/paginas/o-que-realizamos']);
        eq('edit label', btn('Editar Quem somos nós')?.getAttribute('href'), '#/admin/paginas/quem-somos');
        eq('site links', rows().map((r) => r.querySelector('a.btn--text')?.getAttribute('href')), ['#/inicio', '#/quem-somos', '#/o-que-realizamos']);
        eq('site label', !!btn('Ver Início no site'), true);
        // store change re-renders the list
        const s = await import('/v5/js/store.js');
        const p = s.getPage('o-que-realizamos');
        p.title = 'Serviços'; p.blocks = p.blocks.slice(0, 1);
        s.savePage(p);
        await wait(100);
        eq('live title', txt(rows()[2]?.querySelector('[data-k="Página"]')), 'Serviços');
        eq('singular', txt(rows()[2]?.querySelector('[data-k="Conteúdo"]')), '1 bloco');
        p.blocks = []; s.savePage(p);
        await wait(100);
        eq('empty page', txt(rows()[2]?.querySelector('[data-k="Conteúdo"]')), 'Sem blocos');
        s.resetToSeed();
      } catch (e) { failures.push('exception: ' + e.message); }
      return { section: 'paginas', failures };
    });
  }

  // ---------- section: pagina-editor ----------
  if (section === 'pagina-editor') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt, btn, snack, setVal } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      const $ = (sel) => document.querySelector(sel);
      const ae = () => document.activeElement?.id || document.activeElement?.tagName;
      const kinds = () => [...document.querySelectorAll('main .sec-list > li[data-type]')].map((li) => li.dataset.type);
      const ids = () => [...document.querySelectorAll('main .sec-list > li[data-type]')].map((li) => li.id.slice(4));
      const go = async (path) => {
        location.hash = '#/admin/paginas'; await wait(150);
        btn('Sair sem salvar')?.click(); await wait(50);
        location.hash = `#/admin/paginas/${path}`; await wait(250);
      };
      const save = async () => { btn('Salvar').click(); await wait(200); };
      const lastId = () => ids().at(-1);
      try {
        const s = await import('/v5/js/store.js');
        s.resetToSeed();

        // seed load and header
        await go('inicio');
        eq('h1', txt($('h1')), 'Início');
        eq('lead', txt($('.pg-ed > .muted')), 'Monte a página com blocos. Mover e remover valem na hora; o conteúdo de um bloco, ao salvar.');
        eq('back', $('.pg-ed .back-link')?.getAttribute('href'), '#/admin/paginas');
        eq('kinds', kinds(), ['faixa', 'projetos', 'momentos', 'titulo', 'lista', 'botao', 'titulo', 'texto', 'botao', 'botao']);
        eq('kind label', txt($('#blk-b-1 strong')), '1. Faixa de destaque');
        eq('no up on first', $('#act-b-1-up'), null);
        eq('no down on last', $('#act-b-5-dn'), null);
        eq('aria label', !!btn('Subir bloco 2: Projetos abertos'), true);
        eq('projetos note', txt($('#blk-b-2 .txt > span')), 'Mostra sozinho até 3 projetos com inscrições abertas. Muda quando os projetos mudam.');
        eq('site link', $('.pg-ed .ed-head a.btn')?.getAttribute('href'), '#/inicio');
        await go('inicio/_titulo');
        eq('title value', $('#pg-title')?.value, 'Início');
        eq('inicio help', txt($('#pg-title-help')), 'No Início, o título não aparece na tela; leitores de tela o anunciam.');
        await go('inicio/b-1');
        eq('faixa labels', [...document.querySelectorAll('main .panel label')].map(txt), ['Título', 'Texto', 'Texto do botão (opcional)', 'Destino do botão']);
        await go('inicio/b-5');
        eq('botao select 6', [...$('#f-b-5-link').options].map((o) => o.textContent), ['Início', 'Projetos', 'Como posso colaborar', 'Transparência', 'Quem somos', 'O que realizamos', 'Fale conosco (fim de Quem somos)']);
        eq('botao select value', $('#f-b-5-link').value, '#/quem-somos');

        // move keeps focus
        await go('inicio');
        btn('Descer bloco 1: Faixa de destaque').click(); await wait(50);
        eq('moved down', kinds(), ['projetos', 'faixa', 'momentos', 'titulo', 'lista', 'botao', 'titulo', 'texto', 'botao', 'botao']);
        eq('focus after down', ae(), 'act-b-1-dn');
        btn('Subir bloco 2: Faixa de destaque').click(); await wait(50);
        eq('moved up', kinds(), ['faixa', 'projetos', 'momentos', 'titulo', 'lista', 'botao', 'titulo', 'texto', 'botao', 'botao']);
        eq('focus at edge', ae(), 'act-b-1-dn');

        // remove + undo
        btn('Remover bloco 4: Título').click(); await wait(50);
        eq('removed', kinds(), ['faixa', 'projetos', 'momentos', 'lista', 'botao', 'titulo', 'texto', 'botao', 'botao']);
        eq('focus next rm', ae(), 'act-b-8-rm');
        eq('toast', snack(), 'Bloco removido');
        $('#snackbar button').click(); await wait(50);
        eq('undone', kinds(), ['faixa', 'projetos', 'momentos', 'titulo', 'lista', 'botao', 'titulo', 'texto', 'botao', 'botao']);
        eq('focus undone', ae(), 'act-b-7-rm');
        btn('Remover bloco 6: Botão').click(); await wait(50);
        eq('focus after rm', ae(), 'act-b-10-rm');
        eq('store follows', s.getPage('inicio').blocks.map((b) => b.type), ['faixa', 'projetos', 'momentos', 'titulo', 'lista', 'titulo', 'texto', 'botao', 'botao']);

        // add each type: with fields opens its own page (stored only on save), without fields acts at once
        s.resetToSeed();
        const want = { faixa: 'INPUT', titulo: 'INPUT', texto: 'TEXTAREA', imagem: 'BUTTON', botao: 'INPUT', lista: 'INPUT' };
        for (const [t, tag] of Object.entries(want)) {
          await go('inicio');
          $(`.add-block [data-add="${t}"]`).click(); await wait(250);
          eq(`add ${t}`, location.hash, `#/admin/paginas/inicio/novo/${t}`);
          eq(`first control ${t}`, $('main .panel :is(input:not([type=file]), textarea, select, button)')?.tagName, tag);
          eq(`focus ${t}`, document.activeElement?.tagName, 'H1');
          eq(`not stored ${t}`, s.getPage('inicio').blocks.length, 10);
        }
        await go('inicio');
        for (const t of ['projetos', 'momentos']) {
          $(`.add-block [data-add="${t}"]`).click(); await wait(30);
          eq(`add ${t}`, kinds().at(-1), t);
          eq(`focus ${t}`, document.activeElement?.id, `act-${lastId()}-rm`);
        }
        eq('add count', [kinds().length, s.getPage('inicio').blocks.length], [12, 12]);
        eq('no contato add on Início', $('.add-block [data-add="contato"]'), null);
        await go('quem-somos');
        eq('no contato add when present', $('.add-block [data-add="contato"]'), null);
        eq('contato not removable', $('#act-b-13-rm'), null);
        eq('contato note', txt($(`#blk-b-13 .txt > span`)), 'Mostra os dados de contato ao lado do formulário de mensagem. Os dados e os campos mudam em Contato.');
        s.resetToSeed();

        // validation: empty texto
        await go('quem-somos/_titulo');
        eq('no help elsewhere', $('#pg-title-help'), null);
        await go('quem-somos/b-1');
        const before = s.getPage('quem-somos').blocks[0].text;
        setVal('#f-b-1-text', '  ');
        await save();
        eq('summary', txt($('#pg-sum')), 'Falta corrigir 1 item.');
        eq('summary role', $('#pg-sum')?.getAttribute('role'), 'alert');
        eq('texto invalid', $('#f-b-1-text')?.getAttribute('aria-invalid'), 'true');
        eq('texto err', txt($('#f-b-1-text-err')), 'Escreva o texto ou remova o bloco.');
        eq('describedby', $('#f-b-1-text')?.getAttribute('aria-describedby'), 'f-b-1-text-help f-b-1-text-err');
        eq('focus invalid', ae(), 'f-b-1-text');
        eq('not saved', s.getPage('quem-somos').blocks[0].text, before);

        // validation: new imagem, lista, botao, faixa all empty
        const count = s.getPage('quem-somos').blocks.length;
        const empty = { imagem: ['src', 'alt'], lista: ['items-0-title'], botao: ['label'], faixa: ['title'] };
        for (const [t, keys] of Object.entries(empty)) {
          await go(`quem-somos/novo/${t}`);
          await save();
          eq(`summary ${t}`, txt($('#pg-sum')), keys.length === 1 ? 'Falta corrigir 1 item.' : 'Faltam corrigir 2 itens.');
          const bad = [...document.querySelectorAll('main [aria-invalid="true"]')].map((n) => n.id.replace(/^f-b-\d+-/, ''));
          eq(`invalid set ${t}`, bad, keys);
          eq(`focus first invalid ${t}`, ae().replace(/^f-b-\d+-/, ''), keys[0]);
          if (t === 'imagem') eq('img err', txt($('main [id$="-src-err"]')), 'Escolha uma imagem ou remova o bloco.');
        }
        eq('nothing saved', s.getPage('quem-somos').blocks.length, count);
        await go('quem-somos');
        eq('errors gone with the page', document.querySelectorAll('[aria-invalid="true"]').length, 0);

        // imagem from a sample file
        await go('quem-somos/novo/imagem');
        const blob = await (await fetch('/v5/assets/samples/bale-1.jpg')).blob();
        const dt = new DataTransfer();
        dt.items.add(new File([blob], 'bale-1.jpg', { type: 'image/jpeg' }));
        const fin = $('main input[type=file]');
        const img = fin.id.slice(2, -5);
        eq('accept', fin?.accept, 'image/*');
        fin.files = dt.files;
        fin.dispatchEvent(new Event('change', { bubbles: true }));
        await wait(400);
        eq('preview', ($('main .block-img')?.src || '').startsWith('data:image/jpeg'), true);
        eq('pick relabel', txt(document.getElementById(`f-${img}-src`)), 'Trocar imagem');
        eq('focus pick', ae(), `f-${img}-src`);
        setVal(`#f-${img}-alt`, 'Aula de balé');
        await save();
        eq('saved toast', snack(), 'Página salva');
        eq('toast action', txt($('#snackbar button')), 'Ver no site');
        const savedImg = s.getPage('quem-somos').blocks.at(-1);
        eq('saved image', [savedImg.type, savedImg.src.startsWith('data:image/jpeg'), savedImg.alt], ['imagem', true, 'Aula de balé']);
        eq('summary gone', $('#pg-sum'), null);
        eq('back on overview', location.hash, '#/admin/paginas/quem-somos');
        eq('focus h1 after save', document.activeElement?.tagName, 'H1');

        // lista items
        await go('o-que-realizamos/b-2');
        const box = () => $('main .panel');
        const items = () => box().querySelectorAll('.list-item').length;
        eq('3 items', items(), 3);
        btn('Adicionar item', box()).click(); await wait(30);
        eq('4 items', items(), 4);
        eq('focus new item', ae(), 'f-b-2-items-3-title');
        eq('item image picker', !!$('#f-b-2-items-0-src'), true);
        btn('Remover item 2', box()).click(); await wait(30);
        eq('focus next item', ae(), 'f-b-2-items-1-title');
        btn('Remover item 3', box()).click(); await wait(30);
        eq('focus prev item', ae(), 'f-b-2-items-1-title');
        for (let k = 0; k < 2; k++) { btn('Remover item 1', box()).click(); await wait(20); }
        eq('focus add item', ae(), 'act-b-2-item-add');
        await save();
        eq('empty list err', $('#act-b-2-item-add')?.getAttribute('aria-invalid'), 'true');
        eq('empty list msg', txt($('#act-b-2-item-add-err')), 'Adicione pelo menos um item ou remova o bloco.');

        // markup is saved as text
        const evil = '<img src=x onerror="window.__xss=1">';
        await go('inicio/b-4');
        setVal('#f-b-4-text', evil);
        await save();
        await go('inicio/_titulo');
        setVal('#pg-title', evil);
        await save();
        eq('xss stored', [s.getPage('inicio').blocks.find((b) => b.id === 'b-4').text, s.getPage('inicio').title], [evil, evil]);
        eq('xss h1 text', $('h1')?.textContent, evil);
        eq('xss no img', document.querySelectorAll('.main img').length, 0);
        eq('xss not run', window.__xss, undefined);
        $('#snackbar button').click(); await wait(200);
        eq('toast goes to site', location.hash, '#/inicio');

        // title required
        await go('inicio/_titulo');
        setVal('#pg-title', '');
        await save();
        eq('title invalid', $('#pg-title')?.getAttribute('aria-invalid'), 'true');
        eq('title msg', txt($('#pg-title-err')), 'Escreva o título da página.');

        // unsaved edit stays out of the store; external change ignored while dirty, shown when clean
        await go('inicio/b-4');
        s.resetToSeed();
        await go('inicio/b-4');
        setVal('#f-b-4-text', 'Rascunho');
        eq('store keeps seed', s.getPage('inicio').blocks.find((b) => b.id === 'b-4').text.startsWith('Você pode doar'), true);
        const p1 = s.getPage('inicio'); p1.title = 'Outro'; s.savePage(p1); await wait(100);
        eq('dirty kept', [$('#f-b-4-text')?.value, txt($('.pg-ed .back-link'))], ['Rascunho', 'Início']);
        await go('inicio/_titulo');
        const p2 = s.getPage('inicio'); p2.title = 'Novo título'; s.savePage(p2); await wait(100);
        eq('clean redraw', [txt($('.pg-ed .back-link')), $('#pg-title')?.value], ['Novo título', 'Novo título']);
        await go('inicio');
        eq('overview title', txt($('h1')), 'Novo título');

        // unknown id
        location.hash = '#/admin/paginas/nada'; await wait(200);
        eq('not found', txt($('h1')), 'Página não encontrada');
        eq('not found back', $('.main .back-link')?.getAttribute('href'), '#/admin/paginas');
        s.resetToSeed();
      } catch (e) { failures.push('exception: ' + e.message); }
      return { section: 'pagina-editor', failures };
    });
  }

  // ---------- section: publico ----------
  if (section === 'publico') {
    await installHelpers();
    return await page.evaluate(async () => {
      const { wait, txt } = window.__h;
      const failures = [];
      const eq = window.__h.eqFactory(failures);
      const $ = (sel) => document.querySelector(sel);
      const $$ = (sel) => [...document.querySelectorAll(sel)];
      const go = async (h) => { location.hash = '#/projetos'; await wait(120); location.hash = h; await wait(250); };
      const heads = () => $$('main h1, main h2, main h3, main h4').map((h) => Number(h.tagName[1]));
      const noSkip = (label) => {
        const hs = heads();
        if (hs[0] !== 1) failures.push(`${label}: first heading is h${hs[0]}`);
        for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) failures.push(`${label}: h${hs[i - 1]} → h${hs[i]}`);
        if (hs.filter((x) => x === 1).length !== 1) failures.push(`${label}: h1 count ${hs.filter((x) => x === 1).length}`);
      };
      try {
        const s = await import('/v5/js/store.js');
        const m = await import('/v5/js/page-rules.js');
        s.resetToSeed();

        // Início
        await go('#/inicio');
        eq('inicio no stub', $('main .empty'), null);
        eq('inicio h1 hidden', [txt($('main h1')), $('main h1')?.classList.contains('vh')], ['Início', true]);
        eq('hero title', txt($('main .p-hero .hero-h')), 'Cuidar e capacitar para mudar destinos.');
        eq('hero btn', [txt($('main .p-hero a.btn')), $('main .p-hero a.btn')?.getAttribute('href')], ['Ver projetos', '#/projetos']);
        const want = m.openProjects(s.getProjects(), s.today(), s.signupCount).map((p) => p.title);
        if (!want.length) failures.push('seed has no open project');
        const shown = () => $$('main .pj-card .feat-t').map(txt);
        eq('open titles', shown(), want);
        eq('feat link', $('main .pj-card .feat a')?.getAttribute('href')?.startsWith('#/projetos/'), true);
        eq('section heading h2', txt($('main .pj > h2')), 'Inscrições abertas');
        eq('card heading h3', $('main .pj-card .feat-t')?.tagName, 'H3');
        eq('cards same size', new Set($$('main .pj-card').map((c) => c.offsetHeight)).size <= 1, true);
        eq('moments after projects', !!($('main .pj').compareDocumentPosition($('main .pg-moments')) & Node.DOCUMENT_POSITION_FOLLOWING), true);
        noSkip('inicio');
        eq('inicio body', txt($$('main p').find((p) => p.textContent.startsWith('Você pode doar'))) !== null, true);
        eq('inicio botao', $('main a.btn[href="#/quem-somos"]') ? txt($('main a.btn[href="#/quem-somos"]')) : null, 'Conheça o PROAME');
        // closing a project removes it
        const first = s.getProjects().find((p) => p.title === want[0]);
        first.signup.open = false; s.saveProject(first); await wait(150);
        eq('closed removed', shown().includes(want[0]), false);
        s.resetToSeed(); await wait(150);
        // no open project
        for (const p of s.getProjects()) { p.signup.open = false; s.saveProject(p); }
        await wait(150);
        eq('none open', txt($('main .pj-none p')), 'Nenhuma inscrição aberta agora.');
        eq('none link', $('main .pj-none a')?.getAttribute('href'), '#/projetos');
        s.resetToSeed(); await wait(150);

        // Quem somos
        await go('#/quem-somos');
        eq('quem h1', [txt($('main h1')), $('main h1')?.classList.contains('vh')], ['Quem somos nós', false]);
        eq('quem order', [...$('main .pg').children].map((n) => n.tagName + (n.className ? '.' + n.className.split(' ')[0] : '')),
          ['H1.t-h1', 'P', 'FIGURE.pg-img', 'H2.t-h2', 'P', 'H2.t-h2', 'P', 'H2.t-h2', 'P', 'H2.t-h2', 'P', 'A.btn', 'SECTION.pg-contato']);
        eq('img alt', $('main .pg-img img')?.getAttribute('alt'), 'Crianças de kimono enfileiradas no tatame do salão da sede (imagem ilustrativa)');
        eq('caption', txt($('main .pg-img figcaption')), 'Turma reunida no salão da sede.');
        eq('missão on the page', txt($$('main h2').find((h) => h.textContent === 'Nossa missão')), 'Nossa missão');
        eq('contato last', [txt($('main .pg-contato h2')), $('main .pg-contato')?.id], ['Fale conosco', 'fale-conosco']);
        eq('contato data beside form', ($('.pg-contato .contato-data')?.getBoundingClientRect().left ?? 1e9) < ($('.pg-contato .contato-form')?.getBoundingClientRect().left ?? -1) || innerWidth < 840, true);
        eq('menu has no Contato', $$('.pub-nav a').map(txt), ['Início', 'Quem somos', 'Serviços', 'Projetos', 'Colaborar', 'Transparência']);
        eq('menu current', $('.pub-nav a[aria-current="page"]') ? txt($('.pub-nav a[aria-current="page"]')) : null, 'Quem somos');
        noSkip('quem');
        eq('footer without links', $$('.pub-foot a').length, 0);
        // old addresses open Quem somos at the block
        await go('#/contato'); await wait(150);
        eq('contato alias', [location.hash, txt($('main h1')), !!$('#fale-conosco')], ['#/contato', 'Quem somos nós', true]);
        eq('alias menu current', txt($('.pub-nav a[aria-current="page"]')), 'Quem somos');

        // O que realizamos
        await go('#/o-que-realizamos');
        eq('real h1', txt($('main h1')), 'O que realizamos');
        eq('media list h2 (no Título before)', $$('main .svc--media li h2').map(txt), ['Bazar solidário', 'Jiu-Jitsu', 'Informática']);
        eq('media list images', $$('main .svc--media li img').map((i) => !!i.getAttribute('alt')), [true, true, true]);
        eq('extra services h3 (after Título)', $$('main .svc:not(.svc--media) li h3').map(txt), ['Cozinha e panificação', 'Musicalização e canto', 'Cuidador de idosos', 'Recepção']);
        eq('no caption', $('main .pg-img figcaption'), null);
        noSkip('realizamos');

        // store edits: Título before list → h3; Texto with blank line → 2 <p>; XSS as text
        const p = s.getPage('o-que-realizamos');
        p.blocks.splice(1, 0, { id: 'b-9', type: 'titulo', text: 'Serviços' });
        p.blocks[0].text = 'Primeiro <img src=x onerror=window.__x=1>\n\nSegundo';
        p.nextSeq = 12;
        s.savePage(p); await wait(150);
        eq('list h3 after Título', $$('main .svc--media li h3').map(txt).length, 3);
        eq('two paragraphs', $$('main .pg > p').map(txt), ['Primeiro <img src=x onerror=window.__x=1>', 'Segundo']);
        eq('xss inert', [window.__x, $('main .pg > p img')], [undefined, null]);
        noSkip('realizamos edited');
        // empty page
        p.blocks = []; s.savePage(p); await wait(150);
        eq('empty', [txt($('main h1')), txt($('main .pg-empty'))], ['O que realizamos', 'Esta página ainda não tem conteúdo.']);
        s.resetToSeed();

        // Início heading rule: a Título before Projetos makes its headings h3
        const i = s.getPage('inicio');
        i.blocks.unshift({ id: 'b-9', type: 'titulo', text: 'Inscrições abertas' }); i.nextSeq = 10;
        s.savePage(i);
        await go('#/inicio'); await wait(100);
        eq('card h4 after Título', $('main .pj-card .feat-t')?.tagName, 'H4');
        noSkip('inicio with Título');
        s.resetToSeed();
      } catch (e) { failures.push('exception: ' + e.message); }
      return { section: 'publico', failures };
    });
  }

  return { section, failures: [`unknown section "${section}"`] };
}
