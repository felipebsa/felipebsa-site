/** Anima um pedido atravessando as etapas da rota até a resposta (Requisicao.astro). */
import { gsap } from "gsap";
import { reduzMovimento } from "./comum";

interface Dados {
  cenarios: { para: number; status: number; corpo: unknown }[];
  respostas: string[];
  explica: string[];
}

export function requisicao() {
  const bancada = document.querySelector<HTMLElement>(".bancada")!;
  const dados: Dados = JSON.parse(bancada.dataset.dados!);
  const etapas = [...bancada.querySelectorAll(".etapa")];
  const linhas = [...bancada.querySelectorAll<HTMLElement>(".ln")];
  const corpo = bancada.querySelector(".corpo")!;
  const resposta = document.querySelector(".resposta")!;
  const codigo = bancada.querySelector<HTMLElement>(".codigo pre")!;
  const botoes = [...document.querySelectorAll<HTMLButtonElement>("[data-cenario]")];
  let fila: gsap.core.Timeline | undefined;

  const acender = (i: number) => {
    linhas.forEach((l) => l.classList.toggle("on", Number(l.dataset.etapa) === i));
    const alvo = linhas.find((l) => l.classList.contains("on"));
    if (alvo) codigo.scrollTo({ top: alvo.offsetTop - codigo.clientHeight / 3, behavior: reduzMovimento ? "auto" : "smooth" });
  };

  function rodar(n: number) {
    const c = dados.cenarios[n];
    const ok = c.para === etapas.length;
    fila?.kill();
    botoes.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    corpo.textContent = JSON.stringify(c.corpo, null, 1).replace(/\n\s*/g, " ");
    etapas.forEach((e) => e.classList.remove("passou", "parou", "agora"));
    resposta.className = "resposta";

    const passo = reduzMovimento ? 0 : 0.55;
    const ultima = Math.min(c.para, etapas.length - 1);
    fila = gsap.timeline();
    for (let i = 0; i <= ultima; i++) {
      fila.call(() => { etapas[i].classList.add("agora"); acender(i); }, [], i * passo);
      fila.call(() => {
        etapas[i].classList.remove("agora");
        etapas[i].classList.add(i === c.para ? "parou" : "passou");
      }, [], (i + 1) * passo);
    }
    fila.call(() => {
      resposta.className = `resposta ${ok ? "ok" : "erro"}`;
      resposta.querySelector("b")!.textContent = dados.respostas[n];
      resposta.querySelector("span")!.textContent = dados.explica[n];
    }, [], (ultima + 1) * passo);
    if (reduzMovimento) fila.progress(1);
  }

  botoes.forEach((b) => b.addEventListener("click", () => rodar(Number(b.dataset.cenario))));
  return rodar;
}
