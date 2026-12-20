// Page rules (stands in for the API page service): block types, new block, validation, move, paragraphs, link targets and open projects.
// Pages are a fixed set; their content is a JSON list of blocks.
import { projectState } from './projects.js';
import { publicMoments } from './moments.js';

export const PAGE_IDS = ['inicio', 'quem-somos', 'o-que-realizamos'];

/** Public route of each page. */
export const PAGE_ROUTES = { inicio: '#/inicio', 'quem-somos': '#/quem-somos', 'o-que-realizamos': '#/o-que-realizamos' };

export const BLOCK_TYPES = [
  { id: 'faixa', label: 'Faixa de destaque', icon: 'home' },
  { id: 'titulo', label: 'Título', icon: 'text' },
  { id: 'texto', label: 'Texto', icon: 'doc' },
  { id: 'imagem', label: 'Imagem', icon: 'image' },
  { id: 'botao', label: 'Botão', icon: 'chev' },
  { id: 'lista', label: 'Lista de itens', icon: 'check-c' },
  { id: 'projetos', label: 'Projetos abertos', icon: 'apps' },
  { id: 'momentos', label: 'Momentos', icon: 'cal' },
  { id: 'contato', label: 'Fale conosco', icon: 'mail' },
];

export const blockType = (id) => BLOCK_TYPES.find((t) => t.id === id);

/** Internal destinations a Botão can point to: [hash, label]. */
export const LINK_TARGETS = [
  ['#/inicio', 'Início'],
  ['#/projetos', 'Projetos'],
  ['#/colaborar', 'Como posso colaborar'],
  ['#/transparencia', 'Transparência'],
  ['#/quem-somos', 'Quem somos'],
  ['#/o-que-realizamos', 'O que realizamos'],
  ['#/contato', 'Fale conosco (fim de Quem somos)'],
];

const FIELDS = {
  faixa: () => ({ title: '', text: '', buttonLabel: '', buttonLink: '#/projetos' }),
  titulo: () => ({ text: '' }),
  texto: () => ({ text: '' }),
  imagem: () => ({ src: '', alt: '', caption: '' }),
  botao: () => ({ label: '', link: '#/projetos' }),
  lista: () => ({ items: [{ title: '', text: '', src: '', alt: '' }] }),
  projetos: () => ({}),
  momentos: () => ({}),
  contato: () => ({}),
};

/**
 * Next block id `b-N` from the page's `nextSeq` counter, so an id is never reissued while
 * the page exists (a removed block restored by Desfazer cannot collide). Advances `page.nextSeq`.
 */
export function newBlock(type, page) {
  const fromIds = page.blocks.reduce((m, b) => Math.max(m, Number(/^b-(\d+)$/.exec(b.id)?.[1] ?? 0)), 0) + 1;
  const n = Math.max(page.nextSeq ?? 1, fromIds);
  page.nextSeq = n + 1;
  return { id: `b-${n}`, type, ...FIELDS[type]() };
}

const blank = (v) => !String(v ?? '').trim();

/** Save checks only stop an empty public page. Keys: `title`, `<blockId>.<field>`, `<blockId>.items.<i>.title`. */
export function validatePage(page) {
  const errors = {};
  if (blank(page.title)) errors.title = 'Escreva o título da página.';
  let contatos = 0;
  for (const b of page.blocks) {
    if (b.type === 'contato' && ++contatos > 1) errors[`${b.id}.type`] = 'A página só pode ter um bloco Fale conosco.';
    const k = (f) => `${b.id}.${f}`;
    switch (b.type) {
      case 'faixa': if (blank(b.title)) errors[k('title')] = 'Escreva o título da faixa.'; break;
      case 'titulo': if (blank(b.text)) errors[k('text')] = 'Escreva o título ou remova o bloco.'; break;
      case 'texto': if (blank(b.text)) errors[k('text')] = 'Escreva o texto ou remova o bloco.'; break;
      case 'imagem':
        if (!b.src) errors[k('src')] = 'Escolha uma imagem ou remova o bloco.';
        if (blank(b.alt)) errors[k('alt')] = 'Descreva a imagem para quem não enxerga.';
        break;
      case 'botao': if (blank(b.label)) errors[k('label')] = 'Escreva o texto do botão.'; break;
      case 'lista':
        if (!b.items?.length) errors[k('items')] = 'Adicione pelo menos um item ou remova o bloco.';
        (b.items ?? []).forEach((it, i) => {
          if (blank(it.title)) errors[k(`items.${i}.title`)] = 'Escreva o título do item.';
          if (it.src && blank(it.alt)) errors[k(`items.${i}.alt`)] = 'Descreva a imagem para quem não enxerga.';
        });
        break;
      default: break;
    }
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

/** New array with block i moved by delta (±1); out-of-range moves return an unchanged copy. */
export function moveBlock(blocks, i, delta) {
  const out = [...blocks];
  const j = i + delta;
  if (i < 0 || i >= out.length || j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Blank lines split paragraphs; a single line break stays inside its paragraph. */
export function paragraphs(text) {
  return String(text ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

/** Open projects, soonest deadline first (no deadline last), then title; at most `max`. */
export function openProjects(projects, todayIso, countFn, max = 3) {
  return projects
    .filter((p) => projectState(p, todayIso, countFn(p.id)) === 'open')
    .sort((a, b) => (a.signup.deadline || '9999').localeCompare(b.signup.deadline || '9999') || a.title.localeCompare(b.title, 'pt-BR'))
    .slice(0, max);
}

/** Início's Faixa photo: the newest past public moment's, else the newest any; without moments, an open project's cover. */
export function heroPhoto(moments, projects, todayIso, countFn) {
  const withPhoto = publicMoments(moments, projects).filter((m) => m.photos?.[0]).sort((a, b) => b.date.localeCompare(a.date));
  const m = withPhoto.find((x) => x.date <= todayIso) ?? withPhoto[0];
  if (m) return m.photos[0];
  return openProjects(projects, todayIso, countFn).find((p) => p.photos?.[0])?.photos[0] ?? null;
}

/** Store shape check for one page. */
export const isPage = (p) => p && typeof p.id === 'string' && typeof p.title === 'string' && Number.isInteger(p.nextSeq) && Array.isArray(p.blocks)
  && p.blocks.every((b) => b && typeof b.id === 'string' && FIELDS[b.type]);
