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
    secoes: { inicio: "Início", projetos: "Projetos", sobre: "Sobre", tecnologias: "Estudos", contato: "Contato" },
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
    paginaInicial: "Página inicial",
    paginaInicialDe: "Felipe Barbosa, página inicial",
    trocarIdioma: "Read this page in English",
    codigoOutroIdioma: "EN",
    inicioFrase: "Dev back-end em Python, de Jundiaí. Faço sistemas com FastAPI e PostgreSQL, e um deles roda numa estética automotiva de verdade.",
    disponivel: "Disponível para projetos remotos, por demanda ou estágio.",
    projetos: "Projetos",
    imagemDoProjeto: (nome: string) => `Imagem do projeto ${nome}`,
    imagensDe: (nome: string) => `Imagens do projeto ${nome}`,
    telaDoProjeto: (tela: string, nome: string) => `Tela ${tela} do sistema ${nome}, com dados inventados`,
    capa: "Capa",
    imagemAnterior: "Imagem anterior",
    proximaImagem: "Próxima imagem",
    stacksAria: "Tecnologias principais",
    verSite: "Ver site",
    verDemo: "Ver demo",
    repositorio: "Repositório",
    tecnologias: "Tecnologias",
    estudosTitulo: "Repositórios de estudo",
    estudosFrase: "Onde pratico o que estou aprendendo antes de aplicar nos projetos.",
    outrosSistemas: "Outros sistemas",
    verMais: "Ver mais repositórios",
    verMenos: "Ver menos",
    fotoAlt: "Felipe Barbosa sorrindo na frente de uma parede de plantas",
    requisicao: {
      titulo: "O que acontece quando alguém cria um contrato",
      texto: "Esta é a rota de contratos do Nidaris, meu SaaS para locadores. Escolha um pedido e veja em que ponto a API barra cada um.",
      cenarios: ["Pedido válido", "Sem token", "Corpo incompleto", "Imóvel de outro locador", "Data final antes da inicial"],
      etapas: [["Autenticação", "O JWT diz qual locador está pedindo."], ["Validação", "O Pydantic confere tipos e campos."], ["Imóvel é seu?", "A consulta filtra pelo landlord_id."], ["Inquilino é seu?", "Mesma regra para o cliente."], ["Banco de dados", "CheckConstraint em datas e valor."]],
      explica: ["O contrato é gravado e volta na resposta.", "Sem identidade, a rota nem chega a rodar.", "O erro volta antes de qualquer consulta.", "Para quem não é dono, o imóvel não existe. Há um teste para esse caso.", "O PostgreSQL recusa e a sessão sofre rollback."],
      codigo: "Trecho do repositório, resumido",
    },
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
    secoes: { inicio: "Home", projetos: "Projects", sobre: "About", tecnologias: "Study", contato: "Contact" },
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
    paginaInicial: "Home page",
    paginaInicialDe: "Felipe Barbosa, home page",
    trocarIdioma: "Ler esta página em português",
    codigoOutroIdioma: "PT",
    inicioFrase: "Back-end developer in Python, from Jundiaí. I build systems with FastAPI and PostgreSQL, and one of them runs in a real car detailing shop.",
    disponivel: "Available for remote or on-demand projects, or an internship.",
    projetos: "Projects",
    imagemDoProjeto: (nome: string) => `Image of the ${nome} project`,
    imagensDe: (nome: string) => `Images of the ${nome} project`,
    telaDoProjeto: (tela: string, nome: string) => `${tela} screen of the ${nome} system, with made-up data`,
    capa: "Cover",
    imagemAnterior: "Previous image",
    proximaImagem: "Next image",
    stacksAria: "Main technologies",
    verSite: "View site",
    verDemo: "View demo",
    repositorio: "Repository",
    tecnologias: "Technologies",
    estudosTitulo: "Study repositories",
    estudosFrase: "Where I practice what I'm learning before using it in my projects.",
    outrosSistemas: "Other systems",
    verMais: "See more repositories",
    verMenos: "See fewer",
    fotoAlt: "Felipe Barbosa smiling in front of a wall of leaves",
    requisicao: {
      titulo: "What happens when someone creates a contract",
      texto: "This is the contract route of Nidaris, my SaaS for landlords. Pick a request and watch where the API stops each one.",
      cenarios: ["Valid request", "No token", "Incomplete body", "Another landlord’s property", "End date before start date"],
      etapas: [["Authentication", "The JWT says which landlord is asking."], ["Validation", "Pydantic checks types and fields."], ["Your property?", "The query filters by landlord_id."], ["Your tenant?", "Same rule for the client."], ["Database", "CheckConstraint on dates and value."]],
      explica: ["The contract is stored and returned in the response.", "Without an identity the route never runs.", "The error returns before any query.", "For anyone but the owner, the property does not exist. A test covers this.", "PostgreSQL refuses it and the session rolls back."],
      codigo: "Excerpt from the repository, condensed",
    },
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
