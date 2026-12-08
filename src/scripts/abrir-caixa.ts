/**
 * Contato: a caixa começa fechada e abre quando aparece na tela; depois o gato sobe.
 * O movimento está em src/styles/secoes/contato.css; aqui só se põe e tira a classe.
 * Sem JavaScript, com movimento reduzido ou já à vista ao abrir, ela fica aberta.
 */
import { reduzMovimento } from "./comum";

const caixa = document.querySelector("#contato");
const topo = caixa?.querySelector(".caixa-topo");

if (caixa && topo && !reduzMovimento && topo.getBoundingClientRect().top >= window.innerHeight) {
  caixa.classList.add("caixa-fechada");
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      caixa.classList.remove("caixa-fechada");
      observador.disconnect(); // abre uma vez só
    },
    // espera quase todo o topo da caixa entrar, para a abertura ser vista
    { threshold: 0.8 },
  );
  observador.observe(topo);
}
