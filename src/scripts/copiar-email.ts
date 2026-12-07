/** Botão "Copiar e-mail" do Contato. */
const copiar = document.getElementById("copiar-email");
const aviso = document.getElementById("copiar-aviso");

function avisar(ok: boolean) {
  if (!aviso) return;
  aviso.textContent = ok ? "E-mail copiado." : "Não consegui copiar. Selecione o e-mail no botão ao lado.";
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
