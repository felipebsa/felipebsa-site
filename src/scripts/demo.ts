// Moldura das demonstrações: abre o sistema no iframe, tira o aviso da frente e recomeça os dados.
const demo = document.getElementById("demo")!;
const aviso = document.getElementById("aviso")!;
const sistema = document.getElementById("sistema") as HTMLIFrameElement;
const nome = demo.dataset.nome!;
const JA_ENTROU = `demo-${nome}-entrou`;

// "ir" leva a uma tela de dentro do sistema (o link de acompanhar pedido da LSA, por exemplo)
const ir = new URLSearchParams(location.search).get("ir");
const endereco = `/demo-app/${nome}/index.html${ir ? `?ir=${encodeURIComponent(ir)}` : ""}`;

function mostrar(entrou: boolean) {
  aviso.hidden = entrou;
  demo.inert = !entrou; // com o aviso na frente, o teclado não chega no que está atrás dele
}

// O armazenamento pode estar bloqueado no navegador: aí o aviso só aparece de novo a cada visita
const lembrar = <T>(acao: () => T) => {
  try {
    return acao();
  } catch {
    return null;
  }
};

mostrar(!!aviso.hidden); // o script do fim de PaginaDemo.astro já escondeu, se for o caso
sistema.src = endereco; // carrega já, atrás do aviso, para estar pronto no clique

document.getElementById("entrar")!.addEventListener("click", () => {
  lembrar(() => sessionStorage.setItem(JA_ENTROU, "1"));
  const entrar = () => {
    mostrar(true);
    sistema.focus();
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return entrar();

  // FLIP: o painel some e a barra de cima fica com o nome dele, então o navegador encolhe um até o outro
  const barra = document.getElementById("barra")!;
  const troca = document.startViewTransition(() => {
    entrar();
    barra.style.setProperty("view-transition-name", "painel-demo");
  });
  troca.finished.finally(() => barra.style.removeProperty("view-transition-name"));
});

document.getElementById("recomecar")!.addEventListener("click", () => {
  // As chaves da demonstração têm o nome dela na frente (ver demos/comum.js)
  lembrar(() => Object.keys(localStorage).filter((chave) => chave.startsWith(`demo-${nome}:`)).forEach((chave) => localStorage.removeItem(chave)));
  sistema.src = endereco;
});

// Gestão | Oficina (só na LSA). Quem troca de usuário é a demonstração (demos/lsa.js); aqui só se pede e se marca o lado.
const botoesDeLado = document.querySelectorAll<HTMLButtonElement>("[data-lado]");
addEventListener("demo-lado", (evento) => {
  const lado = (evento as CustomEvent<string | null>).detail;
  botoesDeLado.forEach((botao) => botao.setAttribute("aria-pressed", String(botao.dataset.lado === lado)));
});
botoesDeLado.forEach((botao) =>
  botao.addEventListener("click", () => {
    if (botao.getAttribute("aria-pressed") === "true") return;
    sistema.style.opacity = "0"; // some enquanto o outro lado abre
    sistema.addEventListener("load", () => sistema.style.removeProperty("opacity"), { once: true });
    setTimeout(() => (sistema.contentWindow as Window & { trocarLado: (login: string) => void }).trocarLado(botao.dataset.lado!), 200);
  }),
);

// Volta para a página de onde a pessoa veio (/tecnico ou /clientes)
const veioDe = document.referrer && new URL(document.referrer);
if (veioDe && veioDe.origin === location.origin && !/\/demo/.test(veioDe.pathname))
  document.querySelectorAll<HTMLAnchorElement>("[data-saida]").forEach((link) => (link.href = veioDe.pathname));
