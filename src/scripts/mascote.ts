/**
 * Mascote no Rive: carrega o .riv em cada <canvas data-mascote-riv> e liga os controles.
 *
 * O arquivo do Rive tem um View Model "Mascote" com dois botões (booleanos):
 *  - escuro: avisa o Rive do tema escuro (hoje o contorno fica preto nos dois temas,
 *    mas o botão continua ligado para dar para mudar a cor só no .riv, sem mexer aqui);
 *  - parado: congela tudo na pose do desenho (para quem pede menos movimento).
 * A state machine "Mascote" já é a padrão do artboard, então começa sozinha.
 */

const canvases = document.querySelectorAll<HTMLCanvasElement>("canvas[data-mascote-riv]");
const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

function temaEscuro() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

async function iniciar(canvas: HTMLCanvasElement) {
  // O runtime do Rive pesa (~700 KB de JS + ~2 MB de WebAssembly). Por isso ele é
  // importado aqui dentro, sob demanda: vira um arquivo separado que só baixa depois
  // que a página já apareceu, e não atrasa o nome, o texto nem o botão de Currículo.
  const [{ Rive, Layout, Fit, Alignment, RuntimeLoader }, wasm, wasmReserva] = await Promise.all([
    import("@rive-app/canvas"),
    // `?url` faz o Vite copiar o .wasm para o build e devolver o endereço dele.
    // Assim o site serve o próprio arquivo, em vez de buscar num CDN de fora.
    import("@rive-app/canvas/rive.wasm?url"),
    import("@rive-app/canvas/rive_fallback.wasm?url"),
  ]);
  RuntimeLoader.setWasmUrl(wasm.default);
  RuntimeLoader.setWasmFallbackUrl(wasmReserva.default);

  const rive = new Rive({
    src: canvas.dataset.mascoteRiv!,
    canvas,
    // Sem isso o runtime web toca só a primeira animação do arquivo (a respiração)
    // e ignora a state machine, que é quem toca rabo, piscar, tema e olhar.
    stateMachine: "Mascote",
    autoplay: true,
    // autoBind liga a instância padrão do View Model à animação; sem isso
    // os botões escuro/parado não teriam efeito.
    autoBind: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }),
    onLoad: () => {
      // Ajusta o tamanho do desenho à tela (inclusive em telas de alta densidade).
      rive.resizeDrawingSurfaceToCanvas();
      const vm = rive.viewModelInstance;
      const escuro = vm?.boolean("escuro");
      const parado = vm?.boolean("parado");
      if (escuro) escuro.value = temaEscuro();
      if (parado) parado.value = menosMovimento.matches;

      // O botão de tema (src/scripts/tema.ts) avisa quando o tema muda.
      document.addEventListener("tema-mudou", (e) => {
        if (escuro) escuro.value = (e as CustomEvent<{ escuro: boolean }>).detail.escuro;
      });
      // Se a pessoa mudar a preferência de movimento com a página aberta.
      menosMovimento.addEventListener("change", () => {
        if (parado) parado.value = menosMovimento.matches;
      });
      window.addEventListener("resize", () => rive.resizeDrawingSurfaceToCanvas());

      // A cobra olha para o mouse. O canvas não recebe o mouse (pointer-events: none,
      // para não atrapalhar o clique no nome), então quem mede é a página inteira e
      // manda para o Rive dois números de -1 a 1: olharX (esquerda/direita) e olharY (cima/baixo).
      const olharX = vm?.number("olharX");
      const olharY = vm?.number("olharY");
      if (olharX && olharY) {
        let alvoX = 0;
        let alvoY = 0;
        let rodando = false;
        // A ~400px do olho ela já olha "no máximo" para aquele lado.
        const limitar = (v: number) => Math.max(-1, Math.min(1, v));
        // O Rive não suaviza sozinho: a cada quadro a pupila anda 15% do caminho até
        // o alvo (isso se chama lerp), então ela desliza em vez de pular.
        const passo = () => {
          olharX.value += (alvoX - olharX.value) * 0.15;
          olharY.value += (alvoY - olharY.value) * 0.15;
          const chegou = Math.abs(alvoX - olharX.value) + Math.abs(alvoY - olharY.value) < 0.002;
          if (chegou) rodando = false;
          else requestAnimationFrame(passo);
        };
        window.addEventListener(
          "pointermove",
          (e) => {
            if (menosMovimento.matches) return;
            const caixa = canvas.getBoundingClientRect();
            // Centro do olho da cobra no desenho: x 528 e y 186 de um artboard 1774 x 887.
            const olhoX = caixa.left + caixa.width * (528 / 1774);
            const olhoY = caixa.top + caixa.height * (186 / 887);
            alvoX = limitar((e.clientX - olhoX) / 400);
            alvoY = limitar((e.clientY - olhoY) / 400);
            if (!rodando) {
              rodando = true;
              requestAnimationFrame(passo);
            }
          },
          { passive: true },
        );
      }
    },
    onLoadError: () => {
      // Sem o arquivo, o espaço fica vazio, que é o mesmo visual de antes do mascote.
      canvas.remove();
    },
  });
}

// Só começa depois que a página terminou de carregar e o navegador ficou livre,
// para o mascote nunca competir com o conteúdo.
function quandoLivre(fn: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 200);
}

if (canvases.length) {
  const comecar = () => quandoLivre(() => canvases.forEach((c) => void iniciar(c)));
  if (document.readyState === "complete") comecar();
  else window.addEventListener("load", comecar, { once: true });
}
