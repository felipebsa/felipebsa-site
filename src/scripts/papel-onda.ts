/** Lambe-lambe do Contractsys: no hover o papel ondula uma vez, como se um vento passasse. */
import { reduzMovimento } from "./comum";

const forca = document.getElementById("papel-onda-forca");
const cartaz = document.querySelector<HTMLElement>(".lambe--contractsys");

if (forca && cartaz && !reduzMovimento) {
  const ruido = forca.previousElementSibling; // o <feTurbulence> do filtro
  let rodando = false;
  const DURACAO = 900;

  cartaz.addEventListener("pointerenter", () => {
    if (rodando) return;
    rodando = true;
    cartaz.classList.add("ondulando");
    const inicio = performance.now();

    function passo(agora: number) {
      const p = Math.min(1, (agora - inicio) / DURACAO);
      // sobe e desce (seno), com o ruído mudando um pouco ao longo do tempo
      forca!.setAttribute("scale", (Math.sin(p * Math.PI) * 7).toFixed(2));
      ruido?.setAttribute("baseFrequency", `${(0.01 + 0.006 * p).toFixed(4)} ${(0.026 + 0.012 * p).toFixed(4)}`);
      if (p < 1) requestAnimationFrame(passo);
      else {
        forca!.setAttribute("scale", "0");
        cartaz!.classList.remove("ondulando");
        rodando = false;
      }
    }
    requestAnimationFrame(passo);
  });
}
