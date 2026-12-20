// Seed content for the three fixed pages (pt-BR). Everything here is editable in admin Páginas.
// Texts follow the content of the current proame.org (missão, sede, serviços); photos are samples.

export function seedPages() {
  return [
    {
      id: 'inicio',
      nextSeq: 12,
      title: 'Início',
      blocks: [
        { id: 'b-1', type: 'faixa', title: 'Cuidar e capacitar para mudar destinos.', text: 'O PROAME é uma associação sem fins lucrativos de Gama (DF). Apoiamos famílias com cestas básicas, cursos, esporte, arte e encaminhamento para cuidados de saúde e apoio emocional.', buttonLabel: 'Ver projetos', buttonLink: '#/projetos' },
        { id: 'b-2', type: 'projetos' },
        { id: 'b-6', type: 'momentos' },
        { id: 'b-7', type: 'titulo', text: 'O que realizamos' },
        { id: 'b-8', type: 'lista', items: [
          { title: 'Cursos e formação', text: 'Informática, cozinha e panificação, cuidador de idosos e recepção.', src: 'assets/samples/informatica-1.jpg', alt: 'Turma de adultos e idosos em frente aos computadores do laboratório (imagem ilustrativa)' },
          { title: 'Esporte e arte', text: 'Jiu-Jitsu, musicalização e canto para crianças, jovens e adultos.', src: 'assets/samples/jiujitsu-1.jpg', alt: 'Crianças de kimono enfileiradas no tatame, com o professor à frente (imagem ilustrativa)' },
          { title: 'Bazar solidário', text: 'Roupas e utensílios doados, a preços simbólicos.', src: 'assets/samples/costura-1.jpg', alt: 'Araras com roupas organizadas no bazar da sede (imagem ilustrativa)' },
          { title: 'Cuidado e acolhimento', text: 'Cestas básicas, encaminhamento para saúde e apoio emocional e ajuda a pessoas em situação de rua.', src: 'assets/samples/bale-2.jpg', alt: 'Crianças e famílias sentadas no salão da sede (imagem ilustrativa)' },
        ] },
        { id: 'b-9', type: 'botao', label: 'Ver tudo o que realizamos', link: '#/o-que-realizamos' },
        { id: 'b-10', type: 'titulo', text: 'Quer ajudar?' },
        { id: 'b-4', type: 'texto', text: 'Você pode doar, entregar uma cesta básica, oferecer seu trabalho ou ensinar o que sabe. Vivemos de doações e do trabalho voluntário.' },
        { id: 'b-11', type: 'botao', label: 'Como posso colaborar', link: '#/colaborar' },
      ],
    },
    {
      id: 'quem-somos',
      nextSeq: 14,
      title: 'Quem somos nós',
      blocks: [
        { id: 'b-1', type: 'texto', text: 'Somos uma associação sem fins lucrativos, criada em 2015, que enfrenta a vulnerabilidade social em Gama (DF). Entregamos cestas básicas, encaminhamos para atendimento de saúde e apoio emocional, oferecemos cursos para o trabalho e ajudamos pessoas em situação de rua.' },
        { id: 'b-2', type: 'imagem', src: 'assets/samples/futsal-1.jpg', alt: 'Crianças de kimono enfileiradas no tatame do salão da sede (imagem ilustrativa)', caption: 'Turma reunida no salão da sede.' },
        { id: 'b-3', type: 'titulo', text: 'Nossa missão' },
        { id: 'b-4', type: 'texto', text: 'Cuidar e capacitar para mudar destinos. Identificamos situações de vulnerabilidade, principalmente de idosos, mulheres e crianças, e oferecemos alimento, cursos, esporte, arte e cuidado com a saúde.' },
        { id: 'b-7', type: 'titulo', text: 'Nossa casa' },
        { id: 'b-8', type: 'texto', text: 'Funcionamos em Gama, em um espaço compartilhado com a igreja Rede Esperança: três salões, cozinha industrial, salas de aula, laboratório de informática e consultórios de psicologia, odontologia e nutrição.' },
        { id: 'b-9', type: 'titulo', text: 'Projeto Salvação' },
        { id: 'b-10', type: 'texto', text: 'Aulas gratuitas de Jiu-Jitsu para crianças, jovens e adolescentes, conduzidas por um faixa-preta voluntário.' },
        { id: 'b-11', type: 'titulo', text: 'Como nos mantemos' },
        { id: 'b-12', type: 'texto', text: 'Doações e trabalho de voluntários, professores e parceiros da comunidade sustentam tudo isso. Prestamos contas na página Transparência.' },
        { id: 'b-5', type: 'botao', label: 'Como posso colaborar', link: '#/colaborar' },
        { id: 'b-13', type: 'contato' },
      ],
    },
    {
      id: 'o-que-realizamos',
      nextSeq: 10,
      title: 'O que realizamos',
      blocks: [
        { id: 'b-1', type: 'texto', text: 'Além das cestas básicas e dos encaminhamentos, mantemos atividades para crianças, jovens, adultos e idosos de Gama e região.' },
        { id: 'b-2', type: 'lista', items: [
          { title: 'Bazar solidário', text: 'Roupas e utensílios doados, a preços simbólicos. A renda ajuda a manter os projetos.', src: 'assets/samples/costura-1.jpg', alt: 'Araras com roupas organizadas no bazar da sede (imagem ilustrativa)' },
          { title: 'Jiu-Jitsu', text: 'Aulas para crianças, jovens e adolescentes no Projeto Salvação: disciplina, respeito e saúde no tatame.', src: 'assets/samples/jiujitsu-1.jpg', alt: 'Crianças de kimono enfileiradas no tatame, com o professor à frente (imagem ilustrativa)' },
          { title: 'Informática', text: 'Do primeiro clique ao currículo pronto, para jovens, adultos e a melhor idade.', src: 'assets/samples/informatica-1.jpg', alt: 'Turma de adultos e idosos em frente aos computadores do laboratório (imagem ilustrativa)' },
        ] },
        { id: 'b-5', type: 'titulo', text: 'Contamos ainda com' },
        { id: 'b-6', type: 'lista', items: [
          { title: 'Cozinha e panificação', text: 'Aprendizado prático para fazer em casa ou gerar renda.', src: '', alt: '' },
          { title: 'Musicalização e canto', text: 'Primeiros passos na música, em grupo.', src: '', alt: '' },
          { title: 'Cuidador de idosos', text: 'Formação para cuidar com segurança e atenção.', src: '', alt: '' },
          { title: 'Recepção', text: 'Atendimento ao público para quem busca trabalho.', src: '', alt: '' },
        ] },
        { id: 'b-4', type: 'botao', label: 'Ver projetos', link: '#/projetos' },
      ],
    },
  ];
}
