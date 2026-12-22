/** Animações do portfólio técnico. Com "reduzir movimento", nada daqui anima. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reduzMovimento } from "./comum";
import { campo } from "./campo";
import { requisicao } from "./requisicao";

gsap.registerPlugin(ScrollTrigger);

campo(document.querySelector<HTMLCanvasElement>("#campo")!, reduzMovimento);
const rodar = requisicao();

// "Ver mais" dos repositórios de estudo.
const mais = document.querySelector<HTMLButtonElement>(".mais")!;
const extras = [...document.querySelectorAll<HTMLElement>(".estudos li[hidden]")];
const textoMais = mais.textContent!;
mais.addEventListener("click", () => {
  const abrir = mais.getAttribute("aria-expanded") !== "true";
  extras.forEach((li) => (li.hidden = !abrir));
  mais.setAttribute("aria-expanded", String(abrir));
  mais.textContent = abrir ? mais.dataset.menos! : textoMais;
  if (abrir && !reduzMovimento) gsap.fromTo(extras, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.07, duration: 0.6, ease: "expo.out" });
  ScrollTrigger.refresh();
});

if (!reduzMovimento) {
  gsap.from(".letra", { yPercent: 110, duration: 1.2, stagger: 0.045, ease: "expo.out", delay: 0.1 });

  gsap.utils.toArray<HTMLElement>(".palavra").forEach((p, i) => {
    gsap.to(p, { xPercent: i ? 6 : -4, ease: "none", scrollTrigger: { trigger: "#inicio", start: "top top", end: "bottom top", scrub: true } });
  });

  gsap.utils.toArray<HTMLElement>(".foto-proj").forEach((f) => {
    gsap.fromTo(f, { clipPath: "inset(8% 6% 8% 6% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 20px)", ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "top 30%", scrub: true } });
    if (f.dataset.paralaxe !== undefined) {
      gsap.fromTo(f.querySelector("img"), { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
    }
  });

  ScrollTrigger.create({ trigger: ".bancada", start: "top 70%", once: true, onEnter: () => rodar(0) });
}
