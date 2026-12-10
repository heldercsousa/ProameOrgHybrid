// Sample moments, all fictional. Photos are the generated sample illustrations.

const sample = (file, alt) => ({ src: `assets/samples/${file}`, alt });

export const seedMoments = () => [
  {
    id: 'mostra-de-danca', date: '2026-10-10', title: 'Mostra de dança das turmas',
    text: 'As turmas de balé apresentaram o que ensaiaram durante o semestre para as famílias.',
    photos: [sample('bale-1.jpg', 'Ilustração de exemplo da turma de balé'), sample('bale-2.jpg', 'Ilustração de exemplo do ensaio de balé')],
    projectId: 'bale', video: '', published: true,
  },
  {
    id: 'manha-de-esporte', date: '2026-11-14', title: 'Manhã de esporte na quadra',
    text: 'Jogos curtos entre as turmas, com lanche no final.',
    photos: [sample('futsal-1.jpg', 'Ilustração de exemplo de uma turma de futsal')],
    projectId: 'futsal', video: 'https://www.youtube.com/watch?v=exemplo', published: true,
  },
  {
    id: 'feira-de-leitura', date: '2027-02-13', title: 'Feira de leitura e reforço escolar',
    text: 'Manhã aberta às famílias, com troca de livros e atividades para as crianças.',
    photos: [sample('reforco-1.jpg', 'Ilustração de exemplo de crianças estudando')],
    projectId: '', video: '', published: true,
  },
];
