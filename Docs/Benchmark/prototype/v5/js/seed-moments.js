// Sample moments, all fictional. Photos are AI-generated illustrations (subjects invented, none is a real person).

const sample = (file, alt) => ({ src: `assets/samples/${file}`, alt });

export const seedMoments = () => [
  {
    id: 'mostra-de-danca', date: '2026-10-10', title: 'Mostra de dança das turmas',
    text: 'As turmas de balé apresentaram o que ensaiaram durante o semestre para as famílias.',
    photos: [sample('bale-1.jpg', 'Grupo de jovens cantando no palco, com luzes coloridas (imagem ilustrativa)'), sample('bale-2.jpg', 'Crianças e famílias sentadas no salão da sede (imagem ilustrativa)')],
    projectId: 'bale', video: '', published: true,
  },
  {
    id: 'manha-de-esporte', date: '2026-11-14', title: 'Manhã de esporte na quadra',
    text: 'Jogos curtos entre as turmas, com lanche no final.',
    photos: [sample('futsal-1.jpg', 'Crianças de kimono enfileiradas no tatame do salão da sede (imagem ilustrativa)')],
    projectId: 'futsal', video: 'https://www.youtube.com/watch?v=exemplo', published: true,
  },
  {
    id: 'feira-de-leitura', date: '2027-02-13', title: 'Feira de leitura e reforço escolar',
    text: 'Manhã aberta às famílias, com troca de livros e atividades para as crianças.',
    photos: [sample('reforco-1.jpg', 'Crianças brincando e estudando em uma sala com mesa e brinquedos (imagem ilustrativa)')],
    projectId: 'clube-de-leitura', video: '', published: true,
  },
];
