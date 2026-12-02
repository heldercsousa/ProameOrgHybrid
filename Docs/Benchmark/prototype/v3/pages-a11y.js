/* PROAME v3 prototype - S22 Testar acessibilidade (prototype-only, DESIGN 2.5, X26) and the accessibility simulators.
   Plain script, no build step. Registers window.ProamePages.acessibilidade. The simulators are session-only
   (sessionStorage key proame-v3-a11ysim, read before paint by the pre-paint script in index.html) and apply on every route
   through attributes on <html>; styles.css reads them. No network call, no personal data. */
(function () {
  'use strict';

  var KEY = 'proame-v3-a11ysim';
  var CVD = [
    ['nenhuma', 'Nenhuma'], ['protanopia', 'Protanopia'], ['deuteranopia', 'Deuteranopia'],
    ['tritanopia', 'Tritanopia'], ['acromatopsia', 'Acromatopsia']
  ];
  /* [state key, html attribute, banner name] */
  var SWITCHES = [
    ['large', 'data-sim-large', 'Texto maior'],
    ['focus', 'data-sim-focus', 'Destacar foco'],
    ['motion', 'data-sim-motion', 'Reduzir movimento'],
    ['spacing', 'data-sim-spacing', 'Espaçamento de texto'],
    ['structure', 'data-sim-structure', 'Mostrar estrutura']
  ];
  var root = document.documentElement;
  var state = read();
  var mo = null;
  var timer = 0;

  function esc(v) { return window.ProameUI ? window.ProameUI.esc(v) : String(v); }
  function read() {
    var s = {};
    try { s = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
    var out = { cvd: 'nenhuma' };
    SWITCHES.forEach(function (w) { out[w[0]] = s[w[0]] === true; });
    CVD.forEach(function (c) { if (s.cvd === c[0]) { out.cvd = c[0]; } });
    return out;
  }
  function save() {
    try {
      if (activeNames().length) { sessionStorage.setItem(KEY, JSON.stringify(state)); }
      else { sessionStorage.removeItem(KEY); }
    } catch (e) { /* storage unavailable: the simulators still work until reload */ }
  }
  function cvdName(id) { return CVD.filter(function (c) { return c[0] === id; })[0][1]; }
  function activeNames() {
    var names = [];
    SWITCHES.forEach(function (w) { if (state[w[0]]) { names.push(w[2]); } });
    if (state.cvd !== 'nenhuma') { names.push('Visão de cores: ' + cvdName(state.cvd)); }
    return names;
  }

  /* ---------- apply: attributes on <html>, banner, structure badges ---------- */
  function apply() {
    SWITCHES.forEach(function (w) {
      if (state[w[0]]) { root.setAttribute(w[1], ''); } else { root.removeAttribute(w[1]); }
    });
    if (state.cvd !== 'nenhuma') { root.setAttribute('data-sim-cvd', state.cvd); } else { root.removeAttribute('data-sim-cvd'); }
    banner();
    badges();
    syncControls();
  }
  function banner() {
    var el = document.getElementById('sim-banner');
    var names = activeNames();
    if (!names.length) { if (el) { el.remove(); } return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'sim-banner';
      el.className = 'sim-banner';
      el.setAttribute('role', 'region');
      el.setAttribute('aria-label', 'Simulação de acessibilidade');
      document.body.insertBefore(el, document.getElementById('site-header'));
    }
    el.innerHTML = '<p><span class="sim-icon" aria-hidden="true">i</span> Simulação de acessibilidade ativa: ' +
      esc(names.join(', ')) + '.</p><div class="sim-banner-actions">' +
      '<button type="button" class="btn btn-outline" data-sim-off>Desligar tudo</button> ' +
      '<a href="index.html#/acessibilidade">Testar acessibilidade</a></div>';
  }
  function offAll() {
    SWITCHES.forEach(function (w) { state[w[0]] = false; });
    state.cvd = 'nenhuma';
    save();
    apply();
    if (window.ProameUI) { window.ProameUI.toast('Simulações desligadas.'); }
  }

  /* Alt-text badges for "Mostrar estrutura": absolutely positioned, so they never move the layout. */
  function badges() {
    if (mo) { mo.disconnect(); }
    document.querySelectorAll('.sim-badge').forEach(function (b) { b.remove(); });
    if (state.structure) {
      document.querySelectorAll('img').forEach(function (img) {
        var alt = img.getAttribute('alt');
        var b = document.createElement('span');
        b.className = 'sim-badge';
        b.textContent = alt ? 'alt: ' + alt : 'decorativa';
        img.insertAdjacentElement('afterend', b);
      });
      if (mo) { mo.observe(document.body, { childList: true, subtree: true }); }
    }
  }
  function watch() {
    if (typeof MutationObserver === 'undefined') { return; }
    mo = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(badges, 120);
    });
  }

  /* ---------- S22 controls ---------- */
  function syncControls() {
    document.querySelectorAll('[data-sim-switch]').forEach(function (b) {
      b.setAttribute('aria-checked', String(state[b.getAttribute('data-sim-switch')]));
    });
    var sel = document.getElementById('sim-cvd');
    if (sel) { sel.value = state.cvd; }
  }
  function switchHtml(key, label, help) {
    var id = 'sim-sw-' + key;
    return '<div class="sim-row"><button type="button" role="switch" class="sim-switch" id="' + id + '" data-sim-switch="' + key +
      '" aria-checked="false" aria-describedby="' + id + '-help"><span class="sim-track" aria-hidden="true"></span>' +
      '<span class="sim-label">' + esc(label) + '</span></button><p class="caption" id="' + id + '-help">' + esc(help) + '</p></div>';
  }
  function tasks(items) {
    return '<h3>Tarefas para testar</h3><ol>' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>';
  }
  function section(id, title, body) {
    return '<section class="card sim-section" aria-labelledby="' + id + '"><h2 id="' + id + '">' + esc(title) + '</h2>' + body + '</section>';
  }
  function expected(text) { return '<p class="sim-expected"><strong>Resultado esperado:</strong> ' + esc(text) + '</p>'; }

  function render(main) {
    document.title = window.PROAME_V3_SEED.org.name + ' – Testar acessibilidade (v3)';
    var cvdOptions = CVD.map(function (c) { return '<option value="' + c[0] + '">' + esc(c[1]) + '</option>'; }).join('');
    main.innerHTML = '<div class="wrap section sim-page">' +
      '<h1>Testar acessibilidade</h1>' +
      '<p class="lead mt-3">Aqui você testa os recursos de acessibilidade do site sem instalar nada. Use os leitores de tela do seu aparelho e as simulações desta página.</p>' +
      '<div class="alert-info" role="note"><span class="alert-icon" aria-hidden="true">i</span>' +
        '<p>Estas simulações ajudam a revisar, mas não substituem testes com pessoas com deficiência. Antes de publicar, recomendamos uma sessão com 1 ou 2 beneficiários com deficiência.</p></div>' +
      '<p class="mt-4"><button type="button" class="btn btn-outline" data-sim-off>Desligar tudo</button></p>' +
      '<div class="sim-sections mt-5">' +
      section('sim-a1', 'Cegueira (leitor de tela)',
        '<p>Leitores de tela leem o site em voz alta. Cada aparelho já traz um.</p><ul>' +
        '<li>Windows: Narrador, com <kbd>Ctrl</kbd> + <kbd>Win</kbd> + <kbd>Enter</kbd>.</li>' +
        '<li>macOS: VoiceOver, com <kbd>Cmd</kbd> + <kbd>F5</kbd>.</li>' +
        '<li>iPhone e iPad: Ajustes &gt; Acessibilidade &gt; VoiceOver.</li>' +
        '<li>Android: Configurações &gt; Acessibilidade &gt; TalkBack.</li>' +
        '<li>Chromebook: ChromeVox, com <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Z</kbd>.</li></ul>' +
        tasks(['Pule direto para o conteúdo com o link “Ir para o conteúdo”.', 'Encontre um projeto e faça a inscrição.', 'Envie uma oferta de colaboração.', 'Baixe um edital na Transparência.']) +
        expected('cada controle é anunciado com nome e tipo; os erros são lidos quando aparecem; a situação é dita em palavras, não só por cor.')) +
      section('sim-a2', 'Baixa visão',
        '<p>Aumente o zoom do navegador para 200% (<kbd>Ctrl</kbd> + <kbd>+</kbd> ou <kbd>Cmd</kbd> + <kbd>+</kbd>) e ligue a opção abaixo.</p>' +
        switchHtml('large', 'Texto maior', 'Aumenta o tamanho do texto em 25%.') +
        tasks(['Abra a página inicial e a lista de projetos.', 'Preencha o formulário de inscrição.']) +
        expected('nenhum conteúdo é cortado, não há rolagem para o lado e nada fica sobreposto.')) +
      section('sim-a3', 'Daltonismo',
        '<p>Simula como as cores aparecem para quem tem daltonismo. Vale para todas as telas do site.</p>' +
        '<div class="sim-row"><label for="sim-cvd" class="sim-field-label">Simular visão de cores</label>' +
        '<select class="input sim-select" id="sim-cvd">' + cvdOptions + '</select></div>' +
        tasks(['Veja a lista de projetos e as etiquetas de situação.', 'Envie um formulário com erro e leia a mensagem.']) +
        expected('todo status, etiqueta e erro continua legível, porque tem ícone e palavra, nunca só cor.')) +
      section('sim-a4', 'Uso só com teclado (deficiência motora)',
        '<p>Teclas: <kbd>Tab</kbd> avança, <kbd>Shift</kbd> + <kbd>Tab</kbd> volta, <kbd>Enter</kbd> e <kbd>Espaço</kbd> acionam, <kbd>Esc</kbd> fecha, setas movem entre opções.</p>' +
        switchHtml('focus', 'Destacar foco', 'Mostra um contorno grosso, de 4 px, no item em foco.') +
        tasks(['Navegue por todo o menu só com o teclado.', 'Abra e feche o menu lateral e um diálogo.', 'Envie a inscrição sem usar o mouse.']) +
        expected('tudo é alcançável; o foco está sempre visível; o menu e os diálogos mantêm o foco dentro e devolvem ao fechar; os alvos têm pelo menos 48 px.')) +
      section('sim-a5', 'Movimento e leitura (deficiência cognitiva, sensibilidade a movimento)',
        '<p>Duas opções ajudam quem se incomoda com movimento ou tem dificuldade para ler.</p>' +
        switchHtml('motion', 'Reduzir movimento', 'Tem o mesmo efeito da configuração do sistema “reduzir movimento”.') +
        switchHtml('spacing', 'Espaçamento de texto', 'Altura da linha 1,5; parágrafos com o dobro do espaço; letras e palavras mais afastadas.') +
        tasks(['Abra o menu lateral e veja se algo se move.', 'Leia a página Quem somos com o espaçamento ligado.']) +
        expected('nenhuma animação; nenhum texto cortado ou sobreposto com o espaçamento extra.')) +
      section('sim-a6', 'Estrutura da página',
        '<p>Mostra o esqueleto que o leitor de tela enxerga.</p>' +
        switchHtml('structure', 'Mostrar estrutura', 'Contorna cabeçalho, menu, conteúdo e rodapé, marca os títulos (h1, h2...) e mostra o texto alternativo de cada imagem.') +
        tasks(['Confira se cada página tem um só título h1.', 'Confira se os títulos seguem a ordem.', 'Confira se cada imagem tem descrição ou aparece como decorativa.']) +
        expected('um h1 por página, títulos em ordem e toda imagem descrita.')) +
      '</div></div>';
    main.firstElementChild.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-sim-switch]') : null;
      if (!b) { return; }
      var key = b.getAttribute('data-sim-switch');
      state[key] = !state[key];
      save();
      apply();
    });
    main.firstElementChild.addEventListener('change', function (ev) {
      if (ev.target.id !== 'sim-cvd') { return; }
      state.cvd = ev.target.value;
      save();
      apply();
    });
    syncControls();
    badges();
  }

  document.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('[data-sim-off]')) { offAll(); }
  });

  window.ProamePages = window.ProamePages || {};
  window.ProamePages.acessibilidade = render;

  watch();
  apply();
})();
