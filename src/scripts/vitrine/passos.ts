// Rolagem em passos: um gesto pequeno basta e a cena termina sozinha, sempre uma por vez.
// O dedo e a roda do mouse só escolhem a direção; quem leva a página até a próxima parada é o `ir`.
// Barra de rolagem, leitor de tela e afins continuam nativos: quando param no meio, a página assenta.
import gsap from 'gsap';

const GATILHO = 0.18; // parte do trecho que, arrastada, já dispara o resto
const RODA = 30; // pixels de roda que contam como um gesto (um dente do mouse vale uns 100)

/** `paradas` devolve a posição de cada parada em pixels; é chamada de novo a cada uso porque a tela pode mudar.
 *  `dedo`: quanto a página anda para cada pixel do dedo. */
export function criarPassos(paradas: () => number[], duracao: (de: number, para: number) => number, dedo = 1.5) {
  const vai = { y: 0 };
  let tween: gsap.core.Tween | null = null;
  const andando = () => !!tween?.isActive();
  const ultima = () => paradas().length - 1;
  /** Onde a página está, contando em paradas: 1.5 é o meio do caminho entre a 1 e a 2. */
  const lugar = () => {
    const p = paradas(), y = scrollY;
    if (y <= p[0]) return 0;
    const i = p.findIndex((v) => v > y);
    return i < 0 ? p.length - 1 : i - 1 + (y - p[i - 1]) / (p[i] - p[i - 1]);
  };
  let alvo = Math.round(lugar());

  function ir(i: number) {
    const de = alvo;
    alvo = Math.min(ultima(), Math.max(0, i));
    tween?.kill();
    vai.y = scrollY;
    tween = gsap.to(vai, { y: paradas()[alvo], duration: duracao(de, alvo), ease: 'power2.out', onUpdate: () => scrollTo({ top: vai.y, behavior: 'instant' }) });
  }
  /** Um passo na direção `d`. No meio de uma cena, voltar é na hora; seguir em frente espera ela passar da metade. */
  function passo(d: number) {
    if (andando() && Math.sign(paradas()[alvo] - scrollY) === d && tween!.progress() < 0.5) return;
    if (alvo + d >= 0 && alvo + d <= ultima()) ir(alvo + d);
  }
  /** Nas pontas a rolagem é a do navegador: puxar para atualizar no começo e um rodapé maior que a tela no fim. */
  const nativo = (d: number) => !andando() && ((d < 0 && alvo === 0) || (alvo === ultima() && (d > 0 || scrollY > paradas()[alvo] + 2)));
  const ampliado = () => (window.visualViewport?.scale ?? 1) > 1.01;

  // Dedo
  let toque: { y: number; t: number; de: number; solto: boolean; nosso: boolean | null } | null = null;
  addEventListener('touchstart', (ev) => {
    toque = ev.touches.length === 1 && !ampliado() ? { y: ev.touches[0].clientY, t: ev.timeStamp, de: scrollY, solto: !andando(), nosso: null } : null;
  }, { passive: true });
  addEventListener('touchmove', (ev) => {
    if (!toque || ev.touches.length > 1) return;
    const dy = toque.y - ev.touches[0].clientY, d = Math.sign(dy);
    if (!d && toque.nosso === null) return;
    toque.nosso ??= !nativo(d);
    if (!toque.nosso) return;
    if (ev.cancelable) ev.preventDefault();
    if (toque.t < 0) return; // este gesto já disparou
    const p = paradas(), viz = p[alvo + d], trecho = viz === undefined ? innerHeight : Math.abs(viz - p[alvo]);
    if (Math.abs(dy) * dedo >= Math.min(trecho * GATILHO, innerHeight * 0.18)) { toque.t = -1; passo(d); }
    else if (toque.solto && viz !== undefined) scrollTo({ top: toque.de + dy * dedo, behavior: 'instant' });
  }, { passive: false });
  const soltar = (ev: TouchEvent) => {
    const g = toque; toque = null;
    if (!g?.nosso || g.t < 0) return;
    const dy = g.y - ev.changedTouches[0].clientY, rapido = Math.abs(dy) > 12 && Math.abs(dy) / Math.max(1, ev.timeStamp - g.t) > 0.35;
    if (rapido && ev.type === 'touchend') passo(Math.sign(dy)); else if (g.solto) ir(alvo);
  };
  addEventListener('touchend', soltar, { passive: true });
  addEventListener('touchcancel', soltar, { passive: true });

  // Roda e trackpad. O trackpad segue mandando eventos depois do gesto: só vale de novo após uma pausa, uma virada ou um impulso novo.
  let soma = 0, quando = 0, forca = 0, sentido = 0, gasto = false;
  addEventListener('wheel', (ev) => {
    if (ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY) || !ev.deltaY) return;
    const v = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? innerHeight : 1), d = Math.sign(v), pausa = ev.timeStamp - quando > 140;
    if (pausa || d !== sentido || (gasto && !andando() && Math.abs(v) > forca * 1.6 + 8)) { soma = 0; gasto = false; }
    quando = ev.timeStamp; sentido = d; forca = Math.abs(v);
    if (nativo(d)) { if (gasto) ev.preventDefault(); return; }
    ev.preventDefault();
    if (gasto) return;
    soma += v;
    if (Math.abs(soma) >= RODA) { gasto = true; passo(d); }
  }, { passive: false });

  // Teclado
  addEventListener('keydown', (ev) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const espaco = ev.key === ' ' && !(ev.target as Element).closest('a, button');
    const d = ev.key === 'ArrowDown' || ev.key === 'PageDown' || (espaco && !ev.shiftKey) ? 1 : ev.key === 'ArrowUp' || ev.key === 'PageUp' || espaco ? -1 : 0;
    if (ev.key === 'Home') { ev.preventDefault(); ir(0); } else if (ev.key === 'End') { ev.preventDefault(); ir(ultima()); }
    else if (d && !nativo(d)) { ev.preventDefault(); passo(d); }
  });

  // Parou no meio por outro caminho: segue na direção em que vinha.
  let espera = 0;
  const assentar = () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => {
      if (toque || andando() || ampliado()) return;
      const l = lugar(), p = paradas();
      const i = l > alvo ? Math.ceil(l - GATILHO) : Math.floor(l + GATILHO);
      if (scrollY >= p[p.length - 1] - 2) { alvo = p.length - 1; return; }
      if (Math.abs(scrollY - p[i]) > 2) ir(i); else alvo = i;
    }, 350);
  };
  addEventListener('scroll', () => { if (!andando()) assentar(); }, { passive: true });
  addEventListener('resize', assentar);
  assentar();

  /** destino: a parada para onde a página está indo sozinha, ou -1 quando está parada ou em rolagem nativa. */
  return { ir, destino: () => (andando() ? alvo : -1) };
}
