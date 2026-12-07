/**
 * Portal dos repositórios de estudo (inspirado no nick.computer).
 * Abrir: a pasta verde cresce até a tela inteira com efeito de mola; o título e a seta da pasta
 * voam até o lugar final (a seta ↗ gira e vira o ←); as tecnologias ao lado saem de cena;
 * a lista entra em cascata. Fechar (←, Esc ou voltar do navegador) faz tudo ao contrário.
 */
import { bloquearPagina, recorte, reduzMovimento, TELA_CHEIA } from "./comum";

const abrir = document.getElementById("portal-abrir");
const portal = document.getElementById("portal-estudos");
const voltar = document.getElementById("portal-voltar");

/** Curva de mola (passa um pouquinho do ponto e volta), no formato linear() do CSS. */
function curvaMola(): string {
  const reserva = "cubic-bezier(.3,1.25,.5,1)";
  if (!CSS.supports("animation-timing-function", "linear(0, 1)")) return reserva;
  const z = 0.68; // amortecimento
  const w = 9.5; // frequência
  const wd = w * Math.sqrt(1 - z * z);
  const pts: string[] = [];
  for (let k = 0; k <= 48; k++) {
    const t = k / 48;
    const x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
    pts.push(k === 48 ? "1" : x.toFixed(4));
  }
  return `linear(${pts.join(", ")})`;
}

/** transform que leva o elemento que está em `b` (lugar final) até onde está `a`. */
function de(a: DOMRect, b: DOMRect, escala: number) {
  return `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${escala})`;
}

if (abrir && portal && voltar) {
  const tituloCard = abrir.querySelector<HTMLElement>(".card-titulo")!;
  const setaCard = abrir.querySelector<HTMLElement>(".card-seta")!;
  const tituloPortal = document.getElementById("portal-titulo")!;
  const setaPortal = voltar.querySelector("svg")!;
  const vizinhos = document.querySelectorAll(".portal-vizinho");
  const MOLA = curvaMola();
  let aberto = false;
  let anims: Animation[] = [];
  let rolagem = 0;
  try {
    history.scrollRestoration = "manual";
  } catch {}

  const pararTudo = () => {
    anims.forEach((a) => a.cancel());
    anims = [];
  };
  /** Medidas de onde cada peça está agora (na pasta) e onde vai ficar (no portal). */
  const medir = () => ({
    rCard: abrir.getBoundingClientRect(),
    rTit: tituloCard.getBoundingClientRect(),
    rSeta: setaCard.getBoundingClientRect(),
    fTit: tituloPortal.getBoundingClientRect(),
    fSeta: voltar.getBoundingClientRect(),
    escTit: parseFloat(getComputedStyle(tituloCard).fontSize) / parseFloat(getComputedStyle(tituloPortal).fontSize),
  });

  function abrirPortal(empurraHistorico: boolean) {
    if (aberto) return;
    aberto = true;
    rolagem = window.scrollY;
    const { rCard, rTit, rSeta } = medir();
    portal!.hidden = false;
    portal!.scrollTop = 0;
    bloquearPagina(true);
    // #estudos no endereço: o "voltar" do navegador fecha o portal em vez de sair do site.
    if (empurraHistorico) history.pushState({ portal: 1 }, "", "#estudos");
    pararTudo();
    if (reduzMovimento) {
      portal!.classList.add("aberto");
      voltar!.focus();
      return;
    }
    const { fTit, fSeta, escTit } = medir();
    abrir!.classList.add("viajando");
    vizinhos.forEach((v) => v.classList.add("saindo"));
    anims.push(portal!.animate([{ clipPath: recorte(rCard) }, { clipPath: TELA_CHEIA }], { duration: 900, easing: MOLA }));
    anims.push(tituloPortal.animate([{ transform: de(rTit, fTit, escTit) }, { transform: "none" }], { duration: 950, easing: MOLA }));
    anims.push(voltar!.animate([{ transform: de(rSeta, fSeta, rSeta.width / fSeta.width) }, { transform: "none" }], { duration: 950, easing: MOLA }));
    anims.push(setaPortal.animate([{ transform: "rotate(135deg)" }, { transform: "rotate(0deg)" }], { duration: 950, easing: MOLA }));
    requestAnimationFrame(() => portal!.classList.add("aberto"));
    anims[0].onfinish = () => voltar!.focus({ preventScroll: true });
  }

  function fecharPortal(veioDoHistorico: boolean) {
    if (!aberto) return;
    aberto = false;
    if (!veioDoHistorico && location.hash === "#estudos") history.back();
    const fim = () => {
      pararTudo();
      portal!.hidden = true;
      bloquearPagina(false);
      window.scrollTo(0, rolagem);
      abrir!.classList.remove("viajando");
      vizinhos.forEach((v) => v.classList.remove("saindo"));
      abrir!.focus({ preventScroll: true });
    };
    portal!.classList.remove("aberto");
    if (reduzMovimento) return fim();
    pararTudo();
    portal!.scrollTop = 0;
    window.scrollTo(0, rolagem); // o "voltar" do navegador não pode mexer na rolagem
    const { rCard, rTit, rSeta, fTit, fSeta, escTit } = medir();
    vizinhos.forEach((v) => v.classList.remove("saindo"));
    const op: KeyframeAnimationOptions = { duration: 700, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" };
    anims.push(portal!.animate([{ clipPath: TELA_CHEIA }, { clipPath: recorte(rCard) }], op));
    anims.push(tituloPortal.animate([{ transform: "none" }, { transform: de(rTit, fTit, escTit) }], op));
    anims.push(voltar!.animate([{ transform: "none" }, { transform: de(rSeta, fSeta, rSeta.width / fSeta.width) }], op));
    anims.push(setaPortal.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(135deg)" }], op));
    anims[0].onfinish = fim;
  }

  abrir.addEventListener("click", () => abrirPortal(true));
  voltar.addEventListener("click", () => fecharPortal(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && aberto) fecharPortal(false);
  });
  window.addEventListener("popstate", () => {
    if (aberto) fecharPortal(true);
  });
}
