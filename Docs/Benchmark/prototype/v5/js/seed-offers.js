// Seed Colaborar page (intro, help types, Pix text) and collaborator offers for prototype v5 (restored by ?reset=1).

import { COLAB_FIELDS, normalizeFields } from './fields.js';
import { otherType } from './offers.js';

export const seedColaborarPage = () => ({
  intro: 'Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.',
  types: [
    { id: 'dinheiro', label: 'Doação em dinheiro', description: 'Pix ou depósito, qualquer valor.', shown: true },
    { id: 'cesta', label: 'Cesta básica', description: 'Alimentos para as famílias atendidas.', shown: true },
    { id: 'alimentos', label: 'Alimentos ou lanche', description: 'Frutas, pães e lanche para as turmas.', shown: true },
    { id: 'servico', label: 'Mão de obra ou serviço', description: 'Reparos, transporte, cozinha e outros.', shown: true },
    { id: 'voluntariado', label: 'Voluntariado (aulas, monitoria, segurança)', description: 'Doar algumas horas do seu tempo.', shown: true },
    { id: 'formacao', label: 'Formação', description: 'Ensinar o que você sabe.', shown: true },
    otherType(),
  ],
  fields: normalizeFields(undefined, COLAB_FIELDS),
  // Sample data, not PROAME's real key.
  pix: 'Chave Pix (CNPJ): 00.000.000/0001-00 — PROAME. Depois de doar, avise pelo formulário para a equipe agradecer.',
});

const offer = (n, typeId, name, createdOn, status, extra = {}) => ({
  id: `OF-2026-${String(n).padStart(4, '0')}`, typeId, name, phone: '(61) 9 9' + String(n).repeat(3) + '-' + String(n).repeat(4),
  email: '', note: '', teamNote: '', createdOn, status, consentVersion: '2026-11', ...extra,
});

export function seedOffers() {
  return [
    offer(1, 'cesta', 'Maria José Ferreira', '2026-11-20', 'combinada', { email: 'maria.jose@exemplo.com.br' }),
    offer(2, 'servico', 'João Batista Lima', '2026-11-24', 'contato', { email: 'joao.lima@exemplo.com.br', note: 'Posso fazer pequenos reparos elétricos aos sábados.' }),
    offer(3, 'formacao', 'Ana Paula Souza', '2026-11-28', 'encerrada', { email: 'ana.souza@exemplo.com.br' }),
    offer(4, 'dinheiro', 'Carlos Eduardo Rocha', '2026-12-01', 'contato', { email: 'carlos.rocha@exemplo.com.br' }),
    offer(5, 'cesta', 'Mercado Bom Preço', '2026-12-03', 'nova', { email: 'contato@bompreco.exemplo.com.br', note: 'Doamos 10 cestas por mês.' }),
    offer(6, 'formacao', 'Lúcia Helena Prado', '2026-12-04', 'nova'),
  ];
}
