// Catalog usage gate for Playwright MCP `browser_run_code_unsafe` (same shape as round2-checks.js).
// Spec: BACKLOG "Catalog usage gate" (guidelines group, 2026-12-19). Open from the prototype root:
//   v5/index.html?checks=catalog&hoje=2026-12-05
// Visits every public and admin route reachable by links from the start pages, then:
//   failures  a data-pattern value that the catalog (identity/catalog.html) does not have
//   untagged  inputs, buttons and dialogs with no data-pattern on them or an ancestor: each one is
//             also a failure (UI patterns round step 7); the map stays for diagnostics. Controls
//             inside a tagged container (open .qcard, .pg-sec, .drawer) count as tagged: the gate
//             does not see an untagged control added there
// Each UI patterns round item adds its own assertions as a new section here:
//   phone     §2 Telefone, v5/index.html?checks=phone&hoje=2026-12-05
//   labels    §4 Field labels, v5/index.html?checks=labels&hoje=2026-12-05
//   grouperr  §3 Group error state, v5/index.html?checks=grouperr&hoje=2026-12-05
//   home      §5 Home: cards, sections, see-all, one filled action, v5/index.html?checks=home&hoje=2026-12-05
// Returns { section, failures: string[], untagged: { [route]: string[] }, routes: number }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  if (section === 'catalog') {
    return { section, ...await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const go = async (h) => { location.hash = '#/x'; await wait(80); location.hash = h; await wait(300); };
      const failures = [];
      const untagged = {};

      const html = await (await fetch('/identity/catalog.html')).text();
      const known = new Set([...html.matchAll(/data-pattern="([^"]+)"/g)].map((m) => m[1]));
      if (!known.size) return { failures: ['catalog: no data-pattern names found'], untagged, routes: 0 };

      (await import('/v5/js/store.js')).resetToSeed();
      const todo = ['#/', '#/projetos', '#/momentos', '#/colaborar', '#/contato', '#/transparencia',
        '#/acessibilidade', '#/termo', '#/admin/entrar', '#/admin/hoje', '#/admin/projetos',
        '#/admin/inscricoes', '#/admin/ofertas', '#/admin/colaborar', '#/admin/momentos',
        '#/admin/editais', '#/admin/paginas', '#/admin/contato', '#/admin/configuracoes',
        '#/admin/administradores'];
      const seen = new Set();
      const describe = (n) => {
        const label = n.getAttribute('aria-label') || n.getAttribute('name') || n.textContent || '';
        return `${n.tagName.toLowerCase()}${n.className ? '.' + String(n.className).trim().split(/\s+/)[0] : ''}`
          + ` "${label.replace(/\s+/g, ' ').trim().slice(0, 30)}"`;
      };

      while (todo.length && seen.size < 150) {
        const h = todo.shift();
        if (seen.has(h)) continue;
        seen.add(h);
        await go(h);
        for (const n of document.querySelectorAll('[data-pattern]')) {
          if (!known.has(n.dataset.pattern)) failures.push(`${h}: data-pattern "${n.dataset.pattern}" is not in the catalog`);
        }
        const loose = [...document.querySelectorAll('input:not([type=hidden]), select, textarea, button, [role=dialog]')]
          .filter((n) => n.getClientRects().length && !n.closest('[data-pattern]'))
          .map(describe);
        if (loose.length) untagged[h] = [...new Set(loose)];
        for (const d of new Set(loose)) failures.push(`catalog: untagged on ${h}: ${d}`);
        for (const a of document.querySelectorAll('a[href^="#/"]')) {
          const next = a.getAttribute('href');
          if (!seen.has(next) && !todo.includes(next)) todo.push(next);
        }
      }
      if (todo.some((h) => !seen.has(h))) failures.push(`crawl stopped at ${seen.size} routes; raise the cap`);
      return { failures: [...new Set(failures)], untagged, routes: seen.size };
    }) };
  }

  // §2 Telefone (v5-ui-patterns-issues.md): every phone field, public and admin, shows exactly one
  // helper line PHONE_HINT below the input (catalog field-helper), linked first in aria-describedby,
  // with no placeholder and the tel keyboard. Returns { section, failures, fields }.
  if (section === 'phone') {
    const failures = [];
    const HINT = 'Número de fora do Brasil? Comece com +';
    const visit = async (h) => { await page.evaluate((x) => { location.hash = '#/x'; setTimeout(() => { location.hash = x; }, 40); }, h); await page.waitForTimeout(350); };
    const inspect = (sel, where) => page.evaluate(([sel, where, HINT]) => {
      const out = [];
      const input = document.querySelector(sel);
      if (!input) return [`${where}: ${sel} not found`];
      const box = input.closest('.field') ?? input.closest('.adorn')?.parentElement ?? input.parentElement;
      const helps = [...box.querySelectorAll('.help')];
      if (helps.length !== 1) out.push(`${where}: ${helps.length} helper lines, expected 1`);
      const first = document.getElementById((input.getAttribute('aria-describedby') || '').split(/\s+/)[0]);
      if (!first?.classList.contains('help')) out.push(`${where}: first aria-describedby id is not the helper`);
      else {
        if (first.textContent.trim() !== HINT) out.push(`${where}: helper "${first.textContent.trim()}"`);
        if (first.dataset.pattern !== 'field-helper') out.push(`${where}: helper data-pattern "${first.dataset.pattern}"`);
        if (input.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_PRECEDING) out.push(`${where}: helper sits above the input`);
      }
      if (input.placeholder) out.push(`${where}: placeholder "${input.placeholder}"`);
      if (input.inputMode !== 'tel') out.push(`${where}: inputMode "${input.inputMode}"`);
      return out;
    }, [sel, where, HINT]);

    // Error state: the helper stays, the error comes after it (catalog field-helper, MD3 deviation row).
    const errorState = async (sel, where, sendText) => {
      await page.locator(sel).fill('123');
      await page.locator('main button', { hasText: new RegExp(`^${sendText}$`) }).first().click();
      await page.waitForTimeout(300);
      return page.evaluate(([sel, where, HINT]) => {
        const input = document.querySelector(sel);
        if (!input) return [`${where} error: ${sel} not found`];
        const ids = (input.getAttribute('aria-describedby') || '').split(/\s+/);
        const [help, err] = ids.map((id) => document.getElementById(id));
        const out = [];
        if (ids.length !== 2 || !help?.classList.contains('help') || !err?.classList.contains('err')) out.push(`${where} error: aria-describedby "${ids.join(' ')}", expected helper then error`);
        else {
          if (help.textContent.trim() !== HINT) out.push(`${where} error: helper "${help.textContent.trim()}"`);
          if (!(help.compareDocumentPosition(err) & Node.DOCUMENT_POSITION_FOLLOWING)) out.push(`${where} error: error sits above the helper`);
        }
        if (input.getAttribute('aria-invalid') !== 'true') out.push(`${where} error: aria-invalid not set`);
        return out;
      }, [sel, where, HINT]).finally(async () => {
        // Reload drops the filled form, so the leave guard ("Sair sem enviar?") stays out of the next visit.
        await page.reload(); await page.waitForLoadState('load');
      });
    };

    await page.waitForLoadState('load');
    await page.evaluate(async () => (await import('/v5/js/store.js')).resetToSeed());
    await visit('#/colaborar');
    failures.push(...await inspect('#c-phone', 'colaborar'));
    if (await page.locator('#c-phone-hint').count()) failures.push('colaborar: old #c-phone-hint still there');
    failures.push(...await errorState('#c-phone', 'colaborar', 'Enviar oferta'));
    await visit('#/contato');
    failures.push(...await inspect('#m-phone', 'contato'));
    failures.push(...await errorState('#m-phone', 'contato', 'Enviar'));
    await visit('#/projetos/futsal/inscricao');
    const next = async () => { await page.locator('main button:visible', { hasText: /^(Começar|Continuar|Próxima|Pular)$/ }).first().click(); await page.waitForTimeout(250); };
    for (let i = 0; i < 8 && !(await page.locator('#sf-q-fut-tel').count()); i++) {
      if (await page.locator('#sf-q-fut-nome').count()) await page.locator('#sf-q-fut-nome').fill('Pedro Teste');
      if (await page.locator('#sf-q-fut-nasc').count()) await page.locator('#sf-q-fut-nasc').fill('2012-03-10');
      await next();
    }
    failures.push(...await inspect('#sf-q-fut-tel', 'inscricao'));
    await visit('#/admin/entrar');
    if (await page.locator('#l-mail').count()) {
      await page.fill('#l-mail', 'maria@proame.org'); await page.fill('#l-pw', 'x');
      await page.evaluate(() => document.querySelector('#l-mail').closest('form').requestSubmit());
      await page.waitForTimeout(300);
    }
    await visit('#/admin/contato/pagina');
    failures.push(...await inspect('#k-phone', 'admin contato'));
    const masked = await page.evaluate(() => {
      const i = document.querySelector('#k-phone');
      if (!i) return null;
      i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true }));
      return i;
    }) === null ? null : (await page.locator('#k-phone').pressSequentially('61988887777'), await page.locator('#k-phone').inputValue());
    if (masked !== '(61) 98888-7777') failures.push(`admin contato: mask gave "${masked}"`);
    await page.evaluate(async () => (await import('/v5/js/store.js')).resetToSeed());
    await visit('#/');
    return { section, failures, fields: 4 };
  }

  // §4 Field labels (v5-ui-patterns-issues.md): only optional fields are marked, with the opt-tag
  // "(opcional)" (catalog field-label); required public inputs carry aria-required; notes not tied to
  // one input are group-note; placeholders are "Ex.: …" or empty, never on masked fields.
  // Returns { section, failures, routes }.
  if (section === 'labels') {
    return { section, ...await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const go = async (h) => { location.hash = '#/x'; await wait(80); location.hash = h; await wait(300); };
      const failures = [];
      const s = await import('/v5/js/store.js');
      s.resetToSeed();
      const fut = s.getProjects().find((p) => p.id === 'futsal');
      fut.signup.open = true;
      fut.signup.questions = [{ id: 'q-l-opt', kind: 'short', label: 'Apelido', help: '', required: false },
        { id: 'q-l-req', kind: 'short', label: 'Nome da criança', help: '', required: true }];
      s.saveProject(fut);

      const own = (n) => [...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim();
      const general = (h) => {
        const main = document.querySelector('main') ?? document.body;
        if (/\(se tiver\)/i.test(main.textContent)) failures.push(`${h}: "(se tiver)" still shown`);
        for (const n of main.querySelectorAll('*')) {
          if (/\(opcional\)/i.test(own(n)) && !n.classList.contains('opt-tag')) failures.push(`${h}: "(opcional)" outside .opt-tag in ${n.tagName.toLowerCase()} "${n.textContent.trim().slice(0, 40)}"`);
          if (/^opcional\b/i.test(own(n))) failures.push(`${h}: standalone "${own(n).slice(0, 40)}"`);
        }
        for (const t of main.querySelectorAll('.opt-tag')) {
          if (t.textContent !== '(opcional)') failures.push(`${h}: opt-tag "${t.textContent}"`);
          if (t.dataset.pattern !== 'field-label') failures.push(`${h}: opt-tag data-pattern "${t.dataset.pattern}"`);
        }
        for (const g of main.querySelectorAll('.group-note')) {
          if (g.dataset.pattern !== 'group-note') failures.push(`${h}: group-note data-pattern "${g.dataset.pattern}"`);
        }
        for (const i of main.querySelectorAll('input, textarea')) {
          const ph = i.getAttribute('placeholder');
          if (!ph) continue;
          if (!ph.startsWith('Ex.: ')) failures.push(`${h}: #${i.id} placeholder "${ph}" is not an example`);
          if (['tel', 'numeric'].includes(i.inputMode)) failures.push(`${h}: masked #${i.id} has a placeholder`);
        }
      };
      // Public forms: a labelled input without an opt-tag is required and says so to assistive tech.
      const required = (h) => {
        for (const lb of document.querySelectorAll('main label[for]')) {
          const i = document.getElementById(lb.htmlFor);
          if (!i || !['INPUT', 'TEXTAREA'].includes(i.tagName) || ['checkbox', 'radio'].includes(i.type)) continue;
          const want = lb.querySelector('.opt-tag') ? null : 'true';
          if (i.getAttribute('aria-required') !== want) failures.push(`${h}: #${i.id} aria-required "${i.getAttribute('aria-required')}", expected "${want}"`);
        }
      };

      const pub = ['#/colaborar', '#/contato', '#/admin/entrar'];
      const adm = ['#/admin/contato/pagina', '#/admin/momentos/mostra-de-danca', '#/admin/momentos/novo',
        '#/admin/administradores', '#/admin/projetos/bale/fotos', '#/admin/projetos/bale/depois', '#/admin/projetos/bale/perguntas'];
      for (const h of pub) { await go(h); general(h); required(h); }

      await go('#/colaborar');
      const fs = document.querySelector('fieldset.colab-types');
      const note = document.getElementById(fs?.getAttribute('aria-describedby') || '');
      if (!note?.classList.contains('group-note') || !fs.contains(note)) failures.push('#/colaborar: fieldset aria-describedby does not point to its group-note');
      if (!document.querySelector('label[for=c-other] .opt-tag')) failures.push('#/colaborar: "Outro / observações" lacks the opt-tag');

      await go('#/projetos/futsal/inscricao');
      for (let k = 0; k < 4 && !document.querySelector('#sf-q-l-opt'); k++) {
        [...document.querySelectorAll('main button')].find((b) => /^(Começar|Continuar|Próxima)$/.test(b.textContent.trim()))?.click();
        await wait(250);
      }
      if (!document.querySelector('#sf-q-l-opt')) failures.push('inscricao: optional question not reached');
      else {
        if (!document.querySelector('.sf-body .opt-tag')) failures.push('inscricao: optional question title lacks the opt-tag');
        if (document.querySelector('#sf-q-l-opt').hasAttribute('aria-required')) failures.push('inscricao: optional input has aria-required');
        general('inscricao q1');
        [...document.querySelectorAll('main button')].find((b) => b.textContent.trim() === 'Pular')?.click();
        await wait(250);
        const req = document.querySelector('#sf-q-l-req');
        if (req?.getAttribute('aria-required') !== 'true') failures.push('inscricao: required input lacks aria-required');
        if (document.querySelector('.sf-body .opt-tag')) failures.push('inscricao: required question shows the opt-tag');
      }

      for (const h of adm) {
        await go(h);
        document.querySelector('.qcard-head')?.click();
        await wait(150);
        general(h);
      }
      await go('#/admin/projetos/bale/perguntas');
      document.querySelector('.qcard-head')?.click();
      await wait(150);
      const helpLabel = document.querySelector('label[for$="-help"]');
      if (!helpLabel?.querySelector('.opt-tag')) failures.push('perguntas: open question card has no "Explicação" opt-tag');
      const loose = [...document.querySelectorAll('main .help')].filter((n) => !n.closest('.field'));
      if (loose.length) failures.push(`perguntas: .help outside a field: ${loose.map((n) => n.textContent.slice(0, 40)).join(' | ')}`);
      s.resetToSeed();
      location.hash = '#/';
      return { failures: [...new Set(failures)], routes: pub.length + adm.length + 1 };
    }) };
  }

  // §3 Group error (v5-ui-patterns-issues.md): when the error belongs to a whole group, the group gets
  // the error outline (catalog group-error) and the message sits at its end; the options and the
  // Outro input do not turn red on their own. Colaborar types + Inscrição choice questions.
  // Returns { section, failures, groups }.
  if (section === 'grouperr') {
    return { section, ...await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const go = async (h) => { location.hash = '#/x'; await wait(80); location.hash = h; await wait(300); };
      const click = async (re) => { [...document.querySelectorAll('main button')].find((b) => re.test(b.textContent.trim()))?.click(); await wait(250); };
      const failures = [];
      const s = await import('/v5/js/store.js');
      s.resetToSeed();
      const errColor = (() => { const e = document.createElement('span'); e.className = 'err'; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; })();
      // A group in error: outlined in the error colour, data-pattern group-error, message as its last child.
      const inError = (name, g, errId) => {
        if (!g?.classList.contains('group-err')) { failures.push(`${name}: group not marked group-err`); return; }
        if (g.dataset.pattern !== 'group-error') failures.push(`${name}: data-pattern "${g.dataset.pattern}"`);
        const cs = getComputedStyle(g);
        if (cs.outlineStyle !== 'solid' || cs.outlineColor !== errColor) failures.push(`${name}: outline ${cs.outlineStyle} ${cs.outlineColor}, want solid ${errColor}`);
        if (g.lastElementChild?.id !== errId) failures.push(`${name}: message is not at the end of the group (last: ${g.lastElementChild?.id || g.lastElementChild?.className})`);
        for (const o of g.querySelectorAll('.opt, .tile, .seg button, .msel-btn')) {
          if (getComputedStyle(o).borderBottomColor === errColor) failures.push(`${name}: option "${o.textContent.trim().slice(0, 20)}" turned red`);
        }
      };

      await go('#/colaborar');
      await click(/^Enviar oferta$/);
      const fs = document.querySelector('fieldset.colab-types');
      inError('colaborar', fs, 'c-type-err');
      const ids = (fs?.getAttribute('aria-describedby') ?? '').split(' ');
      if (!ids.includes('c-types-note') || !ids.includes('c-type-err')) failures.push(`colaborar: fieldset aria-describedby "${ids.join(' ')}"`);
      if (document.querySelectorAll('#c-type-err').length !== 1) failures.push(`colaborar: ${document.querySelectorAll('#c-type-err').length} #c-type-err nodes`);
      const focused = document.activeElement;
      if (!(focused?.getAttribute('aria-describedby') ?? '').split(' ').includes('c-type-err')) failures.push('colaborar: focused type button is not described by the group message');
      const oi = document.querySelector('#c-other');
      if (!oi) failures.push('colaborar: #c-other missing');
      else {
        if (oi.getAttribute('aria-invalid') === 'true') failures.push('colaborar: Outro input turned invalid on its own');
        if (getComputedStyle(oi).borderColor === errColor) failures.push('colaborar: Outro input border is red');
      }
      const cleared = (how) => {
        const g = document.querySelector('fieldset.colab-types');
        if (g.classList.contains('group-err') || g.dataset.pattern === 'group-error' || document.querySelector('#c-type-err')) failures.push(`colaborar: group still in error after ${how}`);
        if (g.getAttribute('aria-describedby') !== 'c-types-note') failures.push(`colaborar: aria-describedby "${g.getAttribute('aria-describedby')}" after ${how}`);
      };
      // Picking a type clears the error at once, without submitting again.
      const pick = () => document.querySelector('fieldset.colab-types .tile, fieldset.colab-types .msel-row input');
      pick()?.click();
      await wait(100);
      cleared('choosing a type');
      pick()?.click(); // untick so the "Sair sem enviar?" leave guard does not hold the next route
      await wait(100);
      // The error comes back on the next empty submit, and writing in Outro alone clears it.
      await click(/^Enviar oferta$/);
      if (!document.querySelector('fieldset.colab-types.group-err')) failures.push('colaborar: error did not come back on a second empty submit');
      const oi2 = document.querySelector('#c-other');
      if (oi2) {
        oi2.value = 'Consertos';
        oi2.dispatchEvent(new Event('input', { bubbles: true }));
        await wait(100);
        cleared('writing in Outro');
        oi2.value = '';
        oi2.dispatchEvent(new Event('input', { bubbles: true }));
        await wait(50);
      }

      const fut = s.getProjects().find((p) => p.id === 'futsal');
      fut.signup.open = true;
      fut.signup.questions = [
        { id: 'q-g-yn', kind: 'yesno', label: 'Já participou antes?', help: '', required: true },
        { id: 'q-g-one', kind: 'single', label: 'Período', help: '', required: true, options: ['Manhã cedo', 'Manhã', 'Tarde', 'Fim da tarde', 'Noite'], allowOther: true },
        { id: 'q-g-many', kind: 'multi', label: 'Dias', help: '', required: true, options: ['Segunda', 'Quarta', 'Sexta'] }];
      s.saveProject(fut);
      await go('#/projetos/futsal/inscricao');
      for (let k = 0; k < 3 && !document.querySelector('[aria-labelledby="sf-q-g-yn-t"]'); k++) await click(/^(Começar|Continuar|Próxima)$/);
      const cont = () => click(/^(Continuar|Próxima)$/);
      for (const [qid, sel] of [['q-g-yn', '.seg button'], ['q-g-one', '.opts input'], ['q-g-many', '.opts input']]) {
        const grp = document.querySelector(`[aria-labelledby="sf-${qid}-t"]`);
        if (!grp) { failures.push(`inscricao ${qid}: not reached`); break; }
        if (!(grp.getAttribute('aria-describedby') ?? '').split(' ').includes(`sf-${qid}-e`)) failures.push(`inscricao ${qid}: group aria-describedby lacks sf-${qid}-e`);
        await cont();
        const ctl = document.querySelector('.sf-ctl');
        inError(`inscricao ${qid}`, ctl, `sf-${qid}-e`);
        const outro = document.querySelector(`#sf-${qid}-outro`);
        if (outro?.getAttribute('aria-invalid') === 'true') failures.push(`inscricao ${qid}: Qual? input turned invalid on its own`);
        ctl.querySelector(sel)?.click();
        await wait(100);
        if (ctl.classList.contains('group-err') || ctl.dataset.pattern === 'group-error') failures.push(`inscricao ${qid}: still in error after choosing`);
        if (qid === 'q-g-many') {
          // Unticking again and continuing brings the group error back.
          ctl.querySelector(sel)?.click();
          await wait(100);
          await cont();
          if (!ctl.classList.contains('group-err')) failures.push('inscricao q-g-many: error did not come back');
          ctl.querySelector(sel)?.click();
          await wait(100);
        }
        if (qid === 'q-g-one' && outro) {
          // "Outro" chosen with "Qual?" empty: only that input is in error, not the group.
          [...ctl.querySelectorAll('.opts input')].pop()?.click();
          await wait(100);
          await cont();
          if (ctl.classList.contains('group-err')) failures.push('inscricao Qual?: group outlined although only Qual? is wrong');
          if (outro.getAttribute('aria-invalid') !== 'true') failures.push('inscricao Qual?: input not aria-invalid');
          if (!(outro.getAttribute('aria-describedby') ?? '').includes(`sf-${qid}-e`)) failures.push('inscricao Qual?: input not described by the message');
          if (document.activeElement !== outro) failures.push('inscricao Qual?: focus not on Qual?');
          if ([...ctl.querySelectorAll('[role=radiogroup], .opts')].some((n) => n.getAttribute('aria-invalid') === 'true')) failures.push('inscricao Qual?: option group marked invalid');
          outro.value = 'À noite';
          outro.dispatchEvent(new Event('input', { bubbles: true }));
          await wait(100);
          if (outro.getAttribute('aria-invalid') === 'true') failures.push('inscricao Qual?: still invalid after typing');
        }
        await cont();
      }
      s.resetToSeed();
      location.hash = '#/';
      return { failures: [...new Set(failures)], groups: 4 };
    }) };
  }

  // §5 Home (v5-ui-patterns-issues.md): one filled action on Início (the Faixa's), sections as catalog
  // page-section, see-alls as catalog see-all, cards as catalog item-card with one link named by the
  // title, the lista clamped; moments belong to a published project. Returns { section, failures }.
  if (section === 'home') {
    return { section, ...await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const go = async (h) => { location.hash = '#/x'; await wait(80); location.hash = h; await wait(300); };
      const failures = [];
      const fail = (m) => failures.push(m);
      const s = await import('/v5/js/store.js');
      const { validateMoment, publicMoments, momentHiddenReason } = await import('/v5/js/moments.js');
      s.resetToSeed();
      const name = (n) => n.textContent.replace(/\s+/g, ' ').trim();
      const cardsOk = (where) => {
        const cards = [...document.querySelectorAll('main .item-card')];
        if (!cards.length) fail(`${where}: no item-card`);
        for (const c of cards) {
          if (c.dataset.pattern !== 'item-card' && !c.closest('[data-pattern="item-card"]')) fail(`${where}: card not tagged item-card`);
          const links = c.querySelectorAll('a[href]');
          const t = c.querySelector('.item-card-t');
          if (links.length !== 1) fail(`${where}: card "${t && name(t)}" has ${links.length} links`);
          else if (!t?.contains(links[0]) || name(links[0]) !== name(t)) fail(`${where}: card link is not the title`);
        }
        return cards;
      };

      await go('#/');
      const filled = [...document.querySelectorAll('main .btn--filled')].filter((b) => b.getClientRects().length);
      if (filled.length !== 1 || !filled[0].closest('.p-hero')) fail(`inicio: ${filled.length} filled buttons, want 1 in the Faixa`);
      if (!document.querySelector('main .p-hero .p-hero-img[src]')) fail('inicio: Faixa has no photo');
      const secs = [...document.querySelectorAll('main .pg-sec')];
      if (secs.length < 4) fail(`inicio: ${secs.length} page-sections, want at least 4`);
      for (const sec of secs) {
        if (sec.dataset.pattern !== 'page-section') fail('inicio: section not tagged page-section');
        if (!sec.querySelector(':scope > h2')) fail(`inicio: section without an h2 (${sec.className})`);
        const last = sec.lastElementChild;
        if (last?.classList.contains('btn') && !sec.classList.contains('pg-sec--cta')) fail(`inicio: section "${name(sec.querySelector('h2'))}" ends with a button`);
      }
      const cta = document.querySelectorAll('main .pg-sec--cta');
      if (cta.length !== 1 || cta[0] !== secs.at(-1)) fail(`inicio: ${cta.length} closing bands, want the last section`);
      const jumps = [...document.querySelectorAll('main .jump')];
      if (jumps.length < 2) fail(`inicio: ${jumps.length} see-alls, want at least 2`);
      for (const j of jumps) {
        if (j.dataset.pattern !== 'see-all') fail(`inicio: see-all "${name(j)}" not tagged see-all`);
        if (j.classList.contains('btn')) fail(`inicio: see-all "${name(j)}" styled as a button`);
      }
      const ownSeeAll = (sel) => document.querySelector(sel)?.closest('.pg-sec')?.querySelector('.jump');
      if (!ownSeeAll('main .svc')) fail('inicio: O que realizamos has no see-all');
      const p = document.querySelector('main .svc--clamp .svc-body p');
      if (!p) fail('inicio: lista not clamped');
      else if (getComputedStyle(p).webkitLineClamp !== '3') fail(`inicio: lista clamp ${getComputedStyle(p).webkitLineClamp}, want 3`);
      if (document.querySelector('main .svc li')?.dataset.pattern === 'item-card' || document.querySelector('main .svc .item-card')) fail('inicio: lista forced into cards');
      const homeCards = cardsOk('inicio');
      if (homeCards.some((c) => !c.classList.contains('item-card--compact'))) fail('inicio: cards not compact');
      if (!document.querySelector('main .pg-moments .item-card')) fail('inicio: Novidades has no cards');

      // Moments: every public card leads to a published project; saving one without a project fails.
      const projects = s.getProjects();
      const pub = new Set(projects.filter((x) => x.status === 'published').map((x) => x.id));
      await go('#/momentos');
      const mcards = cardsOk('momentos');
      for (const c of mcards) {
        const m = c.querySelector('a').getAttribute('href').match(/^#\/projetos\/([^?]+)\?momento=/);
        if (!m || !pub.has(m[1])) fail(`momentos: card "${name(c.querySelector('a'))}" does not lead to a published project`);
      }
      if (mcards.length !== publicMoments(s.getMoments(), projects).length) fail(`momentos: ${mcards.length} cards, want ${publicMoments(s.getMoments(), projects).length}`);
      if (!validateMoment({ date: '2026-12-01', title: 'Sem projeto' }).some((e) => e.field === 'projectId')) fail('moment without project validates');

      await go('#/projetos');
      if (cardsOk('projetos').some((c) => c.classList.contains('item-card--compact'))) fail('projetos: cards should be detailed');
      const inPage = document.querySelector('main .jump--in');
      if (!inPage || inPage.dataset.pattern === 'see-all') fail('projetos: "Ver momentos" jump missing or tagged see-all');
      if (document.querySelector('main .list-moments .jump')?.dataset.pattern !== 'see-all') fail('projetos: "Ver todos os momentos" not tagged see-all');

      // A moment on its project page is a region named by its title.
      const shownM = publicMoments(s.getMoments(), projects)[0];
      await go(`#/projetos/${shownM.projectId}?momento=${shownM.id}`);
      const art = document.getElementById(`momento-${shownM.id}`);
      const lab = art && document.getElementById(art.getAttribute('aria-labelledby'));
      if (!lab || name(lab) !== shownM.title) fail('detalhe: moment article not labelled by its title');

      // A published moment the site cannot show says why in the admin list.
      const reasons = [momentHiddenReason({ projectId: '' }, projects), momentHiddenReason({ projectId: 'costura' }, projects), momentHiddenReason({ projectId: shownM.projectId }, projects)];
      if (JSON.stringify(reasons) !== JSON.stringify(['no-project', 'project-hidden', null])) fail(`momentHiddenReason ${JSON.stringify(reasons)}`);
      s.saveMoment({ ...shownM, projectId: '' });
      await go('#/admin/momentos');
      const row = [...document.querySelectorAll('main tr')].find((r) => r.textContent.includes(shownM.title));
      if (name(row?.querySelector('[data-k="Situação"] .chip') ?? document.body) !== 'Fora do site: sem projeto') fail('admin momentos: orphan moment not flagged');

      // A Momentos block with nothing to show at the end of Início: the section before it still closes the page.
      s.resetToSeed();
      for (const m of s.getMoments()) s.saveMoment({ ...m, published: false });
      const ini = s.getPage('inicio');
      const mom = ini.blocks.find((b) => b.type === 'momentos');
      s.savePage({ ...ini, blocks: [...ini.blocks.filter((b) => b !== mom), mom] });
      await go('#/');
      const secs2 = [...document.querySelectorAll('main .pg-sec')];
      const cta2 = secs2.at(-1);
      if (!cta2?.classList.contains('pg-sec--cta') || !cta2.querySelector(':scope > .btn') || cta2.querySelector('.jump')) fail('inicio: trailing empty Momentos took the closing band away');
      s.resetToSeed();
      location.hash = '#/';
      return { failures: [...new Set(failures)] };
    }) };
  }

  return { section, failures: [`unknown section "${section}"`] };
}
