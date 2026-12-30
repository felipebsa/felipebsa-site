/**
 * Cartas empilhadas dos projetos (components/tecnico/Cartas.astro).
 * Cada carta sabe o lugar dela na pilha pela variável --i (0 = frente) e o CSS faz a transição.
 * Elas só passam quando a pessoa pede: seta, clique na pilha ou arrasto.
 * Aqui só se troca o --i e se anima a carta que sai pelo lado e volta para trás (ou o contrário).
 */
import { reduzMovimento } from "./comum";

const SAIDA = { transform: "translate(-34%, 0) rotate(-3deg)", opacity: 0 };
const NA_FRENTE = { transform: "none", opacity: 1 };

document.querySelectorAll<HTMLElement>(".cartas").forEach((pilha) => {
  const monte = pilha.querySelector<HTMLElement>(".monte")!;
  const cartas = [...monte.querySelectorAll<HTMLElement>(".carta")];
  const controles = pilha.querySelector<HTMLElement>(".passar")!;
  const [numero, nome] = [controles.querySelector("b")!, controles.querySelector("span")!];
  const total = cartas.length;
  let atual = 0;

  function passar(passo: number) {
    // Clique rápido: a animação anterior termina na hora e a pilha segue do lugar certo
    cartas.forEach((c) => c.getAnimations().forEach((a) => a instanceof CSSTransition || a.finish()));
    const saindo = cartas[atual];
    atual = (atual + passo + total) % total;
    const chegando = cartas[atual];

    cartas.forEach((c, i) => {
      c.style.setProperty("--i", String((i - atual + total) % total));
      c.toggleAttribute("aria-hidden", i !== atual);
      if (i !== atual) c.setAttribute("aria-hidden", "true");
    });
    numero.textContent = `${atual + 1}/${total}`;
    nome.textContent = chegando.dataset.nome!;
    if (reduzMovimento) return;

    // Para a frente, a carta da frente sai pelo lado. Para trás, a que volta entra por ali.
    const carta = passo > 0 ? saindo : chegando;
    carta.classList.add("no-ar");
    const voo = carta.animate(passo > 0 ? [NA_FRENTE, SAIDA] : [SAIDA, NA_FRENTE], { duration: 420, easing: passo > 0 ? "cubic-bezier(0.5, 0, 0.75, 0.4)" : "cubic-bezier(0.16, 1, 0.3, 1)" });
    voo.onfinish = () => {
      carta.classList.remove("no-ar");
      // já atrás de todas, aparece aos poucos no fim da pilha
      if (passo > 0) carta.animate({ opacity: [0, 1] }, { duration: 260 });
    };
  }

  controles.hidden = false;
  controles.addEventListener("click", (e) => {
    const botao = (e.target as Element).closest<HTMLElement>("[data-passo]");
    if (botao) passar(Number(botao.dataset.passo));
  });

  // Clicar na pilha passa para a próxima. No toque, arrastar para o lado também passa.
  let inicio: PointerEvent | null = null;
  monte.addEventListener("pointerdown", (e) => { inicio = e.button ? null : e; });
  monte.addEventListener("pointerup", (e) => {
    if (!inicio) return;
    const dx = e.clientX - inicio.clientX, dy = e.clientY - inicio.clientY;
    inicio = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) passar(dx < 0 ? 1 : -1);
    else if (Math.hypot(dx, dy) < 8) passar(1);
  });
  monte.addEventListener("pointercancel", () => { inicio = null; });

  // A pilha chega fechada e abre quando aparece na tela
  if (!reduzMovimento) {
    pilha.classList.add("fechada");
    new IntersectionObserver(([v], olho) => {
      if (!v.isIntersecting) return;
      pilha.classList.remove("fechada");
      olho.disconnect();
    }, { threshold: 0.35 }).observe(pilha);
  }
});
