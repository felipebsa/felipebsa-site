/**
 * Botão de idioma (PT/EN) da navbar. É um link comum para a mesma página no outro idioma.
 * Este script só acrescenta a seção em que a pessoa está (#projetos etc.) no clique,
 * para ela não voltar ao topo ao trocar de idioma.
 */
document.querySelectorAll<HTMLAnchorElement>("[data-troca-idioma]").forEach((link) => {
  link.addEventListener("click", () => {
    // #curriculo e #estudos são telas que abrem por cima (não existem na outra página como seção).
    const secao = location.hash;
    if (secao && secao !== "#curriculo" && secao !== "#estudos") link.hash = secao;
  });
});
