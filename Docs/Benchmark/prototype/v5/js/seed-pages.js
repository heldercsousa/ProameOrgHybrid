// Seed content for the three fixed pages (pt-BR). Everything here is editable in admin Páginas.

export function seedPages() {
  return [
    {
      id: 'inicio',
      nextSeq: 7,
      title: 'Início',
      blocks: [
        { id: 'b-1', type: 'faixa', title: 'Tem vaga para você.', text: 'Projetos gratuitos de esporte, arte e formação em Gama. A inscrição é feita pelo celular.', buttonLabel: 'Ver projetos', buttonLink: '#/projetos' },
        { id: 'b-2', type: 'projetos' },
        { id: 'b-6', type: 'momentos' },
        { id: 'b-3', type: 'titulo', text: 'Quem somos' },
        { id: 'b-4', type: 'texto', text: 'Uma organização de Gama (DF) que apoia famílias com cestas básicas, cursos e encaminhamento para cuidados de saúde e apoio emocional, e ajuda pessoas em situação de rua. Vivemos de doações e do trabalho voluntário.' },
        { id: 'b-5', type: 'botao', label: 'Conheça o PROAME', link: '#/quem-somos' },
      ],
    },
    {
      id: 'quem-somos',
      nextSeq: 7,
      title: 'Quem somos nós',
      blocks: [
        { id: 'b-1', type: 'texto', text: 'Somos uma associação sem fins lucrativos que apoia famílias de Gama. Entregamos cestas básicas, encaminhamos para atendimento de saúde e apoio emocional, oferecemos cursos e ajudamos pessoas em situação de rua.\n\nO que fazemos é mantido por doações e pelo trabalho de voluntários.' },
        { id: 'b-2', type: 'imagem', src: 'assets/samples/futsal-1.jpg', alt: 'Crianças de kimono enfileiradas no tatame do salão da sede (imagem ilustrativa)', caption: 'Turma reunida no salão da sede.' },
        { id: 'b-3', type: 'titulo', text: 'Como trabalhamos' },
        { id: 'b-4', type: 'texto', text: 'Voluntários, professores e parceiros da comunidade conduzem as atividades. Cada família é ouvida e recebe orientação sobre o caminho a seguir.\n\nPrestamos contas na página Transparência.' },
        { id: 'b-5', type: 'botao', label: 'Como posso colaborar', link: '#/colaborar' },
        { id: 'b-6', type: 'botao', label: 'Entre em contato', link: '#/contato' },
      ],
    },
    {
      id: 'o-que-realizamos',
      nextSeq: 5,
      title: 'O que realizamos',
      blocks: [
        { id: 'b-1', type: 'texto', text: 'Além das cestas básicas e dos encaminhamentos, mantemos atividades para crianças, jovens, adultos e idosos de Gama e região.' },
        { id: 'b-2', type: 'lista', items: [
          { title: 'Cozinha e panificação', text: 'Aprendizado prático para fazer em casa ou gerar renda.' },
          { title: 'Bazar solidário', text: 'Roupas e utensílios doados, a preços simbólicos.' },
          { title: 'Jiu-Jitsu', text: 'Disciplina, respeito e saúde no tatame.' },
          { title: 'Musicalização e canto', text: 'Primeiros passos na música, em grupo.' },
          { title: 'Cuidador de idosos', text: 'Formação para cuidar com segurança e atenção.' },
          { title: 'Informática', text: 'Do primeiro clique ao currículo pronto.' },
          { title: 'Recepção', text: 'Atendimento ao público para quem busca trabalho.' },
        ] },
        { id: 'b-3', type: 'imagem', src: 'assets/samples/costura-1.jpg', alt: 'Araras com roupas organizadas no bazar da sede (imagem ilustrativa)', caption: '' },
        { id: 'b-4', type: 'botao', label: 'Ver projetos', link: '#/projetos' },
      ],
    },
  ];
}
