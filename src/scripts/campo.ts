/** Malha de pontos que ondula devagar e se abre em volta do ponteiro. */
export function campo(tela: HTMLCanvasElement, reduzido: boolean) {
  const g = tela.getContext('2d');
  if (!g) return;
  let w = 0, h = 0, mx = -999, my = -999, px = -999, py = -999, visivel = true, quadro = 0;

  // As cores vêm dos tokens, então trocam junto com o tema.
  let cor = '';
  const lerCor = () => (cor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim());
  lerCor();

  const desenhar = (ms: number) => {
    const t = ms / 1000;
    px += (mx - px) * 0.08;
    py += (my - py) * 0.08;
    g.clearRect(0, 0, w, h);
    const passo = w < 700 ? 26 : 30;
    for (let y = passo / 2; y < h; y += passo) {
      for (let x = passo / 2; x < w; x += passo) {
        const onda = Math.sin(x * 0.008 + t * 0.7) * Math.cos(y * 0.011 - t * 0.5);
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy) || 1;
        const perto = Math.max(0, 1 - d / 190);
        const empurra = perto * perto * 22;
        const r = 0.8 + Math.max(0, onda) * 1.1 + perto * 1.8;
        g.globalAlpha = perto > 0.05 ? 0.25 + perto * 0.65 : 0.12 + Math.max(0, onda) * 0.28;
        g.fillStyle = cor;
        g.fillRect(x + (dx / d) * empurra - r, y + (dy / d) * empurra - r + onda * 5, r * 2, r * 2);
      }
    }
  };
  const laco = (ms: number) => {
    desenhar(ms);
    quadro = visivel && !reduzido ? requestAnimationFrame(laco) : 0;
  };
  const medir = () => {
    const d = Math.min(devicePixelRatio, 2);
    w = tela.clientWidth;
    h = tela.clientHeight;
    tela.width = w * d;
    tela.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    desenhar(0);
  };

  medir();
  addEventListener('resize', medir);
  new MutationObserver(() => {
    lerCor();
    desenhar(performance.now());
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  if (reduzido) return;
  const mirar = (e: PointerEvent) => {
    const r = tela.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  };
  // Ao entrar, a luz já aparece no mouse (px/py pulam direto), sem viajar de onde estava.
  tela.parentElement!.addEventListener('pointerenter', (e) => {
    mirar(e);
    px = mx;
    py = my;
  });
  tela.parentElement!.addEventListener('pointermove', mirar);
  // Sem 'pointerleave' de propósito: quando o mouse sai, a luz fica parada no último ponto.
  new IntersectionObserver(([x]) => {
    visivel = x.isIntersecting;
    if (visivel && !quadro) quadro = requestAnimationFrame(laco);
  }).observe(tela);
}
