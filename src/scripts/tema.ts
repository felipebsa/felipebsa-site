/** Botão de tema claro/escuro. O tema inicial é aplicado antes no <head> (Base.astro). */
const raiz = document.documentElement;
const botao = document.getElementById("tema-botao");

function mostrarIcone() {
  if (!botao) return;
  const escuro = raiz.getAttribute("data-theme") === "dark";
  botao.querySelector(".icone-sol")?.classList.toggle("hidden", !escuro);
  botao.querySelector(".icone-lua")?.classList.toggle("hidden", escuro);
  botao.setAttribute("aria-label", escuro ? "Mudar para o tema claro" : "Mudar para o tema escuro");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", escuro ? "#232a14" : "#f2eee3");
  // Avisa quem quiser saber (o mascote no Rive vai ouvir isso pra trocar de cor).
  document.dispatchEvent(new CustomEvent("tema-mudou", { detail: { escuro } }));
}

if (botao) {
  mostrarIcone();
  botao.addEventListener("click", () => {
    const novo = raiz.getAttribute("data-theme") === "dark" ? "light" : "dark";
    raiz.setAttribute("data-theme", novo);
    try {
      localStorage.setItem("tema", novo);
    } catch {
      // navegador bloqueou o localStorage: o tema só não fica guardado
    }
    mostrarIcone();
  });
}
