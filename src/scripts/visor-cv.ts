/**
 * Visor do currículo: os links com `data-abrir-cv` abrem o CV aqui mesmo, no lugar de baixar.
 * Abre crescendo a partir do botão clicado; fecha com a seta, Esc ou o voltar do navegador.
 * Ctrl/Cmd/Shift + clique continua abrindo o PDF normalmente.
 */
import { bloquearPagina, recorte, reduzMovimento, TELA_CHEIA } from "./comum";

const visor = document.getElementById("cv-visor");
const voltar = document.getElementById("cv-voltar");

if (visor && voltar) {
  let aberto = false;
  let origem: HTMLElement | null = null;
  let rolagem = 0;
  let anim: Animation | null = null;

  function abrirCV(botao: HTMLElement) {
    if (aberto) return;
    aberto = true;
    origem = botao;
    rolagem = window.scrollY;
    visor!.hidden = false;
    visor!.scrollTop = 0;
    bloquearPagina(true);
    history.pushState({ cv: 1 }, "", "#curriculo");
    anim?.cancel();
    if (!reduzMovimento) {
      anim = visor!.animate([{ clipPath: recorte(botao.getBoundingClientRect()) }, { clipPath: TELA_CHEIA }], {
        duration: 650,
        easing: "cubic-bezier(.65,0,.25,1)",
      });
    }
    requestAnimationFrame(() => visor!.classList.add("aberto"));
    voltar!.focus({ preventScroll: true });
  }

  function fecharCV(veioDoHistorico: boolean) {
    if (!aberto) return;
    aberto = false;
    if (!veioDoHistorico && location.hash === "#curriculo") history.back();
    visor!.classList.remove("aberto");
    const fim = () => {
      visor!.hidden = true;
      bloquearPagina(false);
      window.scrollTo(0, rolagem);
      origem?.focus({ preventScroll: true });
    };
    anim?.cancel();
    // Fecha "encolhendo" até o botão de origem, se ele ainda estiver visível.
    const alvo = origem && origem.getClientRects().length ? origem.getBoundingClientRect() : null;
    if (reduzMovimento || !alvo) return fim();
    anim = visor!.animate([{ clipPath: TELA_CHEIA }, { clipPath: recorte(alvo) }], {
      duration: 500,
      easing: "cubic-bezier(.65,0,.25,1)",
      fill: "forwards",
    });
    anim.onfinish = () => {
      fim();
      anim?.cancel();
      anim = null;
    };
  }

  document.querySelectorAll<HTMLElement>("[data-abrir-cv]").forEach((b) => {
    b.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      document.getElementById("navbar")?.classList.remove("menu-aberto");
      abrirCV(b);
    });
  });
  voltar.addEventListener("click", () => fecharCV(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && aberto) fecharCV(false);
  });
  window.addEventListener("popstate", () => {
    if (aberto) fecharCV(true);
  });
  // Entrou direto em ...#curriculo? Limpa o endereço (o visor só abre por clique).
  if (location.hash === "#curriculo") history.replaceState(null, "", location.pathname + location.search);
}
