/**
 * Textos do aviso de entrada de cada demonstração (/demo/<nome> e /en/demo/<nome>).
 * O sistema em si fica em public/demo-app/<nome>/, gerado por demos/gerar.mjs.
 */
import type { Lang } from "../../i18n/ui";

/** Sistemas com mais de um tipo de usuário: a barra de cima troca de um para o outro. O login é o do sistema. */
export const lados: Record<string, { login: string; nome: string }[]> = {
  lsa: [{ login: "gestao", nome: "Gestão" }, { login: "oficina", nome: "Oficina" }],
};

interface Texto {
  /** Completa a frase "Você vai mexer ..." */
  sistema: string;
  /** Três coisas para testar primeiro, com os nomes que aparecem na tela do sistema */
  teste: string[];
}

export const demos: { nome: string; titulo: string; pt: Texto; en: Texto }[] = [
  {
    nome: "nidaris",
    titulo: "Nidaris",
    pt: {
      sistema: "Você vai mexer no Nidaris como se fosse o dono dos imóveis.",
      teste: ["Marque um aluguel atrasado como recebido.", "Arraste um serviço para outra coluna do quadro.", "Cadastre um imóvel novo."],
    },
    en: {
      sistema: "You are about to use Nidaris as if you owned the properties.",
      teste: ["Mark a late rent as received.", "Drag a service to another column on the board.", "Add a new property."],
    },
  },
  {
    nome: "nippon",
    titulo: "Nippon Detail",
    pt: {
      sistema: "Você vai mexer no painel da Nippon Detail como se fosse o dono da estética automotiva.",
      teste: ["Abra um serviço pendente e marque como concluído.", "Veja no Financeiro a receita do mês mudar.", "Cadastre um cliente e o carro dele."],
    },
    en: {
      sistema: "You are about to use the Nippon Detail dashboard as if you owned the car detailing shop.",
      teste: ["Open a pending service and mark it as done.", "Watch the month's revenue change under Financeiro.", "Add a client and their car."],
    },
  },
  {
    nome: "barbearia",
    titulo: "Quinta Navalha",
    pt: {
      sistema: "Você vai mexer na agenda da Quinta Navalha como se fosse o dono da barbearia.",
      teste: ["Toque em um horário livre e marque um cliente.", "Mude um cliente de horário.", "Em Ajustes, tire um dia de folga."],
    },
    en: {
      sistema: "You are about to use the Quinta Navalha schedule as if you owned the barbershop.",
      teste: ["Tap a free slot and book a customer.", "Move a customer to another time.", "Take a day off under Ajustes."],
    },
  },
  {
    nome: "lsa",
    titulo: "LSA",
    pt: {
      sistema: "Você vai mexer no sistema de produção da LSA, pelo lado da gestão ou da oficina.",
      teste: ["Entre como Gestão e arraste um pedido na Produção.", "Mude um valor direto na planilha de Pedidos.", "Troque para Oficina na barra amarela e veja a fila de trabalho."],
    },
    en: {
      sistema: "You are about to use the LSA production system, from the office side or the workshop side.",
      teste: ["Sign in as Gestão (office) and drag an order under Produção.", "Change a price right in the Pedidos spreadsheet.", "Switch to Oficina (workshop) on the yellow bar to see the job queue."],
    },
  },
];

export const aviso = {
  pt: {
    grande: "Isto é uma demonstração",
    inventado: "As telas são as do sistema. Clientes, valores e datas são inventados, e tudo o que você mudar fica só neste navegador.",
    comece: "Comece por aqui",
    entrar: "Entrar na demonstração",
    voltar: "Voltar ao site",
    selo: "Demonstração",
    dados: "com dados inventados",
    recomecar: "Recomeçar",
    lado: "Ver o sistema como",
    idioma: "",
  },
  en: {
    grande: "This is a demo",
    inventado: "The screens are the ones from the system. Customers, amounts and dates are made up, and whatever you change stays in this browser.",
    comece: "Start here",
    entrar: "Enter the demo",
    voltar: "Back to the site",
    selo: "Demo",
    dados: "with made-up data",
    recomecar: "Start over",
    lado: "See the system as",
    idioma: "The system itself is in Portuguese.",
  },
} satisfies Record<Lang, unknown>;
