// Perfil demonstrativo. Somente informações e contatos autorizados.
// publicUrl deve permanecer null até homologação da URL pública.
export const profile = {
  name: 'Alexandre Olegario',
  initials: 'AO',
  brandLogo: 'assets/images/alexandre-olegario-logo.jpeg',
  brandLogoVariants: { base: 'assets/images/alexandre-olegario-logo', widths: [128, 256, 384] },
  vehicleImage: 'assets/images/fiat-500e-icon.jpg',
  vehicleName: 'Fiat 500e Icon',
  specialty: 'Especialista em vendas e negócios automotivos',
  biography: 'Experiência de quem conhece o mercado. Atenção de quem entende que cada escolha tem uma história. Uma trajetória dedicada a conectar pessoas, veículos e bons negócios.',
  statement: 'Mais do que vender veículos. Construir confiança em cada negociação.',
  photograph: {
    original: 'assets/images/alexandre-olegario.png',
    alt: 'Retrato de Alexandre Olegario, com camisa preta e a mão junto ao queixo',
    sizes: [480, 800, 1254],
    displaySizes: '(max-width: 760px) calc(100vw - 40px), (max-width: 1100px) 45vw, 520px',
    base: 'assets/images/alexandre-olegario',
  },
  theme: { background: '#080B10', surface: '#141B24', accent: '#C9A96E', text: '#F5F3EF' },
  contact: { phone: null, email: null, whatsapp: null },
  social: [], // Ex.: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/perfil-autorizado' }
  company: null, // Nome e marca somente com autorização; não implica vínculo atual.
  publicUrl: null,
  demo: true,
  modules: { trajectory: true, smartLead: true, vehicles: true, smartCard: true, b2b: true },
  trajectory: {
    brands: ['Fiat', 'Honda', 'Renault', 'Peugeot', 'Citroën'],
    introduction: 'Minha trajetória em vendas e gestão automotiva vai da prospecção e negociação de novos e seminovos à gestão de carteira e ao relacionamento pós-venda.',
    pillars: [
      { title: 'Visão comercial', text: 'Veículos novos e seminovos, gestão de vendas e desenvolvimento de oportunidades.' },
      { title: 'Negociação com propósito', text: 'Escuta, clareza e atendimento consultivo para compreender cada necessidade.' },
      { title: 'Relacionamento que continua', text: 'Prospecção, gestão de carteira e atenção a cada etapa da experiência do cliente.' },
    ],
  },
};

export const interests = [
  ['novo', 'Veículo novo', 'Encontrar o próximo capítulo'],
  ['seminovo', 'Seminovo', 'Escolher com confiança'],
  ['avaliacao', 'Avaliação de usado', 'Entender as possibilidades'],
  ['financiamento', 'Financiamento', 'Conhecer as alternativas'],
  ['test-drive', 'Test-drive', 'Sentir antes de decidir'],
  ['personalizado', 'Atendimento personalizado', 'Conversar sobre sua necessidade'],
];

export const ot = {
  name: 'OLEGARIO TECH',
  whatsapp: '5511912459144',
  website: 'https://olegariotech.com.br/',
  message: 'Olá, Alexandre! Conheci a demonstração do OT SALES PRO e quero uma página profissional para o meu negócio. Podemos conversar?',
};
