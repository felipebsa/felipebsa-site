/**
 * Vida das capas dos projetos: o pássaro do Nidaris pula e vira, a logo da Nippon suja e é limpa.
 * Cada cena só anda enquanto a capa está na tela. Com "reduzir movimento", nem é chamada.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Toca `cena` só com o elemento à vista. */
function soNaTela(el: Element, cena: gsap.core.Animation) {
  ScrollTrigger.create({ trigger: el, start: "top 75%", end: "bottom 15%", onToggle: (s) => cena.paused(!s.isActive) });
}

const TELHADO = { x: 640, y: 404, largura: 261, altura: 243 }; // topo do arco da casa, em pixels da imagem
const POUSOS = [-62, 0, 62]; // onde ele para, a partir do meio do telhado

export function passaro() {
  const ave = document.querySelector<SVGGElement>("[data-passaro]");
  const asa = document.querySelector<SVGGElement>("[data-asa]");
  if (!ave || !asa) return;

  // x: posição no telhado. pulo: altura do salto. lado: 1 olha para a esquerda, -1 para a direita. agacha: achata o corpo.
  const e = { x: 0, pulo: 0, lado: 1, agacha: 0, asa: 0 };
  const desenha = () => {
    const k = e.x / TELHADO.largura;
    const desce = TELHADO.altura * (1 - Math.sqrt(1 - k * k)); // acompanha a curva do telhado
    const giro = k * 24;
    ave.setAttribute("transform", `translate(${TELHADO.x + e.x} ${TELHADO.y + desce - e.pulo}) rotate(${giro}) scale(${e.lado} ${1 - e.agacha})`);
    asa.setAttribute("transform", `rotate(${e.asa} -6 -77)`);
  };

  const cena = gsap.timeline({ paused: true, onUpdate: desenha });
  let onde = 1;
  function proximo() {
    const t = cena.duration(), espera = t ? gsap.utils.random(2.2, 4.8) : 0.9;
    onde = onde === 1 ? gsap.utils.random([0, 2]) : 1;
    cena
      .to(e, { agacha: 0.09, duration: 0.12, ease: "power2.out" }, t + espera)
      .to(e, { agacha: -0.04, duration: 0.1 })
      .to(e, { x: POUSOS[onde], duration: 0.3, ease: "none" }, "<")
      .to(e, { pulo: 34, asa: -13, duration: 0.15, ease: "power2.out" }, "<")
      .to(e, { pulo: 0, asa: 0, duration: 0.15, ease: "power2.in" }, ">")
      .to(e, { agacha: 0.08, duration: 0.06 })
      .to(e, { agacha: 0, duration: 0.2, ease: "power2.out" })
      // a virada: um tempinho parado e pronto, já está olhando para o outro lado
      .to(e, { lado: () => -Math.sign(e.lado), duration: 0.15, ease: "power1.inOut" }, "+=0.28")
      .to(e, { pulo: 9, duration: 0.075, yoyo: true, repeat: 1, ease: "power1.out" }, "<")
      .call(proximo);
  }
  proximo();
  soNaTela(ave.closest(".foto-proj")!, cena);
}

export function sujeira() {
  const caixa = document.querySelector<HTMLElement>(".sujeira");
  if (!caixa) return;
  const [poeira, respingos] = caixa.querySelectorAll("img");
  const linha = caixa.querySelector("i");
  const cena = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 5 })
    .set(caixa, { "--limpo": "-60%" }, 0)
    .to(poeira, { opacity: 1, duration: 2.6, ease: "sine.inOut" }, 0.8)
    .to(respingos, { opacity: 1, duration: 1.8, ease: "sine.inOut" }, 1.7)
    // a limpeza: uma linha reta atravessa a capa e a sujeira some atrás dela
    .set(linha, { opacity: 1 }, 4.2)
    .fromTo(caixa, { "--limpo": "-60%" }, { "--limpo": "165%", duration: 2.2, ease: "sine.inOut", immediateRender: false }, 4.2)
    .set(linha, { opacity: 0 })
    .set([poeira, respingos], { opacity: 0 });
  soNaTela(caixa, cena);
}
