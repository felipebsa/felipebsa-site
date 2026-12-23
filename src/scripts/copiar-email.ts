/** Botão "Copiar e-mail" do Contato. */
const copiar = document.getElementById("copiar-email");
const aviso = document.getElementById("copiar-aviso");

function avisar(ok: boolean) {
  if (!aviso || !copiar) return;
  // As mensagens vêm prontas no botão (data-ok, data-erro), no idioma da página.
  aviso.textContent = (ok ? copiar.dataset.ok : copiar.dataset.erro) ?? "";
  setTimeout(() => (aviso.textContent = ""), 2500);
}

copiar?.addEventListener("click", async () => {
  const email = copiar.getAttribute("data-email") ?? "";
  try {
    await navigator.clipboard.writeText(email);
    avisar(true);
  } catch {
    avisar(false);
  }
});

export {}; // vira módulo, para os nomes daqui não baterem com os de outros scripts
