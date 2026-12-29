// Projetos da abertura, na ordem em que aparecem na rolagem. A capa é uma destas duas:
//   img:  uma foto de public/clientes/img (1800 de largura ou mais). Para trocar, substitua o arquivo com o mesmo nome.
//   capa: uma cena animada de src/scripts/vitrine/capas.ts (as cores ficam no topo de cada uma).
// foco: ponto da foto que fica à vista no celular, de 0 (esquerda) a 1 (direita).
// celular: opcional, para quando o assunto precisa caber inteiro na tela em pé. Diz que faixa da largura aparece, de 0 a 1.
// imgCelular: opcional, outra foto para a tela em pé (use junto com celular).
// marcaNaFoto: opcional, true quando a foto já traz o logo. O nome não é escrito de novo por cima.
// sujeira: opcional, só para a foto da Nippon: a logo vai sujando e uma linha reta de luz limpa, de tempos em tempos.
//   As manchas (nippon-poeira.webp e nippon-respingos.webp) são recortadas na logo; trocar a foto pede manchas novas.
// abertura: opcional, outra foto só para as ripas da primeira tela. Ela vira a capa enquanto as ripas se abrem.
// sombraCurta: opcional, escurece só atrás do texto e deixa o resto da capa com a cor cheia.
// emblema: opcional, assina a cena com a marca do Nidaris (joão-de-barro em cima da casa) em vez do nome na letra do site.
// alto: opcional, que altura da capa aparece nas ripas fechadas (0 embaixo, 1 em cima).
// ativo: false esconde o projeto do site inteiro.
// logo: opcional, a logo do cliente (sem fundo) no lugar do nome escrito.
export interface Projeto { ativo: boolean; nome: string; tipo: string; logo?: string; img?: string; celular?: [number, number]; imgCelular?: string; capa?: 'nidaris' | 'agenda'; marcaNaFoto?: boolean; sujeira?: boolean; sombraCurta?: boolean; emblema?: boolean; alto?: number; abertura?: { img: string; celular: [number, number] }; alt: string; texto: string; foco: number; links: { rotulo: string; href: string }[] }

const todos: Projeto[] = [
  {
    ativo: true, nome: 'Nidaris', tipo: 'Sistema para locadores', capa: 'nidaris', sombraCurta: true, emblema: true, foco: 0.5, alto: 0.7,
    abertura: { img: '/clientes/img/nidaris-abertura.webp', celular: [0, 1] }, // só para quem abre sem animação
    alt: 'Rua de casas coloridas do Nidaris, com placas de alugado, vago e perto de vencer, e um joão-de-barro voando por cima',
    texto: 'Imóveis, contratos e finanças de quem vive de aluguel. Cada casa mostra se está alugada, vaga ou perto de vencer.',
    links: [{ rotulo: 'Visitar o site', href: 'https://nidaris.felipebsa.com.br' }, { rotulo: 'Testar o sistema', href: '/demo/nidaris' }],
  },
  {
    ativo: true, nome: 'Nippon Detail', tipo: 'Site e sistema', img: '/clientes/img/nippon-marca.webp', celular: [0.24, 0.76], marcaNaFoto: true, sujeira: true, sombraCurta: true, foco: 0.5,
    abertura: { img: '/clientes/img/nippon-eclipse.webp', celular: [0.12, 0.72] },
    alt: 'Logo da Nippon Detail sobre a fachada da loja, com um carro vermelho na frente',
    texto: 'Estética automotiva em Várzea Paulista. O pedido chega pelo site e a loja controla agenda, estoque e caixa.',
    // O endereço do Railway (nippon-detail-production) é só a API. O site que a pessoa abre é este.
    links: [{ rotulo: 'Visitar o site', href: 'https://nippon-detail.netlify.app' }, { rotulo: 'Testar o sistema', href: '/demo/nippon' }],
  },
  {
    ativo: true, nome: 'LSA', tipo: 'Site e sistema', logo: '/clientes/img/lsa-logo.svg', img: '/clientes/img/lsa-cozinha.webp', imgCelular: '/clientes/img/lsa-balcao.webp', celular: [0.1, 0.95], foco: 0.45,
    alt: 'Cozinha feita pela LSA, com armários verdes e bancada ripada de madeira',
    texto: 'Marcenaria de móveis sob medida. O pedido feito no site vira orçamento, produção e entrega no sistema.',
    links: [{ rotulo: 'Abrir o site', href: 'https://woodshop.felipebsa.com.br' }, { rotulo: 'Testar o sistema', href: '/demo/lsa' }],
  },
  {
    ativo: true, nome: 'Quinta Navalha', tipo: 'Site e agenda para barbearia', capa: 'agenda', foco: 0.5,
    alt: 'Agenda da semana de uma barbearia, com os horários sendo reservados e pagos',
    texto: 'O cliente escolhe o horário da semana e paga no Pix. O dono abre, fecha e remarca tudo no painel.',
    // O painel de verdade (/painel/) pede a senha do dono. O botão abre a demonstração.
    links: [{ rotulo: 'Abrir o site', href: 'https://barbearia-production-c437e2b9.up.railway.app' }, { rotulo: 'Testar o sistema', href: '/demo/barbearia' }],
  },
];

export const projetos = todos.filter((p) => p.ativo);
