/**
 * Idiomas do site e os textos fixos da interface (menu, botões, títulos, avisos).
 *
 * Como funciona: o português fica em /tecnico e o inglês em /en/tecnico, duas páginas prontas
 * no build (nada é traduzido no navegador). Cada componente recebe `lang` e lê o texto daqui.
 * Os textos dos dados (projetos, estudos...) ficam em src/content/, cada registro com um
 * bloco `en` ao lado do texto em português. Para ler esse bloco, use `traduz()` abaixo.
 */

export type Lang = "pt" | "en";

/** Endereço de cada idioma. O inglês ganha o prefixo /en. */
export const caminho: Record<Lang, string> = {
  pt: "/tecnico",
  en: "/en/tecnico",
};

/** O idioma "do outro lado" do botão de trocar. */
export const outro = (lang: Lang): Lang => (lang === "pt" ? "en" : "pt");

/**
 * Registro de um JSON com o bloco `en`: devolve os campos no idioma pedido.
 * Em português devolve o registro como está; em inglês, os campos de `en` passam por cima.
 */
export function traduz<T extends { en: object }>(registro: T, lang: Lang): Omit<T, "en"> & T["en"] {
  const { en, ...resto } = registro;
  return (lang === "en" ? { ...resto, ...en } : resto) as Omit<T, "en"> & T["en"];
}

/** Um currículo por idioma. O arquivo fica em public/files/ (ver scripts/cv_para_site.py). */
export const arquivoCV: Record<Lang, string> = {
  pt: "/files/cv.pdf",
  en: "/files/cv-en.pdf",
};

export const ui = {
  pt: {
    htmlLang: "pt-BR",
    ogLocale: "pt_BR",
    titulo: "Felipe Barbosa | Dev back-end em Python",
    descricao: "Portfólio de Felipe Barbosa, dev back-end em Python (FastAPI, SQLAlchemy, PostgreSQL), de Jundiaí, SP.",
    pular: "Pular para o conteúdo",
    navegacao: "Principal",
    secoes: { inicio: "Início", projetos: "Projetos", tecnologias: "Tecnologias", sobre: "Sobre", contato: "Contato" },
    curriculo: "Currículo",
    baixarPdf: "Baixar PDF",
    nomeDoArquivoCV: "Felipe-Barbosa-curriculo.pdf",
    curriculoDe: (nome: string) => `Currículo de ${nome}`,
    temaClaro: "Mudar para o tema claro",
    temaEscuro: "Mudar para o tema escuro",
    temaTrocar: "Trocar tema claro e escuro",
    abrirMenu: "Abrir menu",
    fecharMenu: "Fechar menu",
    voltar: "Voltar para o site",
    trocarIdioma: "Read this page in English",
    codigoOutroIdioma: "EN",
    inicioFrase: "Dev back-end em Python, de Jundiaí. Faço sistemas com FastAPI e PostgreSQL, e um deles roda numa estética automotiva de verdade.",
    verProjetos: "Ver projetos",
    falarComigo: "Falar comigo",
    projetos: "Projetos",
    imagemDoProjeto: (nome: string) => `Imagem do projeto ${nome}`,
    stacksAria: "Tecnologias principais",
    verSite: "Ver site",
    repositorio: "Repositório",
    tecnologias: "Tecnologias",
    estudosTitulo: "Repositórios de estudo",
    estudosFrase: "Onde pratico o que estou aprendendo antes de aplicar nos projetos.",
    sobre: "Sobre",
    sobreP1:
      "Sou estudante do técnico em Desenvolvimento de Sistemas na ETEC Vasco Antônio Venchiarutti, com conclusão prevista em dez/2028. Desde dezembro de 2024 estudo programação por conta própria e construo sistemas back-end completos em Python, da modelagem de dados até a API, com foco em FastAPI, SQLAlchemy e PostgreSQL.",
    sobreP2: "Também trabalho de segunda a sábado na Eficaz, na manutenção de uma propriedade com um acervo de carros antigos.",
    trajetoria: "Trajetória",
    conquistas: "Conquistas",
    contatoTitulo: "Fala comigo",
    contatoFrase: "Quer conversar sobre uma vaga, um projeto ou um site? Me escreve.",
    copiarEmail: "Copiar e-mail",
    emailCopiado: "E-mail copiado.",
    emailErro: "Não consegui copiar. Selecione o e-mail no botão ao lado.",
  },
  en: {
    htmlLang: "en",
    ogLocale: "en_US",
    titulo: "Felipe Barbosa | Back-end developer in Python",
    descricao: "Portfolio of Felipe Barbosa, a back-end developer in Python (FastAPI, SQLAlchemy, PostgreSQL) from Jundiaí, SP, Brazil.",
    pular: "Skip to content",
    navegacao: "Main",
    secoes: { inicio: "Home", projetos: "Projects", tecnologias: "Technologies", sobre: "About", contato: "Contact" },
    curriculo: "Resume",
    baixarPdf: "Download PDF",
    nomeDoArquivoCV: "Felipe-Barbosa-resume.pdf",
    curriculoDe: (nome: string) => `Resume of ${nome}`,
    temaClaro: "Switch to the light theme",
    temaEscuro: "Switch to the dark theme",
    temaTrocar: "Switch between light and dark theme",
    abrirMenu: "Open menu",
    fecharMenu: "Close menu",
    voltar: "Back to the site",
    trocarIdioma: "Ler esta página em português",
    codigoOutroIdioma: "PT",
    inicioFrase: "Back-end developer in Python, from Jundiaí. I build systems with FastAPI and PostgreSQL, and one of them runs in a real car detailing shop.",
    verProjetos: "See projects",
    falarComigo: "Talk to me",
    projetos: "Projects",
    imagemDoProjeto: (nome: string) => `Image of the ${nome} project`,
    stacksAria: "Main technologies",
    verSite: "View site",
    repositorio: "Repository",
    tecnologias: "Technologies",
    estudosTitulo: "Study repositories",
    estudosFrase: "Where I practice what I'm learning before using it in my projects.",
    sobre: "About",
    sobreP1:
      "I am a student in the Systems Development technical course at ETEC Vasco Antônio Venchiarutti, expected to finish in Dec 2028. Since December 2024 I have been teaching myself programming and building complete back-end systems in Python, from data modeling to the API, focused on FastAPI, SQLAlchemy and PostgreSQL.",
    sobreP2: "I also work Monday to Saturday at Eficaz, maintaining a property with a collection of classic cars.",
    trajetoria: "Background",
    conquistas: "Achievements",
    contatoTitulo: "Talk to me",
    contatoFrase: "Want to talk about a job, a project or a website? Send me a message.",
    copiarEmail: "Copy email",
    emailCopiado: "Email copied.",
    emailErro: "Couldn't copy it. Select the email on the button next to this one.",
  },
} as const;
