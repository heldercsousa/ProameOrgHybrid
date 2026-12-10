// Project rules: lifecycle state, status chips and publish validation. Stands in for the API's project service.

/** draft → past (ended) → continuous or noform (no signup form) → closed (signup off or deadline gone) → full (vacancies taken) → open. */
export function projectState(p, todayIso, count) {
  if (p.status !== 'published') return 'draft';
  if (p.endDate && p.endDate < todayIso) return 'past';
  const s = p.signup || {};
  if (s.noForm) return p.endDate ? 'noform' : 'continuous';
  if (!s.open || (s.deadline && s.deadline < todayIso)) return 'closed';
  if (s.vacancies && count >= s.vacancies) return 'full';
  return 'open';
}

const ADMIN = {
  draft: { label: 'Rascunho', cls: 'chip--soon' },
  open: { label: 'No site, inscrições abertas', cls: 'chip--ok' },
  closed: { label: 'No site, inscrições encerradas', cls: 'chip--closed' },
  continuous: { label: 'Atividade contínua', cls: 'chip--ok' },
  noform: { label: 'Sem inscrição no site', cls: 'chip--closed' },
};
const PUBLIC = {
  open: { label: 'Inscrições abertas', cls: 'chip--ok' },
  closed: { label: 'Inscrições encerradas', cls: 'chip--closed' },
  full: { label: 'Vagas preenchidas', cls: 'chip--closed' },
  continuous: { label: 'Atividade contínua', cls: 'chip--ok' },
  noform: { label: 'Sem inscrição no site', cls: 'chip--closed' },
};

/** <!-- MudChip T="string" Color per state --> */
/** Free vacancies (never below 0), or null when the project has no limit. */
export const remainingVacancies = (p, count) => (p.signup?.vacancies ? Math.max(0, p.signup.vacancies - count) : null);

export const adminChip = (state) => ADMIN[state] ?? ADMIN.closed;
export const publicChip = (state) => PUBLIC[state] ?? PUBLIC.closed;

/** Everything that blocks "Publicar", grouped by editor tab. Empty array = publishable. */
export function validateForPublish(p) {
  const errors = [];
  const add = (tab, field, message) => errors.push({ tab, field, message });
  if (!String(p.title ?? '').trim()) add('projeto', 'title', 'Preencha o campo Título.');
  if (!String(p.type ?? '').trim()) add('projeto', 'type', 'Escolha um Tipo para o projeto.');
  const photos = p.photos ?? [];
  if (photos.length === 0) add('projeto', 'photos', 'Adicione uma foto de capa.');
  photos.forEach((ph, i) => {
    if (!String(ph.alt ?? '').trim()) add('projeto', `photo-${i}`, i === 0 ? 'Descreva a foto de capa.' : `Descreva a foto ${i + 1}.`);
  });
  const s = p.signup ?? {};
  if (s.open && !(s.questions ?? []).length) add('inscricao', 'questions', 'Adicione pelo menos uma pergunta ou desligue as inscrições.');
  if (s.noForm && !String(s.howToJoin ?? '').trim()) add('inscricao', 'howToJoin', 'Escreva como participar.');
  return errors;
}
