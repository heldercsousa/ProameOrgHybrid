/* PROAME v3 prototype - seed data (copied from v2 data.js). Plain script (no modules), works from file://. */
(function (global) {
  'use strict';

  function field(key, label, type, required, help, options) {
    return { key: key, label: label, type: type, required: required, help: help || '', options: options || [] };
  }

  function baseField(key, label, type, help) {
    var f = field(key, label, type, true, help, []);
    f.locked = true;
    return f;
  }

  /* R4-5 seeds: type settings (startRequired, endRequired, rule, min, max, numberKind) are set on the field after creation. */
  function withSettings(f, settings) {
    Object.keys(settings).forEach(function (k) { f[k] = settings[k]; });
    return f;
  }

  function answer(key, label, value) {
    return { key: key, label: label, value: value };
  }

  /* R3-5.1: Telefone and E-mail are not required by themselves; the R3-4 contact rule decides which one is. */
  var phoneBaseField = field('telefone', 'Telefone', 'phone', false, 'Com DDD, por exemplo (61) 99999-9999.', []);
  phoneBaseField.locked = true;
  var emailBaseField = field('email', 'E-mail', 'email', false, '', []);
  emailBaseField.locked = true;

  var BASE_FIELDS = [
    baseField('nome', 'Nome', 'text', 'Nome completo.'),
    baseField('endereco', 'Endereço', 'text', 'Rua, número e bairro.'),
    phoneBaseField,
    emailBaseField,
    baseField('cad_unico', 'CadÚnico', 'nis', 'Número do NIS no Cadastro Único do governo. Se não souber, procure o CRAS (Centro de Referência de Assistência Social) do seu bairro.')
  ];

  global.PROAME_V3_SEED = {
    session: false,

    consentText: 'Concordo que o PROAME use os meus dados pessoais só para organizar a minha participação e falar comigo. Posso pedir a remoção a qualquer momento.',

    pages: {
      home: {
        heroTitle: 'Amor e esperança em Gama (DF)',
        heroText: 'Identificamos vulnerabilidades sociais de idosos, mulheres e crianças e oferecemos condições para uma vida mais digna.',
        missionText: 'Identificar vulnerabilidades sociais de idosos, mulheres e crianças e oferecer condições para uma vida mais digna.'
      },
      quemSomos: {
        body: 'O PROAME – Projeto Amor e Esperança atua em Gama (DF), identificando vulnerabilidades sociais de idosos, mulheres e crianças.\n\nOferecemos cursos profissionalizantes, cestas básicas, esporte, palestras, arte, atendimento odontológico e psicológico e alimentos prontos, sempre buscando condições para uma vida mais digna.'
      },
      servicos: {
        intro: 'Conheça os serviços oferecidos pelo PROAME.'
      }
    },

    helpOffers: [
      { id: 'financeiro', title: 'Financeiramente', text: 'Uma doação mensal ou pontual ajuda a manter os cursos e as cestas.' },
      { id: 'cesta', title: 'Cesta básica', text: 'Doe alimentos ou apoie a compra de cestas para famílias atendidas.' },
      { id: 'servico', title: 'Mão de obra / Serviço', text: 'Profissionais podem oferecer horas de trabalho voluntário nas oficinas.' },
      { id: 'formacao', title: 'Formação', text: 'Quem tem conhecimento pode ministrar palestras ou cursos.' }
    ],
    collab: {
      profiles: ['Empresa', 'Professor', 'Monitor', 'Segurança', 'Outro'],
      contributions: ['Financeiramente', 'Cesta básica', 'Mão de obra / Serviço', 'Formação', 'Outro'],
      /* Card text for "Outro" (R2-H); the other cards reuse helpOffers text. */
      otherText: 'Outra forma de ajudar que não está listada. Descreva no campo abaixo.'
    },
    consentVersion: 5,
    termHistory: [
      { version: 1, date: '2026-10-02', note: 'Versão inicial do termo.' },
      { version: 2, date: '2026-11-20', note: 'Inclusão da finalidade de contato por WhatsApp.' },
      { version: 3, date: '2026-12-02', note: 'Inclusão do e-mail como contato opcional.' },
      { version: 4, date: '2026-12-02', note: 'Texto do consentimento em linguagem simples, com CadÚnico e pedido de remoção.' },
      { version: 5, date: '2026-12-04', note: 'Consentimento sem menção a CadÚnico e endereço (vale para inscrições e ofertas de colaboração).' }
    ],
    /* Term dialog body (DESIGN 7.3). Plain-language prototype text; the final legal text is reviewed by PROAME. */
    termBody: 'O PROAME usa os seus dados só para organizar o projeto e falar com você. (1) Quais dados: nome, endereço, telefone, número do CadÚnico e as respostas do formulário. (2) Para quê: confirmar a sua vaga, avisar sobre datas e entrar em contato, inclusive por WhatsApp. (3) Quem vê: apenas pessoas autorizadas da equipe do PROAME. Não vendemos nem repassamos os seus dados. (4) Por quanto tempo: enquanto o projeto durar e pelo prazo que a lei pedir. (5) Seus direitos: você pode pedir para ver, corrigir ou apagar os seus dados a qualquer momento, pelo e-mail contato@proame.org.',
    termNote: 'Texto de exemplo do protótipo. O texto jurídico final será revisado pelo PROAME.',

    /* Configurações (S18): edital cap in MB, allowed 1 to 50 (DESIGN F9); filterThreshold = projects needed before the O que temos filters show (R2-F5, 0 = always). Saved values are applied by pages-admin-system.js. */
    settings: { editalCapMb: 2, filterThreshold: 7 },
    admins: [
      { id: 'adm-1', name: 'Ana Ribeiro', role: 'Root', active: true, twoFactor: true, lastAccess: '2026-11-27T11:40:00.000Z', rootUntil: '' },
      { id: 'adm-2', name: 'Pedro Lima', role: 'Admin', active: true, twoFactor: true, lastAccess: '2026-11-25T14:05:00.000Z', rootUntil: '' },
      { id: 'adm-3', name: 'Lúcia Souza', role: 'Admin', active: false, twoFactor: false, lastAccess: '2026-09-30T09:12:00.000Z', rootUntil: '' }
    ],

    smtp: { host: 'smtp.exemplo.org', port: 587, user: 'noreply@exemplo.org', from: 'PROAME <noreply@exemplo.org>', passwordSet: true },
    notifications: { newSignup: true, newOffer: true, newEdital: false },

    auditLog: [
      { at: '2026-11-27T11:40:00.000Z', actor: 'Ana Ribeiro', event: 'Login com verificação em duas etapas' },
      { at: '2026-11-26T16:02:00.000Z', actor: 'Ana Ribeiro', event: 'Exportou CSV de inscrições' },
      { at: '2026-11-22T10:15:00.000Z', actor: 'Ana Ribeiro', event: 'Editou o termo LGPD (versão 2)' },
      { at: '2026-11-21T08:30:00.000Z', actor: 'Ana Ribeiro', event: 'Desativou o administrador Lúcia Souza' },
      { at: '2026-11-10T09:00:00.000Z', actor: 'Pedro Lima', event: 'Ativou a verificação em duas etapas' }
    ],

    releases: [
      { version: '0.8.0', date: '2026-12-02', items: [
        'Rodapé: contatos com ícone, botão de copiar ao lado do valor e endereço que abre o mapa em nova aba.',
        'Escolha única: a exibição pode ser automática, em botões ou em lista suspensa; o construtor avisa quando há muitas opções em botões.',
        'Tipos de campo: número inteiro ou decimal, valor em reais (R$), datas e horas com limites, intervalos de datas, de horas e de data e hora, com máscaras no padrão brasileiro.',
        'Construtor de formulários: "Regras de preenchimento" por tipo de campo, com verificações ao vivo, avisos e bloqueio ao salvar.'
      ] },
      { version: '0.7.0', date: '2026-12-02', items: [
        'Campo Qual? para Outro, telefone internacional, contato exigido configurável, rodapé em três colunas e serviços em duas colunas.'
      ] },
      { version: '0.6.0', date: '2026-12-01', items: [
        'Tema: botão no cabeçalho abre o menu Automático (segue o aparelho), Claro ou Escuro; a escolha fica salva no aparelho.',
        'Painel "Protótipo" (canto inferior esquerdo) reúne as opções de protótipo; o rodapé mostra só o conteúdo final.',
        'Contatos: ícone à esquerda em cada linha e botão para copiar telefone, WhatsApp, e-mail e endereço.',
        'O que temos: filtro de Situação (inscrições abertas, em andamento, encerrados) no lugar de Data; filtros aparecem a partir de N projetos, configurável em Configurações.',
        'Margens: títulos de Quem somos, O que realizamos e Transparência alinhados às demais páginas.',
        'Como posso colaborar: a escolha do tipo de colaboração é feita em cartões dentro do formulário, com a opção Outro.',
        'Máscaras de telefone, CEP e NIS (CadÚnico); novos tipos CEP e NIS no construtor de formulários.',
        'Editor de projetos: copiar campos de outro projeto, com substituição confirmada.',
        'Estados vazios nas listas públicas e no admin, com ação para limpar filtros.',
        'Leitor de tela: anúncios repetidos removidos e ícones decorativos ocultos.',
        'Dados da organização ficam apenas em data.js; o restante da interface os lê de lá.',
        'Editor de projetos: as datas de início e fim cabem no cartão em qualquer largura.'
      ] },
      { version: '0.5.0', date: '2026-11-28', items: [
        'Paletas de cores derivadas do logo: A (marca original), B (logo, padrão) e C (logo vibrante), em tema claro e escuro.',
        'Seletor de paleta no rodapé, com estado salvo no navegador. (Superado na 0.6.0: o seletor saiu do rodapé para o painel Protótipo; o tema claro/escuro agora é o menu do cabeçalho.)'
      ] },
      { version: '0.4.0', date: '2026-11-28', items: [
        'Revisão com ferramentas de design (crítica, acessibilidade e texto): contraste e alvos de toque de 44 px no rodapé.',
        'Barra superior removida: o link para o protótipo v1 foi para o rodapé e o tema escuro virou um ícone no cabeçalho.',
        'Textos do rodapé e de Quem somos revisados: frases curtas e linguagem direta.'
      ] },
      { version: '0.3.0', date: '2026-11-28', items: [
        'Rodapé com todos os contatos (telefone, WhatsApp, e-mail, Instagram, YouTube e endereço), com links e botão para copiar.',
        'Quem somos: contatos apenas no rodapé, com link "Como chegar" no endereço.',
        'Menu adaptável: quando os itens não cabem em uma linha, o menu vira um painel lateral.',
        'Área do admin com a mesma largura e margens das demais páginas; botões de navegação com 44 px.'
      ] },
      { version: '0.2.0', date: '2026-11-27', items: [
        'Logotipo novo e três paletas de cores (A, B e C) para escolha.',
        'Planejamento de segurança: login com código, Roots e auditoria.',
        'Central de ajuda, configurações (e-mail, termo LGPD e notificações) e novidades.'
      ] },
      { version: '0.1.0', date: '2026-11-18', items: [
        'Protótipo inicial: site público, projetos, inscrições, ofertas, editais e páginas.'
      ] }
    ],

    helpTopics: [
      { q: 'Esqueci minha senha ou perdi o celular do código de verificação', a: 'Use o código de recuperação guardado no envelope lacrado ou peça a outro Root para redefinir sua conta. Sem nenhum dos dois, o acesso é recuperado pela equipe de suporte.' },
      { q: 'Como ativar a verificação em duas etapas', a: 'Entre em Administradores, escolha seu nome e ative a verificação. Leia o código no aplicativo autenticador e guarde os códigos de recuperação.' },
      { q: 'Como criar, editar e desativar administradores', a: 'Administradores podem ser desativados, mas não apagados, para preservar o histórico. Root pode tornar um administrador Root por tempo determinado.' },
      { q: 'Root temporário (vou sair de férias)', a: 'Promova um administrador a Root informando a data de fim. Ao vencer, a função volta a Admin automaticamente. Mantenha sempre pelo menos dois Roots ativos.' },
      { q: 'O Root faleceu ou ficou indisponível', a: 'Se restar um Root, ele promove um substituto. Se todos os Roots forem perdidos, use o procedimento de emergência com o envelope de códigos de recuperação.' },
      { q: 'Configurar o e-mail (SMTP) e testar o envio', a: 'Em Configurações, preencha servidor, porta, usuário e senha e clique em “Enviar e-mail de teste”. E-mails de segurança são sempre enviados.' },
      { q: 'Editar o termo de consentimento LGPD', a: 'Cada edição gera uma nova versão. Inscrições antigas continuam válidas com a versão em que foram aceitas.' },
      { q: 'Perdi o notebook ou suspeito de acesso indevido', a: 'Troque a senha, revise a Auditoria, desative o administrador afetado e avise a equipe. Os eventos ficam registrados na Auditoria.' },
      { q: 'Onde ver o que mudou na nova versão', a: 'Em Novidades, no menu do administrador, e no rodapé do site (número da versão).' }
    ],

    pageHelp: {
      '/home': 'Página inicial do site. O texto do banner e a missão são editados em Páginas.',
      '/projeto': 'Detalhes do projeto e formulário de inscrição. Campos com * são obrigatórios. Antes de enviar, leia o termo de uso dos dados pessoais.',
      '/colaborar': 'Formulário para empresas, professores, monitores e seguranças que querem apoiar o PROAME. Os dados são usados apenas para contato.',
      '/admin': 'Resumo das inscrições, ofertas e editais. Use os atalhos para ir direto às áreas que precisam de atenção.',
      '/admin/paginas': 'Textos do site e dados de contato. Use “Testar” para conferir cada link antes de salvar.',
      '/admin/projetos': 'Projetos agendados. Publique um projeto para que ele apareça no site.',
      '/admin/projeto': 'Dados do projeto e formulário de inscrição. O campo “Texto de ajuda” aparece como dica para o beneficiário.',
      '/admin/inscricoes': 'Inscrições recebidas. CadÚnico aparece mascarado na lista; o CSV traz os dados completos.',
      '/admin/ofertas': 'Ofertas de colaboração recebidas do formulário “Como posso colaborar”.',
      '/admin/editais': 'Editais em PDF para a Transparência. Arquivos acima do limite são recusados.',
      '/admin/administradores': 'Quem acessa a área admin. Mantenha pelo menos um Root ativo. Root: administrador com acesso total, inclusive a Configurações.',
      '/admin/configuracoes': 'Configurações restritas ao Root: e-mail, termo LGPD e notificações.',
      '/admin/auditoria': 'Registro das ações sensíveis. Os eventos não podem ser editados.',
      '/admin/ajuda': 'Perguntas frequentes sobre acesso, administradores, e-mail e LGPD.',
      '/admin/novidades': 'O que mudou em cada versão do aplicativo.'
    },

    org: {
      name: 'PROAME',
      fullName: 'Projeto Amor e Esperança',
      city: 'Gama (DF)',
      domain: 'proame.org',
      logoBase: '../assets/logo/logo-full',
      logoLightBase: '../assets/logo/logo-light',
      symbolBase: '../assets/logo/logo-symbol'
    },

    contact: {
      address: 'EQ. 21/24, Área Especial Comercial, Setor Oeste, Gama (DF)',
      phone: '+55 (61) 99161-6494',
      whatsapp: '5561991616494',
      email: 'contato@proame.org',
      instagram: '@proame.rede',
      youtube: 'ProameCast'
    },

    services: [
      { id: 'sv-1', title: 'Cursos profissionalizantes', description: 'Qualificação para o mercado de trabalho, com turmas abertas à comunidade.', active: true, sort: 1 },
      { id: 'sv-2', title: 'Cestas básicas', description: 'Entrega de cestas básicas para famílias em vulnerabilidade social.', active: true, sort: 2 },
      { id: 'sv-3', title: 'Esporte', description: 'Atividades esportivas e de dança para crianças, jovens e adultos.', active: true, sort: 3 },
      { id: 'sv-4', title: 'Palestras', description: 'Palestras motivacionais e de orientação social.', active: true, sort: 4 },
      { id: 'sv-5', title: 'Arte', description: 'Oficinas artísticas e culturais.', active: true, sort: 5 },
      { id: 'sv-6', title: 'Atendimento odontológico', description: 'Atendimento odontológico para a comunidade atendida pelo PROAME.', active: true, sort: 6 },
      { id: 'sv-7', title: 'Atendimento psicológico', description: 'Acolhimento e apoio psicológico para beneficiários.', active: true, sort: 7 },
      { id: 'sv-8', title: 'Alimentos prontos', description: 'Distribuição de refeições e alimentos prontos.', active: true, sort: 8 }
    ],

    /* D13: in-memory demo projects, added by the Protótipo panel toggle "Mostrar mais projetos de exemplo" (app.js). Never seeded into storage. */
    demoExtraProjects: [
      {
        id: 'demo-4',
        typeId: 'curso',
        title: 'Oficina de artesanato em reciclagem',
        description: 'Oficina prática de artesanato com materiais reaproveitados, em turmas pequenas.',
        location: 'Sede do PROAME, EQ. 21/24, Setor Oeste, Gama (DF)',
        startsAt: '2027-02-08T09:00',
        endsAt: '2027-03-26T11:00',
        capacity: 20,
        signupOpen: true,
        status: 'published',
        photos: [{ id: 'ph-d4a', color: '#386663', caption: 'Peças feitas em oficina' }],
        fields: BASE_FIELDS.concat([
          field('experiencia_artesanato', 'Já trabalhou com artesanato?', 'checkbox', false, '', [])
        ])
      },
      {
        id: 'demo-5',
        typeId: 'esporte',
        title: 'Torneio de vôlei comunitário',
        description: 'Torneio aberto para jovens e adultos da comunidade, com jogos semanais.',
        location: 'Quadra coberta, Setor Oeste, Gama (DF)',
        startsAt: '2026-11-20T08:00',
        endsAt: '2027-01-30T18:00',
        capacity: 48,
        signupOpen: false,
        status: 'published',
        photos: [{ id: 'ph-d5a', color: '#8a5100', caption: 'Partida do torneio' }],
        fields: BASE_FIELDS.concat([
          field('equipe', 'Nome da equipe (se houver)', 'text', false, '', [])
        ])
      },
      {
        id: 'demo-6',
        typeId: 'curso',
        title: 'Curso de primeiros socorros',
        description: 'Noções básicas de primeiros socorros para famílias e voluntários.',
        location: 'Sede do PROAME, EQ. 21/24, Setor Oeste, Gama (DF)',
        startsAt: '2026-09-07T09:00',
        endsAt: '2026-10-30T12:00',
        capacity: 15,
        signupOpen: false,
        status: 'published',
        photos: [],
        fields: BASE_FIELDS.slice()
      },
      {
        id: 'demo-7',
        typeId: 'esporte',
        title: 'Aulas de natação para crianças',
        description: 'Aulas de natação para crianças a partir de 7 anos, com acompanhamento de monitores.',
        location: 'Clube comunitário, Gama (DF)',
        startsAt: '2027-03-01T08:00',
        endsAt: '2027-05-28T10:00',
        capacity: 30,
        signupOpen: true,
        status: 'published',
        photos: [{ id: 'ph-d7a', color: '#386663', caption: 'Turma de natação' }],
        fields: BASE_FIELDS.concat([
          withSettings(field('data_nascimento', 'Data de nascimento', 'date', true, '', []), { max: 'today' })
        ])
      },
      {
        id: 'demo-8',
        typeId: 'curso',
        title: 'Roda de leitura e contação de histórias',
        description: 'Encontros semanais de leitura e contação de histórias para crianças e famílias.',
        location: 'Biblioteca comunitária, Gama (DF)',
        startsAt: '2026-11-02T14:00',
        endsAt: '2026-12-18T16:00',
        capacity: 25,
        signupOpen: true,
        status: 'published',
        photos: [],
        fields: BASE_FIELDS.slice()
      }
    ],

    projectTypes: [
      { id: 'curso', name: 'Curso', color: '#386663' },
      { id: 'esporte', name: 'Esporte / dança', color: '#8a5100' }
    ],

    baseFields: BASE_FIELDS,

    projects: [
      {
        id: 'p-informatica',
        typeId: 'curso',
        title: 'Informática básica para idosos',
        description: 'Curso introdutório de computação e smartphone para pessoas acima de 60 anos.\n\nAs aulas são práticas e em turmas pequenas.',
        location: 'Sede do PROAME, EQ. 21/24, Setor Oeste, Gama (DF)',
        startsAt: '2026-12-05T09:00',
        endsAt: '2026-12-19T11:00',
        capacity: 25,
        signupOpen: true,
        status: 'published',
        photos: [
          { id: 'ph-1a', color: '#386663', caption: 'Turma de informática' },
          { id: 'ph-1b', color: '#8a5100', caption: 'Aula prática' }
        ],
        fields: BASE_FIELDS.concat([
          field('escolaridade', 'Escolaridade', 'select', true, '', ['Fundamental incompleto', 'Fundamental completo', 'Médio incompleto', 'Médio completo', 'Superior']),
          field('possui_celular', 'Possui smartphone ou computador em casa?', 'checkbox', false, 'Marque se possuir.', []),
          withSettings(field('periodo', 'Período disponível', 'datetime-range', true, 'Informe o intervalo de datas e horários em que você pode participar.', []), { startRequired: true, endRequired: true, rule: 'lt' }),
          field('observacoes', 'Alguma observação?', 'textarea', false, '', [])
        ])
      },
      {
        id: 'p-danca',
        typeId: 'esporte',
        title: 'Oficina de dança esportiva',
        description: 'Oficina semanal de dança esportiva para jovens e adultos, com apresentação ao final do ciclo.',
        location: 'Quadra coberta, Setor Oeste, Gama (DF)',
        startsAt: '2027-01-16T08:00',
        endsAt: '2027-03-27T10:00',
        capacity: 40,
        signupOpen: true,
        status: 'published',
        photos: [
          { id: 'ph-2a', color: '#8a5100', caption: 'Ensaio de dança esportiva' }
        ],
        fields: BASE_FIELDS.concat([
          withSettings(field('data_nascimento', 'Data de nascimento', 'date', true, '', []), { max: 'today' }),
          field('responsavel', 'Nome do responsável (menores de 18 anos)', 'text', false, '', []),
          field('tamanho', 'Tamanho da camiseta', 'select', true, '', ['P', 'M', 'G', 'GG']),
          withSettings(field('horario', 'Horário disponível', 'time-range', true, '', []), { startRequired: true, endRequired: false, rule: 'lt', min: '07:00', max: '22:00' }),
          /* R4-5 / AC-R4-5: household size, integer 1-20; LGPD purpose help is a draft pending Helder approval (design §5). */
          withSettings(field('pessoas_casa', 'Quantas pessoas moram na casa?', 'number', true, 'Usada só pelo PROAME para organizar o atendimento à família. Inclua você na conta.', []), { numberKind: 'integer', min: 1, max: 20 }),
          /* R3-1 / AC-R3-1b: admin-built select with 7 options, so it renders as a dropdown. */
          field('escolaridade', 'Escolaridade', 'select', false, '', [
            'Sem escolaridade', 'Ensino fundamental incompleto', 'Ensino fundamental completo',
            'Ensino médio incompleto', 'Ensino médio completo', 'Ensino superior incompleto', 'Ensino superior completo'
          ])
        ])
      },
      {
        id: 'p-futsal',
        typeId: 'esporte',
        title: 'Campeonato comunitário de futsal',
        description: 'Campeonato entre equipes da comunidade, com jogos aos sábados e premiação simbólica.',
        location: 'Ginásio comunitário, Gama (DF)',
        startsAt: '2027-02-06T08:00',
        endsAt: '2027-02-07T18:00',
        capacity: 60,
        signupOpen: true,
        status: 'published',
        photos: [],
        fields: BASE_FIELDS.concat([
          field('equipe', 'Nome da equipe', 'text', true, '', []),
          field('email_capitao', 'E-mail do capitão', 'email', false, '', [])
        ])
      },
      {
        id: 'p-costura',
        typeId: 'curso',
        title: 'Curso de costura e artesanato',
        description: 'Curso de costura básica e artesanato. Projeto em fase de planejamento.',
        location: 'Sede do PROAME, EQ. 21/24, Setor Oeste, Gama (DF)',
        startsAt: '2027-03-20T14:00',
        endsAt: '2027-05-22T16:00',
        capacity: 20,
        signupOpen: false,
        status: 'draft',
        photos: [],
        fields: BASE_FIELDS.concat([
          field('experiencia', 'Nível de experiência com costura', 'select', true, '', ['Nenhuma', 'Básica', 'Intermediária'])
        ])
      }
    ],

    editais: [
      { id: 'ed-1', number: '001/2026', title: 'Seleção de beneficiários para cursos de capacitação profissional', date: '2026-10-15', deadline: '2026-12-15', status: 'published', fileName: null, dataUrl: null },
      { id: 'ed-2', number: '002/2026', title: 'Chamamento para parceiros de cestas básicas', date: '2026-11-03', deadline: '2026-12-31', status: 'published', fileName: null, dataUrl: null },
      { id: 'ed-3', number: '003/2025', title: 'Edital de prestação de contas do exercício de 2025', date: '2025-06-10', deadline: '', status: 'archived', fileName: null, dataUrl: null }
    ],

    signups: [
      {
        id: 's-1',
        projectId: 'p-informatica',
        status: 'Nova',
        createdAt: '2026-11-22T10:15:00.000Z',
        consent: true,
        consentText: 'Exemplo de consentimento registrado.',
        consentVersion: 2,
        answers: [
          answer('nome', 'Nome', 'Maria Exemplo'),
          answer('endereco', 'Endereço', 'Rua Exemplo, 10, Gama (DF)'),
          answer('telefone', 'Telefone', '(61) 90000-1111'),
          answer('cad_unico', 'Cad. Único', '123456789'),
          answer('escolaridade', 'Escolaridade', 'Médio completo'),
          answer('possui_celular', 'Possui smartphone ou computador em casa?', 'Sim'),
          answer('periodo', 'Período disponível', '05/12/2026 às 09:00 até 19/12/2026 às 11:00'),
          answer('observacoes', 'Alguma observação?', '')
        ]
      },
      {
        id: 's-2',
        projectId: 'p-danca',
        status: 'Confirmada',
        createdAt: '2026-11-23T16:40:00.000Z',
        consent: true,
        consentText: 'Exemplo de consentimento registrado.',
        consentVersion: 2,
        answers: [
          answer('nome', 'Nome', 'João Exemplo'),
          answer('endereco', 'Endereço', 'Quadra 5, Conjunto B, Gama (DF)'),
          answer('telefone', 'Telefone', '(61) 90000-2222'),
          answer('cad_unico', 'Cad. Único', '987654321'),
          answer('data_nascimento', 'Data de nascimento', '10/05/2012'),
          answer('responsavel', 'Nome do responsável (menores de 18 anos)', 'Ana Exemplo'),
          answer('tamanho', 'Tamanho da camiseta', 'M'),
          answer('horario', 'Horário disponível', '08:00 – 12:00')
        ]
      }
    ],

    offers: [
      {
        id: 'o-1',
        name: 'Padaria Exemplo Ltda',
        profile: 'Empresa',
        contribution: 'Cesta básica',
        phone: '(61) 90000-3333',
        email: 'contato@exemplo.com',
        observation: 'Podemos doar cestas básicas mensalmente.',
        status: 'Nova',
        createdAt: '2026-11-20T14:30:00.000Z',
        consent: true
      },
      {
        id: 'o-2',
        name: 'Carlos Exemplo',
        profile: 'Professor',
        contribution: 'Formação',
        phone: '(61) 90000-4444',
        email: '',
        observation: 'Tenho disponibilidade às terças e quintas à noite.',
        status: 'Confirmada',
        createdAt: '2026-11-18T09:05:00.000Z',
        consent: true
      }
    ]
  };
})(window);
