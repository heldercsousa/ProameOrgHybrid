// Seed content for the three fixed pages (pt-BR). Everything here is editable in admin Páginas.

export function seedPages() {
  return [
    {
      id: 'inicio',
      nextSeq: 6,
      title: 'Início',
      blocks: [
        { id: 'b-1', type: 'faixa', title: 'Tem vaga para você.', text: 'Projetos gratuitos de esporte, arte e formação em Gama. A inscrição é feita pelo celular.', buttonLabel: 'Ver projetos', buttonLink: '#/projetos' },
        { id: 'b-2', type: 'projetos' },
        { id: 'b-3', type: 'titulo', text: 'Quem somos' },
        { id: 'b-4', type: 'texto', text: 'Uma organização social de Gama (DF). Oferecemos cursos, esporte e apoio às famílias da comunidade.' },
        { id: 'b-5', type: 'botao', label: 'Conheça o PROAME', link: '#/quem-somos' },
      ],
    },
    {
      id: 'quem-somos',
      nextSeq: 6,
      title: 'Quem somos',
      blocks: [
        { id: 'b-1', type: 'texto', text: 'O PROAME nasceu da vontade de moradores de Gama de oferecer às crianças e às famílias um lugar para aprender, praticar esporte e se encontrar.\n\nHoje somos uma organização social sem fins lucrativos. Tudo o que oferecemos é gratuito.' },
        { id: 'b-2', type: 'imagem', src: 'assets/samples/futsal-1.jpg', alt: 'Crianças jogando futsal na quadra da sede', caption: 'Treino de futsal na quadra da sede.' },
        { id: 'b-3', type: 'titulo', text: 'Como trabalhamos' },
        { id: 'b-4', type: 'texto', text: 'Voluntários, professores e parceiros da comunidade conduzem os projetos. As inscrições são abertas a todos, e as vagas seguem a ordem de chegada.\n\nPrestamos contas na página Transparência.' },
        { id: 'b-5', type: 'botao', label: 'Como posso colaborar', link: '#/colaborar' },
      ],
    },
    {
      id: 'o-que-realizamos',
      nextSeq: 5,
      title: 'O que realizamos',
      blocks: [
        { id: 'b-1', type: 'texto', text: 'Nossos serviços atendem crianças, jovens, adultos e famílias de Gama e região.' },
        { id: 'b-2', type: 'lista', items: [
          { title: 'Esporte', text: 'Futsal e outras modalidades, com professor de educação física.' },
          { title: 'Arte e cultura', text: 'Balé, dança e oficinas para crianças e adolescentes.' },
          { title: 'Cursos e formação', text: 'Informática, costura e reforço escolar.' },
          { title: 'Apoio às famílias', text: 'Cestas básicas e orientação para acessar serviços públicos.' },
        ] },
        { id: 'b-3', type: 'imagem', src: 'assets/samples/costura-1.jpg', alt: 'Mulheres costurando na oficina do PROAME', caption: '' },
        { id: 'b-4', type: 'botao', label: 'Ver projetos', link: '#/projetos' },
      ],
    },
  ];
}
