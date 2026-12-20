// Catalog usage gate for Playwright MCP `browser_run_code_unsafe` (same shape as round2-checks.js).
// Spec: BACKLOG "Catalog usage gate" (guidelines group, 2026-12-19). Open from the prototype root:
//   v5/index.html?checks=catalog&hoje=2026-12-05
// Visits every public and admin route reachable by links from the start pages, then:
//   failures  a data-pattern value that the catalog (identity/catalog.html) does not have
//   untagged  inputs, buttons and dialogs with no data-pattern on them or an ancestor: report only,
//             until the UI patterns round names them (then they move to failures)
// Each UI patterns round item adds its own assertions as a new section here:
//   phone     §2 Telefone, v5/index.html?checks=phone&hoje=2026-12-05
//   labels    §4 Field labels, v5/index.html?checks=labels&hoje=2026-12-05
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

  return { section, failures: [`unknown section "${section}"`] };
}
