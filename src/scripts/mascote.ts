/**
 * Mascote no Rive: carrega o .riv em cada <canvas data-mascote-riv> e liga os controles.
 *
 * O arquivo do Rive tem um View Model "Mascote" com dois botões (booleanos):
 *  - escuro: troca as cores do gato para o tema escuro;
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
