/**
 * Projetos: cada lambe-lambe é "colado" no muro quando aparece, um por vez.
 * Como na rua: o papel chega na mão, torto e com a parte de baixo solta da parede;
 * o topo encosta primeiro, a parte de baixo cai e bate no muro, e a mão alisa e ajeita.
 *
 * Usa Web Animations (el.animate) em vez de CSS porque:
 *  - a fila "um por vez" precisa saber quando cada cartaz começa;
 *  - sem `fill: forwards`, quando acaba o cartaz volta ao transform do CSS e o hover continua funcionando.
 *
 * Os cartazes começam escondidos pela classe `com-movimento` no <html> (posta no <head>
 * do Base.astro, antes da página aparecer, para não piscar). Sem JS ou com
 * prefers-reduced-motion, essa classe não existe e os cartazes aparecem parados.
 */
import { reduzMovimento } from "./comum";

/**
 * O gesto de cada cartaz, na ordem da página. Quatro iguais no mesmo ritmo parecem máquina.
 *   duracao  ms da chegada até o papel ficar alisado
 *   pausa    ms até o próximo começar (alguém pegando o próximo cartaz)
 *   x, y     de onde ele vem, em px
 *   torto    graus na mão (negativo = para o outro lado)
 *   sobra    graus que ainda fica torto ao bater, e é ajeitado depois
 *   dobra    quanto a parte de baixo está solta da parede, em graus
 */
const GESTOS = [
  { duracao: 1250, pausa: 820, x: -30, y: -70, torto: 10, sobra: 3.5, dobra: 38 }, // chega torto e se ajeita
  { duracao: 950, pausa: 620, x: 0, y: -55, torto: -4, sobra: 0, dobra: 46 }, // bate reto e rápido
  { duracao: 1350, pausa: 940, x: 45, y: -45, torto: 7, sobra: -1.5, dobra: 30 }, // vem de lado, com calma
  { duracao: 1100, pausa: 700, x: -10, y: -85, torto: -11, sobra: -2.5, dobra: 42 },
];
const ESPERA_INICIAL = 250; // respiro antes do primeiro, para dar tempo de olhar

const cartazes = document.querySelectorAll<HTMLElement>(".lambe");
document.documentElement.dataset.lambes = "ok"; // avisa o <head> que este script carregou

if (!reduzMovimento && cartazes.length && "IntersectionObserver" in window) {
  const fila: HTMLElement[] = [];
  let livreEm = 0; // momento em que o próximo cartaz pode começar

  const colar = (el: HTMLElement, atraso: number) => {
    const g = GESTOS[[...cartazes].indexOf(el) % GESTOS.length];
    const giro = parseFloat(getComputedStyle(el).getPropertyValue("--giro")) || 0;
    const tempo: KeyframeAnimationOptions = { duration: g.duracao, delay: atraso, fill: "backwards" };
    const chega = "cubic-bezier(.23,1,.32,1)";
    const cai = "cubic-bezier(.55,0,.9,.4)"; // papel caindo: acelera

    el.classList.add("colado");

    // O cartaz inteiro: onde está e quão torto. Mesma lista de funções em todos os quadros,
    // para o navegador interpolar cada uma.
    const lugar = (x: number, y: number, torto: number) => `translate(${x}px, ${y}px) rotate(${giro + torto}deg)`;
    el.animate(
      [
        { offset: 0, opacity: 0, transform: lugar(g.x, g.y, g.torto), filter: "drop-shadow(0 34px 22px rgb(0 0 0 / .35))", easing: chega },
        { offset: .18, opacity: 1 },
        { offset: .42, transform: lugar(0, -5, g.sobra), filter: "drop-shadow(0 18px 14px rgb(0 0 0 / .28))", easing: cai },
        { offset: .64, transform: lugar(0, 0, g.sobra), filter: "drop-shadow(0 2px 2px rgb(0 0 0 / .15))" },
        // um instante parado, e a mão ajeita o que ficou torto
        { offset: .72, transform: lugar(0, 0, g.sobra), easing: "cubic-bezier(.65,0,.35,1)" },
        { offset: 1, opacity: 1, transform: lugar(0, 0, 0), filter: "drop-shadow(0 0 0 rgb(0 0 0 / 0))" },
      ],
      tempo,
    );

    // O papel, com a dobradiça no topo (transform-origin no CSS): o topo encosta primeiro.
    // Fica separado do cartaz para não mexer no transform-origin que cada hover usa.
    const folha = (dobra: number, sx: number, sy: number) => `perspective(900px) rotateX(${dobra}deg) scale(${sx}, ${sy})`;
    el.querySelector(".lambe-papel")?.animate(
      [
        { offset: 0, transform: folha(g.dobra, 1.14, 1.14), easing: chega },
        { offset: .42, transform: folha(g.dobra * .75, 1.04, 1.04), easing: cai },
        { offset: .64, transform: folha(-4, .995, .985), easing: chega }, // bateu no muro
        // alisada: a mão passa de cima para baixo e o papel estica um pouco antes de assentar
        { offset: .82, transform: folha(0, 1.012, 1.028), easing: "ease-in-out" },
        { offset: 1, transform: folha(0, 1, 1) },
      ],
      tempo,
    );
  };

  // Põe na fila na ordem da página; cada um começa depois da pausa do anterior.
  const andarFila = () => {
    const agora = performance.now();
    for (const el of fila.splice(0)) {
      const inicio = Math.max(agora + (livreEm ? 0 : ESPERA_INICIAL), livreEm);
      colar(el, inicio - agora);
      livreEm = inicio + GESTOS[[...cartazes].indexOf(el) % GESTOS.length].pausa;
    }
  };

  const observador = new IntersectionObserver(
    (entradas) => {
      const visiveis = entradas.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      if (!visiveis.length) return;
      visiveis.sort((a, b) => [...cartazes].indexOf(a) - [...cartazes].indexOf(b));
      for (const el of visiveis) observador.unobserve(el);
      fila.push(...visiveis);
      andarFila();
    },
    // Só começa quando um bom pedaço do cartaz já está na tela.
    { threshold: 0.35 },
  );
  cartazes.forEach((el) => observador.observe(el));
} else {
  // Navegador sem IntersectionObserver: mostra os cartazes parados em vez de deixá-los escondidos.
  document.documentElement.classList.remove("com-movimento");
}
