// Seed contact page and messages for prototype v5 (restored by ?reset=1).
// Everything here is visibly fictional: the repository and the demo site are public.

export const seedContactPage = () => ({
  intro: 'Fale com a gente. Escreva sua dúvida e a equipe responde.',
  address: 'Endereço de exemplo, Gama - DF',
  phone: '(61) 90000-0000',
  email: 'contato@exemplo.org',
  instagram: '@exemplo',
  youtube: '@exemplo',
});

const message = (n, name, createdOn, status, text, extra = {}) => ({
  id: `MSG-2026-${String(n).padStart(4, '0')}`, name, email: '', phone: '', message: text, createdOn, status, consentVersion: '2026-11', ...extra,
});

export function seedMessages() {
  return [
    message(1, 'Pessoa de exemplo A', '2026-11-18', 'respondida', 'Gostaria de saber os horários das aulas.', { email: 'pessoa.a@exemplo.org' }),
    message(2, 'Pessoa de exemplo B', '2026-12-02', 'nova', 'Como faço para doar roupas para o bazar?', { phone: '(61) 90000-0001' }),
    message(3, 'Pessoa de exemplo C', '2026-12-04', 'nova', 'Posso visitar a sede num sábado?', { email: 'pessoa.c@exemplo.org' }),
  ];
}
