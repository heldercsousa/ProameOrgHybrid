// Public Acessibilidade page (Acessibilidade.razor, static SSR). Site structure, not routine content,
// so it is not a Páginas page; the final code may move it there if PROAME asks.
import { addRoute } from '../router.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function section(title, ...nodes) {
  // <!-- MudText Typo.h2 + MudText body / MudList -->
  const s = el('section', 'stack');
  s.append(el('h2', 't-h2', title), ...nodes);
  return s;
}

function render(main) {
  const h1 = el('h1', 't-h1', 'Acessibilidade');
  h1.tabIndex = -1;
  const lead = el('p', '', 'Queremos que todas as pessoas consigam usar este site, com ou sem deficiência, no celular ou no computador.');

  const list = el('ul', 'a11y-list');
  for (const t of [
    'Cores com contraste suficiente para leitura, no tema claro e no tema escuro.',
    'Tudo funciona pelo teclado, com o foco sempre visível.',
    'Tema escuro, no botão do topo da página.',
    'Botões e links com área de toque grande no celular.',
    'Títulos, rótulos e avisos que os leitores de tela conseguem ler.',
    'Textos simples e diretos.',
  ]) list.append(el('li', '', t));

  // <!-- MudButton Variant="Variant.Outlined" Href="mailto:..." (48 px target, not an inline link) -->
  const mail = el('a', 'btn btn--outlined', 'contato@proame.org');
  mail.href = 'mailto:contato@proame.org';
  const contact = el('div', 'stack');
  contact.append(el('p', '', 'Se alguma parte do site não funcionou para você, escreva para o e-mail abaixo e conte o que aconteceu. Vamos responder e corrigir.'), el('p', '', '').appendChild(mail).parentNode);

  main.replaceChildren(
    h1,
    lead,
    section('Nosso compromisso', el('p', '', 'Este site segue as Diretrizes de Acessibilidade para Conteúdo Web (WCAG) 2.1, no nível AA.')),
    section('O que o site oferece', list),
    section('Encontrou uma barreira?', contact, el('p', 'muted', 'Endereço de exemplo: o e-mail final será definido pela PROAME.')),
  );
}

addRoute('#/acessibilidade', render, 'public');
