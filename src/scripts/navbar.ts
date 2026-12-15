/**
 * Navbar:
 *  1. menu do celular (☰ abre, fecha ao clicar num link, fora, ou com Esc);
 *  2. ao descer: em telas de 1536px+ os itens voam em curva para uma coluna à esquerda (.lateral),
 *     em telas menores vira uma pílula flutuante (.flutuando); voltando ao topo, voltam;
 *  3. item ativo: marca a seção que está na tela (aria-current).
 */
import { reduzMovimento } from "./comum";

const navbar = document.getElementById("navbar");
const menuBotao = document.getElementById("menu-botao");

// ---------- 1. Menu do celular ----------
function menu(abrir: boolean) {
  if (!navbar || !menuBotao) return;
  navbar.classList.toggle("menu-aberto", abrir);
  menuBotao.setAttribute("aria-expanded", String(abrir));
  // Os textos vêm prontos no botão (data-rotulo-*), no idioma da página.
  menuBotao.setAttribute("aria-label", (abrir ? menuBotao.dataset.rotuloFechar : menuBotao.dataset.rotuloAbrir) ?? "");
}
if (navbar && menuBotao) {
  menuBotao.addEventListener("click", () => menu(!navbar.classList.contains("menu-aberto")));
  navbar.querySelectorAll(".menu-link").forEach((a) => a.addEventListener("click", () => menu(false)));
  document.addEventListener("click", (e) => {
    if (!navbar.contains(e.target as Node)) menu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navbar.classList.contains("menu-aberto")) {
      menu(false);
      menuBotao.focus();
    }
  });
}

// ---------- 2. Topo / pílula / coluna lateral ----------
type Estado = "topo" | "flutuando" | "lateral";
const LARGO = window.matchMedia("(min-width: 1536px)");
let estado: Estado = "topo";
let voos: Animation[] = [];

function pecas(): HTMLElement[] {
  if (!navbar) return [];
  return Array.from(navbar.querySelectorAll<HTMLElement>(":scope > ul > li, :scope > div > a, :scope > div > #tema-botao"));
}

function mudar(novo: Estado) {
  if (!navbar || novo === estado) return;
  // Só voa quando entra ou sai da coluna lateral.
  const voa = !reduzMovimento && (novo === "lateral" || estado === "lateral");
  const els = voa ? pecas() : [];
  // Técnica FLIP: mede onde cada item está AGORA, muda o layout, e anima do lugar antigo pro novo.
  const antes = els.map((el) => el.getBoundingClientRect());
  voos.forEach((a) => a.cancel());
  voos = [];
  navbar.classList.toggle("flutuando", novo === "flutuando");
  navbar.classList.toggle("lateral", novo === "lateral");
  const indo = novo === "lateral";
  estado = novo;

  els.forEach((el, i) => {
    const a = antes[i];
    const d = el.getBoundingClientRect();
    if (!a.width || !d.width) return;
    // Curva de Bézier quadrática: começa na vertical e depois faz a volta pro lado.
    const x0 = a.left - d.left;
    const y0 = a.top - d.top;
    const cx = x0 * 0.9;
    const cy = y0 * 0.1 + (indo ? 28 : -28);
    const quadros: Keyframe[] = [];
    const N = 16;
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx;
      const y = u * u * y0 + 2 * u * t * cy;
      const giro = u * u * (indo ? -8 : 8);
      quadros.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${giro.toFixed(2)}deg)` });
    }
    voos.push(el.animate(quadros, { duration: 620, delay: i * 35 + (i % 2) * 8, easing: "cubic-bezier(.77,0,.175,1)", fill: "backwards" }));
  });
}

function posicao() {
  if (!navbar || navbar.classList.contains("menu-aberto")) return;
  const desceu = window.scrollY > 140;
  mudar(!desceu ? "topo" : LARGO.matches ? "lateral" : "flutuando");
}
if (navbar) {
  window.addEventListener("scroll", posicao, { passive: true });
  window.addEventListener("resize", posicao);
  posicao();
}

// ---------- 3. Item ativo ----------
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".nav-link"));
const secoes = links
  .map((a) => document.getElementById(a.dataset.nav ?? ""))
  .filter((s): s is HTMLElement => s !== null);

function marcarAtivo() {
  const corte = window.innerHeight * 0.35;
  let atual = secoes[0]?.id;
  let melhor = -Infinity;
  // A seção que passou da linha de corte por último (pela posição na página, não pela ordem do menu).
  for (const s of secoes) {
    const topo = s.getBoundingClientRect().top;
    if (topo <= corte && topo > melhor) {
      melhor = topo;
      atual = s.id;
    }
  }
  // Chegou no fim da página: marca a última.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secoes.length) {
    atual = secoes[secoes.length - 1].id;
  }
  links.forEach((a) => a.setAttribute("aria-current", String(a.dataset.nav === atual)));
}
if (secoes.length) {
  window.addEventListener("scroll", marcarAtivo, { passive: true });
  window.addEventListener("resize", marcarAtivo);
  marcarAtivo();
}
