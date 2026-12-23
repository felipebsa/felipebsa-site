// GSAP + ScrollTrigger, e a rolagem suave das páginas que usam `suavizar`.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
export const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Só com mouse: no toque a rolagem é a do próprio aparelho. */
export function suavizar() {
  if (reduzido || matchMedia('(pointer: coarse)').matches) return;
  const lenis = new Lenis({ lerp: 0.13, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((s) => lenis.raf(s * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.fonts?.ready.then(() => ScrollTrigger.refresh());
export { gsap, ScrollTrigger };
