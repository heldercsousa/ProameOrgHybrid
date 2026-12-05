// Pair 1 check harness for Playwright MCP `browser_run_code_unsafe` (filename=).
// One function expression. Options come from the page URL query:
//   ?checks=audit&scope=<css selector list>   audit only the scoped elements (default: body)
// Returns { route, theme, width, failures: string[] }.
// Rules (design §7, strict WCAG AA): no overflow; text >= 4.5:1 (no large-text relaxation);
// non-text (input borders, .ico icons) >= 3:1; targets >= 48x48; visible focus on every control.
//   ?checks=data   Task 2: format.js + store.js contract (run on /v5/)
//   ?checks=ui     Task 3: reset, dialogs, toast, router (run on /v5/)
async (page) => {
  // The runner sandbox has no URL global; read the query in the page instead.
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || 'audit');

  // ---------- section: data ----------
  if (section === 'data') {
    return await page.evaluate(async () => {
      const failures = [];
      const errors = [];
      const origError = console.error;
      console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };
      const eq = (label, got, want) => { if (got !== want) failures.push(`${label}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
      try {
        const f = await import('/v5/js/format.js');
        const s = await import('/v5/js/store.js');
        eq('formatBytes(327680)', f.formatBytes(327680), '320 KB');
        eq('formatBytes(1468006)', f.formatBytes(1468006), '1,4 MB');
        eq('formatBytes(10485760)', f.formatBytes(10485760), '10 MB');
        eq('formatBytes(643)', f.formatBytes(643), '1 KB');
        eq('formatDayMonth', f.formatDayMonth('2026-03-14'), '14 de março');
        eq('formatFullDate', f.formatFullDate('2026-03-14'), '14 de março de 2026');

        const base = location.pathname;
        const d = new Date();
        const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        history.replaceState(null, '', base + '?checks=data&hoje=2026-12-05');
        eq('today() valid hoje', s.today(), '2026-12-05');
        history.replaceState(null, '', base + '?checks=data&hoje=2026-13-40');
        eq('today() invalid hoje', s.today(), local);
        history.replaceState(null, '', base + '?checks=data');

        localStorage.setItem('proame-v5-editais', '{bad');
        eq('editais after bad JSON', s.getEditais().length, 7);
        localStorage.removeItem('proame-v5-settings');
        eq('settings after removal', s.getSettings().editalMaxMb, 10);

        s.saveEditais([]);
        let fired = 0;
        s.onChange(() => { fired++; });
        s.resetToSeed();
        eq('reset restores seed', s.getEditais().length, 7);
        eq('onChange fired once', fired, 1);
        const seed = s.getEditais();
        eq('seed published count', seed.filter((e) => e.status === 'published').length, 6);
        eq('seed sha256', seed.every((e) => e.sha256 === '4ce1003b2501471bf7185ac12019439350af86fbff246cf2422e11a7ffb04ed6' && e.size === 643), true);
      } catch (e) {
        failures.push(`exception: ${e.message}`);
      } finally {
        console.error = origError;
      }
      if (errors.length) failures.push(`console errors: ${errors.join(' | ')}`);
      return { section: 'data', failures };
    });
  }

  // ---------- section: ui ----------
  // Task 3: ?reset=1, dialog a11y + focus, toast replacement, router fallback + h1 focus.
  if (section === 'ui') {
    const failures = [];
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    const origin = await page.evaluate(() => location.origin);

    await page.evaluate(() => localStorage.setItem('proame-v5-editais', '[]'));
    await page.goto(`${origin}/v5/?reset=1&checks=ui`);
    await page.waitForTimeout(200);
    const r = await page.evaluate(async () => {
      const s = await import('/v5/js/store.js');
      return { n: s.getEditais().length, search: location.search };
    });
    if (r.n !== 7) failures.push(`reset: ${r.n} editais, want 7`);
    if (r.search.includes('reset')) failures.push(`reset: URL still has reset (${r.search})`);

    // Dialog
    const d1 = await page.evaluate(async () => {
      const ui = await import('/v5/js/ui.js');
      const opener = document.createElement('button');
      opener.id = 'chk-opener';
      opener.textContent = 'Abrir';
      document.body.append(opener);
      opener.focus();
      window.__chkKeep = 0;
      ui.openDialog({
        title: 'Título do teste',
        body: '<p>Corpo</p>',
        actions: [
          { label: 'Manter', variant: 'text', onClick: () => { window.__chkKeep++; return false; } },
          { label: 'OK', variant: 'filled' },
        ],
      });
      const dlg = document.querySelector('[role="dialog"]');
      if (!dlg) return { err: 'no [role=dialog]' };
      const lab = document.getElementById(dlg.getAttribute('aria-labelledby') || '');
      return {
        modal: dlg.getAttribute('aria-modal'),
        label: lab ? lab.textContent.trim() : null,
        inside: dlg.contains(document.activeElement),
      };
    });
    if (d1.err) failures.push(`dialog: ${d1.err}`);
    else {
      if (d1.modal !== 'true') failures.push(`dialog: aria-modal=${d1.modal}`);
      if (d1.label !== 'Título do teste') failures.push(`dialog: aria-labelledby resolves to ${JSON.stringify(d1.label)}`);
      if (!d1.inside) failures.push('dialog: focus not moved inside on open');
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        const ok = await page.evaluate(() => document.querySelector('[role="dialog"]').contains(document.activeElement));
        if (!ok) { failures.push(`dialog: Tab #${i + 1} left the dialog`); break; }
      }
      await page.keyboard.press('Shift+Tab');
      if (!(await page.evaluate(() => document.querySelector('[role="dialog"]').contains(document.activeElement)))) failures.push('dialog: Shift+Tab left the dialog');
      await page.getByRole('button', { name: 'Manter' }).click();
      const kept = await page.evaluate(() => ({ open: !!document.querySelector('[role="dialog"]'), n: window.__chkKeep }));
      if (!kept.open || kept.n !== 1) failures.push(`dialog: action returning false should keep it open (open=${kept.open}, calls=${kept.n})`);
      await page.keyboard.press('Escape');
      const closed = await page.evaluate(() => ({ open: !!document.querySelector('[role="dialog"]'), focus: document.activeElement && document.activeElement.id }));
      if (closed.open) failures.push('dialog: Esc did not close it');
      if (closed.focus !== 'chk-opener') failures.push(`dialog: focus after Esc on #${closed.focus}, want #chk-opener`);
    }

    // confirmDialog: Cancelar first, resolves false on Cancelar
    const c = await page.evaluate(async () => {
      const ui = await import('/v5/js/ui.js');
      const p = ui.confirmDialog({ title: 'Confirma?', body: 'Texto', confirmLabel: 'Excluir', danger: true });
      const btns = [...document.querySelectorAll('[role="dialog"] button')].map((b) => b.textContent.trim());
      [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent.trim() === 'Cancelar').click();
      return { btns, result: await p, open: !!document.querySelector('[role="dialog"]') };
    });
    if (c.btns[0] !== 'Cancelar' || !c.btns.includes('Excluir')) failures.push(`confirm: buttons ${JSON.stringify(c.btns)}`);
    if (c.result !== false || c.open) failures.push(`confirm: Cancelar → result ${c.result}, open ${c.open}`);

    // Toast
    const t = await page.evaluate(async () => {
      const ui = await import('/v5/js/ui.js');
      ui.toast('A');
      ui.toast('B', { label: 'Ver', href: '#/x' });
      const snacks = [...document.querySelectorAll('.snack')];
      const a = snacks[0] && snacks[0].querySelector('a');
      return {
        n: snacks.length,
        text: snacks[0] ? snacks[0].textContent : '',
        link: a ? { t: a.textContent.trim(), h: a.getAttribute('href'), cls: a.className } : null,
        polite: snacks[0] ? !!snacks[0].closest('[aria-live="polite"]') : false,
      };
    });
    if (t.n !== 1) failures.push(`toast: ${t.n} snackbars, want 1`);
    if (!t.text.includes('B') || t.text.includes('A')) failures.push(`toast: text ${JSON.stringify(t.text)}`);
    if (!t.link || t.link.t !== 'Ver' || t.link.h !== '#/x' || !t.link.cls.includes('btn--text')) failures.push(`toast: link ${JSON.stringify(t.link)}`);
    if (!t.polite) failures.push('toast: not inside aria-live=polite');

    // Router: unknown hash → #/transparencia, h1 focused, title set
    await page.evaluate(async () => {
      const rt = await import('/v5/js/router.js');
      rt.addRoute('#/chk-a', (o) => { o.innerHTML = '<h1 tabindex="-1">Página A</h1>'; }, 'admin');
      if (!document.querySelector('h1') || location.hash !== '#/transparencia') {
        rt.addRoute('#/transparencia', (o) => { o.innerHTML = '<h1 tabindex="-1">Transparência</h1>'; }, 'public');
      }
      location.hash = '#/chk-a';
    });
    await page.waitForTimeout(100);
    await page.evaluate(() => { location.hash = '#/nao-existe'; });
    await page.waitForTimeout(200);
    const rr = await page.evaluate(() => ({
      hash: location.hash,
      focus: document.activeElement ? document.activeElement.tagName : null,
      h1: (document.querySelector('h1') || {}).textContent,
      title: document.title,
    }));
    if (rr.hash !== '#/transparencia') failures.push(`router: unknown hash → ${rr.hash}`);
    if (rr.focus !== 'H1') failures.push(`router: focus on ${rr.focus}, want H1`);
    if (rr.title !== `${(rr.h1 || '').trim()} · PROAME`) failures.push(`router: title ${JSON.stringify(rr.title)}`);

    if (errors.length) failures.push(`console errors: ${errors.join(' | ')}`);
    return { section: 'ui', failures };
  }

  const scope = await page.evaluate(() => new URLSearchParams(location.search).get('scope') || 'body');

  // Put the page in keyboard-modality so programmatic focus matches :focus-visible.
  await page.keyboard.press('Tab');

  return await page.evaluate((scopeSel) => {
    const failures = [];
    const roots = [...document.querySelectorAll(scopeSel)];
    if (!roots.length) failures.push(`scope "${scopeSel}" matched nothing`);

    // ---------- colour helpers ----------
    const parse = (s) => {
      if (!s || s === 'transparent') return [0, 0, 0, 0];
      let m = s.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
        return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
      }
      m = s.match(/color\(srgb\s+([^)]+)\)/);
      if (m) {
        const p = m[1].split(/[\s\/]+/).filter(Boolean).map(Number);
        return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1];
      }
      return null;
    };
    const over = (top, under) => {
      const a = top[3] + under[3] * (1 - top[3]);
      if (a === 0) return [0, 0, 0, 0];
      const c = (i) => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a;
      return [c(0), c(1), c(2), a];
    };
    const lum = (c) => {
      const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

    // Effective background behind el: composite ancestor backgrounds root-down.
    // Returns null when a background-image sits in the chain (not measurable here).
    const bgOf = (el) => {
      const chain = [];
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
        const c = parse(cs.backgroundColor);
        if (c && c[3] > 0) chain.push(c);
      }
      let acc = [255, 255, 255, 1];
      for (let i = chain.length - 1; i >= 0; i--) acc = over(chain[i], acc);
      return acc;
    };
    const opacityOf = (el) => {
      let o = 1;
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      return o;
    };
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      const cs = getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    const isVh = (el) => el.closest('.vh') !== null || (el.getBoundingClientRect().width <= 1 && el.getBoundingClientRect().height <= 1);
    const name = (el) => {
      const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      return `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''} "${t}"`;
    };

    // ---------- overflow ----------
    const de = document.documentElement;
    if (de.scrollWidth !== de.clientWidth) failures.push(`overflow: scrollWidth ${de.scrollWidth} != clientWidth ${de.clientWidth}`);

    for (const root of roots) {
      // ---------- text contrast ----------
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const seen = new Set();
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        if (!t.textContent.trim()) continue;
        const el = t.parentElement;
        if (!el || seen.has(el) || !visible(el) || isVh(el)) continue;
        seen.add(el);
        if (el.closest('svg, script, style')) continue;
        const bg = bgOf(el);
        if (!bg) continue;
        const fg = parse(getComputedStyle(el).color);
        if (!fg) { failures.push(`contrast: unparsed colour on ${name(el)}`); continue; }
        const ink = [fg[0], fg[1], fg[2], fg[3] * opacityOf(el)];
        const r = ratio(over(ink, bg), bg);
        if (r < 4.5) failures.push(`contrast ${r.toFixed(2)} < 4.5 on ${name(el)}`);
      }

      // ---------- non-text contrast ----------
      for (const el of root.querySelectorAll('.input, input:not([type=file]):not([type=checkbox]):not([type=radio]), select, textarea, .ico, .file-chosen')) {
        if (!visible(el) || isVh(el)) continue;
        const cs = getComputedStyle(el);
        const parentBg = bgOf(el.parentElement || el);
        if (!parentBg) continue;
        let c;
        if (el.classList.contains('ico')) c = parse(cs.color);
        else if (el.classList.contains('file-chosen')) continue; // decorative container; its controls are checked
        else c = parse(cs.borderTopColor);
        if (!c) continue;
        const r = ratio(over(c, parentBg), parentBg);
        if (r < 3) failures.push(`non-text ${r.toFixed(2)} < 3 on ${name(el)}`);
      }

      // ---------- targets ----------
      for (const el of root.querySelectorAll('button, a, input, select, textarea, label.btn, [role=button]')) {
        let box = el;
        if (el.matches('input[type=checkbox], input[type=radio]')) box = el.closest('label') || el;
        if (el.matches('input[type=file]')) box = el.closest('label') || el.parentElement.querySelector('label.btn') || el;
        if (!visible(box) || (box === el && isVh(el))) continue;
        const r = box.getBoundingClientRect();
        if (r.width < 48 || r.height < 48) failures.push(`target ${Math.round(r.width)}x${Math.round(r.height)} < 48 on ${name(box)}`);
      }

      // ---------- focus ----------
      const focusables = root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
      for (const el of focusables) {
        let ring = el;
        if (el.matches('input[type=file], input[type=checkbox], input[type=radio]')) ring = el.closest('label') || el.parentElement.querySelector('label.btn') || el;
        if (!visible(ring) && !el.matches('input[type=file]')) continue;
        el.focus();
        if (document.activeElement !== el) { failures.push(`focus: cannot focus ${name(el)}`); continue; }
        const cs = getComputedStyle(ring);
        const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
        const shadow = cs.boxShadow && cs.boxShadow !== 'none';
        if (!outline && !shadow) failures.push(`focus: no visible ring on ${name(ring)}`);
        el.blur();
      }
    }

    return {
      route: location.pathname + location.search + location.hash,
      theme: document.documentElement.getAttribute('data-theme') || 'light',
      width: innerWidth,
      failures,
    };
  }, scope);
}
