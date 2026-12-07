/** Funções usadas por mais de um script. */

/** A pessoa pediu menos movimento no sistema? Então nada anima. */
export const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Bloqueia a página por baixo de uma tela cheia (portal, visor do CV):
 * tira a rolagem e deixa #pagina e o cabeçalho `inert` (sem foco nem clique).
 */
export function bloquearPagina(sim: boolean) {
  document.documentElement.style.overflow = sim ? "hidden" : "";
  const partes = [document.getElementById("pagina"), document.querySelector("body > header")];
  for (const el of partes) {
    if (!el) continue;
    if (sim) el.setAttribute("inert", "");
    else el.removeAttribute("inert");
  }
}

/** clip-path que recorta a tela no retângulo `r` (usado pra "crescer" a partir de um botão). */
export function recorte(r: DOMRect) {
  return `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round .6rem)`;
}
export const TELA_CHEIA = "inset(0px 0px 0px 0px round 0rem)";
