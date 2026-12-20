// Seed projects, project types and bale signups for prototype v5 (restored by ?reset=1).

export const seedTypes = () => ['Dança', 'Esporte', 'Curso', 'Reforço escolar', 'Oficina', 'Leitura'];

const q = (id, kind, label, extra = {}) => ({ id, kind, label, help: '', required: false, ...extra });

/** Optional "CEP e endereço" and "NIS / CadÚnico", asked by every sample form. */
const social = (prefix) => [q(`${prefix}-cep`, 'address', 'CEP e endereço'), q(`${prefix}-nis`, 'nis', 'NIS / CadÚnico')];

const project = (o) => ({
  description: '', when: '', where: 'Sede do PROAME, Gama (DF)', audience: '',
  startDate: '', endDate: '', photos: [], status: 'published', updatedOn: '2026-11-20',
  ...o,
  signup: { open: false, vacancies: null, deadline: '', before: '', after: [], questions: [], ...o.signup },
});

export function seedProjects() {
  return [
    project({
      id: 'bale', title: 'Balé infantil', type: 'Dança',
      description: 'Aulas de balé clássico para crianças, com figurino emprestado e apresentação no fim do ano.',
      when: 'Terças e quintas, 8h às 9h30 ou 14h às 15h30', audience: 'Crianças de 6 a 12 anos',
      startDate: '2027-02-02', endDate: '2027-11-30',
      photos: [
        { src: 'assets/samples/bale-1.jpg', alt: 'Grupo de jovens cantando no palco, com luzes coloridas (imagem ilustrativa)' },
        { src: 'assets/samples/bale-2.jpg', alt: 'Crianças e famílias sentadas no salão da sede (imagem ilustrativa)' },
      ],
      signup: {
        open: true, vacancies: 20, deadline: '2026-12-20',
        before: 'A inscrição é feita pelo responsável. As vagas são preenchidas por ordem de inscrição.',
        questions: [
          q('q-bale-nome', 'name', 'Nome da criança', { required: true }),
          q('q-bale-nasc', 'date', 'Data de nascimento da criança', { required: true, minDate: '2014-01-01', maxDate: '2020-12-31' }),
          q('q-bale-resp', 'short', 'Nome do responsável', { required: true }),
          q('q-bale-tel', 'phone', 'Telefone do responsável', { required: true, help: 'Usamos para avisar sobre as aulas.' }),
          q('q-bale-turno', 'single', 'Turno preferido', { required: true, options: ['Manhã', 'Tarde'], allowOther: false }),
          ...social('q-bale'),
        ],
      },
    }),
    project({
      id: 'futsal', title: 'Futsal na quadra', type: 'Esporte',
      description: 'Treinos de futsal com professor de educação física, aos sábados.',
      when: 'Sábados, 9h às 11h', audience: 'Adolescentes de 12 a 17 anos', startDate: '2026-08-01', endDate: '2027-07-31',
      photos: [{ src: 'assets/samples/futsal-1.jpg', alt: 'Crianças de kimono enfileiradas no tatame do salão da sede (imagem ilustrativa)' }],
      signup: {
        open: true,
        questions: [
          q('q-fut-nome', 'name', 'Nome completo', { required: true }),
          q('q-fut-nasc', 'date', 'Data de nascimento', { required: true, minDate: '2009-01-01', maxDate: '2014-12-31' }),
          q('q-fut-tel', 'phone', 'Telefone', { required: true }),
          ...social('q-fut'),
        ],
      },
    }),
    project({
      id: 'informatica', title: 'Informática básica', type: 'Curso',
      description: 'Computador, internet e celular para o dia a dia: e-mail, documentos e serviços do governo.',
      when: 'Segundas e quartas, 19h às 21h', audience: 'Jovens e adultos', startDate: '2026-12-07', endDate: '2027-03-31',
      photos: [{ src: 'assets/samples/informatica-1.jpg', alt: 'Alunos adultos em frente aos computadores do laboratório (imagem ilustrativa)' }],
      signup: {
        open: true, vacancies: 15, deadline: '2026-11-30',
        questions: [q('q-inf-nome', 'name', 'Nome completo', { required: true }), q('q-inf-tel', 'phone', 'Telefone', { required: true }), ...social('q-inf')],
      },
    }),
    project({
      id: 'reforco', title: 'Reforço escolar 2025', type: 'Reforço escolar',
      description: 'Apoio em português e matemática no contraturno escolar.',
      when: 'Segunda a sexta, 14h às 16h', audience: 'Estudantes do 1º ao 5º ano', startDate: '2025-03-01', endDate: '2025-12-15',
      photos: [{ src: 'assets/samples/reforco-1.jpg', alt: 'Crianças brincando e estudando em uma sala com mesa e brinquedos (imagem ilustrativa)' }],
    }),
    project({
      id: 'costura', title: 'Oficina de costura', type: 'Oficina', status: 'draft',
      description: 'Costura básica com máquina doméstica.', updatedOn: '2026-12-01',
    }),
    project({
      id: 'jiu-jitsu', title: 'Jiu-Jitsu', type: 'Esporte',
      description: 'Treinos de Jiu-Jitsu com foco em respeito, disciplina e convivência.',
      when: 'Terças e quintas, 18h às 19h', audience: 'Crianças e adolescentes de 8 a 17 anos', startDate: '2026-03-03',
      photos: [{ src: 'assets/samples/jiujitsu-1.jpg', alt: 'Turma de Jiu-Jitsu de kimono no tatame, com o professor à frente (imagem ilustrativa)' }],
      signup: {
        open: false, noForm: true, vacancies: null, deadline: '', before: '', after: [], questions: [],
        howToJoin: 'Venha à sede do PROAME em um dia de treino, com um responsável. Não há inscrição pelo site.',
      },
    }),
    project({
      id: 'clube-de-leitura', title: 'Clube de leitura', type: 'Leitura',
      description: 'Rodas de leitura e troca de livros para crianças e famílias.',
      when: 'Sábados, 9h às 11h', audience: 'Crianças e famílias', startDate: '2026-08-01',
      photos: [{ src: 'assets/samples/reforco-1.jpg', alt: 'Crianças brincando e estudando em uma sala com mesa e brinquedos (imagem ilustrativa)' }],
      signup: {
        open: false, noForm: true, vacancies: null, deadline: '', before: '', after: [], questions: [],
        howToJoin: 'É só chegar no sábado. Não há inscrição.',
      },
    }),
  ];
}

const FIRST = ['Ana', 'Beatriz', 'Clara', 'Daniela', 'Eduarda', 'Fernanda', 'Gabriela', 'Helena', 'Isabela', 'Júlia', 'Larissa', 'Maria'];

export function seedSignups() {
  return FIRST.map((name, i) => ({
    protocol: `PRO-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: 'bale',
    createdOn: `2026-11-${String(10 + i).padStart(2, '0')}`,
    consentVersion: '2026-11',
    status: i >= 9 ? 'nova' : i === 6 ? 'espera' : 'aprovada',
    note: i === 4 ? 'Mãe pediu turma da manhã. Confirmar em fevereiro.' : '',
    answers: {
      'q-bale-nome': `${name} Souza`,
      'q-bale-nasc': `${2015 + (i % 5)}-0${1 + (i % 9)}-15`,
      'q-bale-resp': `Responsável de ${name}`,
      'q-bale-tel': `(61) 9 9${String(100 + i).padStart(3, '0')}-${String(1000 + i * 7)}`,
      'q-bale-turno': i % 3 === 0 ? 'Tarde' : 'Manhã',
      // Fictional values.
      'q-bale-cep': { cep: '72400-000', street: `Rua de exemplo, casa ${i + 1}` },
      'q-bale-nis': `000.00000.${String(i + 1).padStart(2, '0')}-0`,
    },
  }));
}
