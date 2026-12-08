/**
 * Mascote: registra o elemento <cat-snake>, passa o tema do site para ele e para a
 * animação para quem pede menos movimento.
 */
import "./cat-snake.js";

const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

// O cat-snake sozinho só reduz o movimento (ainda pisca). A regra do site é ficar parado,
// e o atributo `static` dele faz exatamente isso.
function aplicar() {
  document.querySelectorAll("cat-snake").forEach((gato) => gato.toggleAttribute("static", menosMovimento.matches));
}

aplicar();
// Se a pessoa mudar a preferência com a página aberta.
menosMovimento.addEventListener("change", aplicar);

// theme="dark" é do próprio cat-snake: cobra mais clara e uma borda clara em volta.
const raiz = document.documentElement;
function aplicarTema() {
  const tema = raiz.getAttribute("data-theme") === "dark" ? "dark" : "light";
  document.querySelectorAll("cat-snake").forEach((gato) => gato.setAttribute("theme", tema));
}

aplicarTema();
// Observa o <html>: quando o botão de tema troca o data-theme, o gato troca junto.
new MutationObserver(aplicarTema).observe(raiz, { attributeFilter: ["data-theme"] });
