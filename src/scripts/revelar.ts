/**
 * Entrada dos itens ao rolar. Marque um elemento com data-revelar="<efeito>" e o CSS
 * de base.css cuida do resto. (Os lambe-lambes têm a animação própria: colar-lambes.ts.)
 *   subir   aparece subindo um pouco (listas, textos, pasta de estudos)
 *   titulo  o título sobe de dentro de uma fenda (clip-path)
 *
 * Por que IntersectionObserver e não animation-timeline: view() (só CSS)?
 * Com view() a animação fica presa à rolagem: quem rola devagar lê o texto meio transparente,
 * e no Firefox não funciona. Aqui ela toca uma vez, inteira, quando o item aparece.
 *
 * Quem já está na tela quando a página abre nunca é escondido (sem piscar),
 * e sem JavaScript tudo aparece normal: o estado escondido só existe se este script rodar.
 */
import { reduzMovimento } from "./comum";

const itens = document.querySelectorAll<HTMLElement>("[data-revelar]");

if (!reduzMovimento && itens.length && "IntersectionObserver" in window) {
  const observador = new IntersectionObserver(
    (entradas) => {
      // Itens que aparecem juntos (os 4 cartazes, uma lista) entram em cascata, na ordem da página.
      const visiveis = entradas.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      visiveis.forEach((el, i) => {
        // Atraso não uniforme (0, 70, 125, 175...): uniforme demais parece máquina.
        el.style.setProperty("--atraso", `${Math.round(70 * i ** 0.8)}ms`);
        el.classList.remove("a-revelar");
        observador.unobserve(el);
      });
    },
    // Só dispara quando o item já entrou um pouco (80px acima da borda de baixo).
    { rootMargin: "0px 0px -80px 0px" },
  );

  for (const el of itens) {
    if (el.getBoundingClientRect().top < window.innerHeight) continue; // já está à vista
    el.classList.add("a-revelar");
    observador.observe(el);
  }
}
