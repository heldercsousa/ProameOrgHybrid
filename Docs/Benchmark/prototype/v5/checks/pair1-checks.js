// Pair 1 check harness for Playwright MCP `browser_run_code_unsafe` (filename=).
// One function expression. Options come from the page URL query:
//   ?checks=audit&scope=<css selector list>   audit only the scoped elements (default: body)
// Returns { route, theme, width, failures: string[] }.
// Rules (design §7, strict WCAG AA): no overflow; text >= 4.5:1 (no large-text relaxation);
// non-text (input borders, .ico icons) >= 3:1; targets >= 48x48; visible focus on every control.
//   ?checks=data   Task 2: format.js + store.js contract (run on /v5/)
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
