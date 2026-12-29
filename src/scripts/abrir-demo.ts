/**
 * FLIP do botão "Testar o sistema" / "Ver demo" para o aviso da demonstração.
 * O clique troca de página, então quem anima é o navegador (View Transitions, ligado em components/layout/TrocaDePagina.astro):
 * o botão e o painel têm o mesmo view-transition-name, e ele leva o tamanho e a posição de um até o outro.
 * O outro lado está em components/demo/PaginaDemo.astro. Navegador sem suporte só abre a página.
 */
let botao: HTMLElement | null = null;

function soltar() {
  botao?.style.removeProperty("view-transition-name");
  botao = null;
}

document.addEventListener("click", (evento) => {
  const link = (evento.target as Element).closest<HTMLAnchorElement>("a[href]");
  if (!link || !/^(\/en)?\/demo\//.test(link.getAttribute("href")!)) return;
  soltar();
  botao = link;
  botao.style.setProperty("view-transition-name", "painel-demo");
});

// Voltar pelo navegador pode trazer a página do jeito que ela estava no clique
addEventListener("pageshow", soltar);

export {}; // faz o TypeScript tratar o arquivo como módulo, para os nomes não baterem com os de tema.ts
