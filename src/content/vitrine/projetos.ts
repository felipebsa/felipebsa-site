// Projetos da abertura, na ordem em que aparecem na rolagem.
// capa: a cena animada de src/scripts/vitrine/capas.ts (as cores ficam no topo de cada uma).
// abertura: opcional, a foto da primeira tela para quem abre sem animação. Só vale a do primeiro projeto.
// foco: ponto da capa que fica à vista no celular, de 0 (esquerda) a 1 (direita).
// alto: opcional, que altura da capa aparece nas ripas fechadas (0 embaixo, 1 em cima).
// sombraCurta: opcional, escurece só atrás do texto e deixa o resto da capa com a cor cheia.
// clara: opcional, para capa de fundo branco: não escurece nada, e o texto e o menu ficam escuros.
// emblema: opcional, assina a cena com a marca do Nidaris (joão-de-barro em cima da casa) em vez do nome na letra do site.
// logo: opcional, a logo do cliente (sem fundo) no lugar do nome escrito, com a largura e a altura do arquivo.
// ativo: false esconde o projeto do site inteiro.
export interface Projeto { ativo: boolean; nome: string; tipo: string; logo?: [string, number, number]; capa: 'nidaris' | 'oficina' | 'corte' | 'barbearia'; clara?: boolean; sombraCurta?: boolean; emblema?: boolean; alto?: number; abertura?: string; alt: string; texto: string; foco: number; links: { rotulo: string; href: string }[] }

const todos: Projeto[] = [
  {
    ativo: true, nome: 'Nidaris', tipo: 'Sistema para locadores', capa: 'nidaris', sombraCurta: true, emblema: true, foco: 0.5, alto: 0.7,
    abertura: '/clientes/img/nidaris-abertura.webp',
    alt: 'Rua de casas coloridas do Nidaris, com placas de alugado, vago e perto de vencer, e um joão-de-barro voando por cima',
    texto: 'Imóveis, contratos e finanças de quem vive de aluguel. Cada casa mostra se está alugada, vaga ou perto de vencer.',
    links: [{ rotulo: 'Visitar o site', href: 'https://nidaris.felipebsa.com.br' }, { rotulo: 'Testar o sistema', href: '/demo/nidaris' }],
  },
  {
    ativo: true, nome: 'Nippon Detail', tipo: 'Site e sistema', logo: ['/clientes/img/nippon-logo.webp', 720, 251], capa: 'oficina', foco: 0.5,
    alt: 'Carro vermelho na oficina escura da Nippon Detail, com uma luz passando pela lataria e o farol aceso',
    texto: 'Estética automotiva em Várzea Paulista. O pedido chega pelo site e a loja controla agenda, estoque e caixa.',
    // O endereço do Railway (nippon-detail-production) é só a API. O site que a pessoa abre é este.
    links: [{ rotulo: 'Visitar o site', href: 'https://nippon-detail.netlify.app' }, { rotulo: 'Testar o sistema', href: '/demo/nippon' }],
  },
  {
    ativo: true, nome: 'LSA', tipo: 'Site e sistema', logo: ['/clientes/img/lsa-logo.svg', 425, 150], capa: 'corte', clara: true, foco: 0.5,
    alt: 'Máquina cortando uma chapa de madeira na marcenaria LSA',
    texto: 'Marcenaria de móveis sob medida. O pedido feito no site vira orçamento, produção e entrega no sistema.',
    links: [{ rotulo: 'Abrir o site', href: 'https://woodshop.felipebsa.com.br' }, { rotulo: 'Testar o sistema', href: '/demo/lsa' }],
  },
  {
    ativo: true, nome: 'Quinta Navalha', tipo: 'Site e agenda para barbearia', capa: 'barbearia', foco: 0.5,
    alt: 'Poste de barbeiro girando e um celular onde alguém marca um horário e paga no Pix',
    texto: 'O cliente escolhe o horário da semana e paga no Pix. O dono abre, fecha e remarca tudo no painel.',
    // O painel de verdade (/painel/) pede a senha do dono. O botão abre a demonstração.
    links: [{ rotulo: 'Abrir o site', href: 'https://barbearia-production-c437e2b9.up.railway.app' }, { rotulo: 'Testar o sistema', href: '/demo/barbearia' }],
  },
];

export const projetos = todos.filter((p) => p.ativo);
