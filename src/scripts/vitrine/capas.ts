// Capas animadas dos projetos. Cada uma se desenha num canvas do tamanho da tela e vira textura do vidro.
// `s` são os segundos desde que a capa apareceu: rolar rápido não pula a animação, e ela para fora da tela.
// Todas respondem ao mouse (objeto `mouse`) e a um clique ou toque na cena (`tocar`).
// As cores de cada capa ficam no topo do bloco dela.
import RUA from '../../assets/vitrine/nidaris-rua.svg?raw';

/** O mouse, para as cenas. x e y: de 0 a 1 na janela. forca: 1 mexendo, volta a 0 quando ele para um tempo. pressa: 0 a 1, a velocidade dele. */
export const mouse = { x: 0.5, y: 0.5, forca: 0, pressa: 0 };
if (matchMedia('(hover: hover)').matches) {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; // sem pressa para quem pede menos movimento
  let mexeu = -9e9, laco = 0;
  const passo = () => {
    mouse.forca += ((performance.now() - mexeu < 1600 ? 1 : 0) - mouse.forca) * 0.06; mouse.pressa *= 0.95;
    laco = mouse.forca > 0.005 ? requestAnimationFrame(passo) : 0;
  };
  addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
    if (!calmo) mouse.pressa = Math.min(1, mouse.pressa + Math.hypot(x - mouse.x, y - mouse.y) * 1.5); mouse.x = x; mouse.y = y; mexeu = performance.now(); laco ||= requestAnimationFrame(passo);
  }, { passive: true });
}

/** Conta os segundos em que o canvas esteve à vista e chama `pinta` uns 30 vezes por segundo, só enquanto ele aparece. */
function aVista(tela: HTMLElement, pinta: (s: number) => void) {
  let s = 0, antes = 0, laco = 0;
  const passo = (agora: number) => {
    laco = requestAnimationFrame(passo);
    if (agora - antes < 30) return;
    s += Math.min(0.1, (agora - antes) / 1000); antes = agora; pinta(s);
  };
  new IntersectionObserver(([x]) => { cancelAnimationFrame(laco); if (x.isIntersecting) { antes = performance.now(); laco = requestAnimationFrame(passo); } }, { threshold: 0.25 }).observe(tela);
}

/** A cena num canvas comum, para quando o vidro não entra. `leve`: quem pediu menos movimento vê a versão calma, com a câmera parada. */
export async function capaViva(nome: string, tela: HTMLCanvasElement, leve: boolean) {
  const capa = capas[nome](), c = tela.getContext('2d', { alpha: false })!, d = Math.min(1.75, devicePixelRatio);
  let s = 0;
  const pinta = () => {
    const w = Math.round(tela.clientWidth * d), h = Math.round(tela.clientHeight * d);
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    capa.pintar(c, w, h, leve && capa.leve ? capa.leve(s) : s);
  };
  await Promise.all([document.fonts.ready, capa.pronta]); pinta();
  addEventListener('resize', pinta);
  aVista(tela, (t) => { s = t; pinta(); });
  return capa;
}

/** Espera pelo `onload`: o `decode()` pode recusar uma imagem que está boa, e aí a página inteira perdia as animações. */
export const carregar = (src: string) => new Promise<HTMLImageElement>((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => erro(new Error(`Não carregou: ${src}`)); im.src = src; });
/** leve: troca os segundos por um andamento calmo, para quem pede menos movimento. pronta: espera antes de desenhar. textos: 0 a 1, some com as letras atrás das ripas fechadas. tocar: alguém clicou na cena. */
export interface Capa { tocar?: () => void; leve?: (s: number) => number; pronta?: Promise<unknown>; pintar(c: CanvasRenderingContext2D, w: number, h: number, s: number, textos?: number): void }

const FONTE = '"Host Grotesk", sans-serif';
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { x = lim(x); return x * x * (3 - 2 * x); };
const trecho = (p: number, a: number, b: number) => lim((p - a) / (b - a));
const caixa = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), h, r); };

/* ---------- Nidaris: o joão-de-barro voa sobre a rua e as placas das casas mudam quando ele passa ---------- */
function nidaris(): Capa {
  const COR = { ceu: '#0C4350', chao: '#0A2A33', creme: '#FBF1DE', laranja: '#FF6B3D', barro: '#B93F22', verde: '#4FA59B', pessego: '#F6B394' };
  // Traçados da marca, com o pássaro olhando para a esquerda.
  const PASSARO = {
    pernas: 'M-1.9 -63.4L-2.9 -55.7M2.4 -63.4L2.4 -55.7',
    corpo: 'M-18.2 -86L-17.9 -86.5L-17.4 -86.9L-16.8 -87.4L-16.2 -87.9L-15.5 -88.3L-14.8 -88.6L-14.1 -88.9L-13.4 -89.1L-12.8 -89.2L-12.1 -89.3L-11.4 -89.3L-10.7 -89.2L-10.1 -89.1L-9.4 -88.9L-8.8 -88.7L-8.2 -88.4L-7.6 -88L-7.2 -87.5L-6.8 -86.9L-6.4 -86.3L-5.9 -85.7L-5.5 -85L-5 -84.3L-4.3 -83.6L-3.6 -82.8L-2.8 -82L-1.9 -81.2L-0.9 -80.3L0 -79.4L1 -78.6L2 -77.7L2.9 -76.8L3.7 -76L4.5 -75.3L5.3 -74.5L6.1 -73.8L7 -73L7.9 -72.1L8.9 -71.2L10.1 -70.1L11.5 -68.9L13.3 -67.5L15.2 -65.9L17.2 -64.4L19.1 -62.8L20.8 -61.4L22.1 -60.1L23 -59.1L23.5 -58.3L23.6 -57.5L23.5 -57L23.1 -56.5L22.5 -56.2L21.8 -56L21 -56L20.2 -56.2L19.2 -56.7L18 -57.5L16.7 -58.5L15.2 -59.7L13.8 -60.9L12.3 -62L10.9 -62.8L9.6 -63.4L8.4 -63.6L7.3 -63.5L6.2 -63.3L5.2 -62.9L4.2 -62.5L3.1 -62.2L2 -62L1 -62L-0.2 -62.1L-1.4 -62.4L-2.6 -62.7L-3.8 -63.1L-5 -63.6L-6.1 -64.1L-7.2 -64.7L-8.2 -65.3L-9.1 -66L-9.9 -66.9L-10.7 -67.8L-11.4 -68.7L-12.1 -69.7L-12.8 -70.7L-13.4 -71.6L-13.9 -72.5L-14.4 -73.4L-14.9 -74.2L-15.3 -75.1L-15.6 -75.9L-16 -76.7L-16.2 -77.5L-16.5 -78.2L-16.8 -78.8L-17.1 -79.2L-17.3 -79.6L-17.5 -79.8L-17.7 -80L-17.9 -80.3L-18 -80.5L-18.1 -80.8L-18.2 -81.2L-18.3 -81.7L-18.5 -82.2L-18.6 -82.9L-18.6 -83.5L-18.7 -84.2L-18.6 -84.8L-18.5 -85.4Z',
    bico: 'M-23 -82.6L-17.3 -86L-16.8 -80.7Z',
    asa: 'M-7.2 -78.8L-6.6 -78.8L-5.9 -78.7L-5 -78.5L-4 -78.2L-3 -77.8L-2 -77.4L-1 -76.9L0 -76.4L0.9 -75.8L1.9 -75.1L2.8 -74.4L3.8 -73.6L4.7 -72.8L5.7 -71.9L6.7 -71L7.7 -70.1L8.8 -69.1L10.1 -67.9L11.5 -66.7L12.9 -65.4L14.2 -64.3L15.1 -63.2L15.7 -62.4L15.8 -62L15.4 -61.8L14.4 -62L13 -62.4L11.4 -62.9L9.6 -63.5L7.8 -64.2L6.2 -64.8L4.8 -65.3L3.6 -65.8L2.4 -66.2L1.2 -66.7L0 -67.1L-1.1 -67.6L-2.1 -68.1L-3 -68.6L-3.8 -69.2L-4.6 -69.8L-5.2 -70.4L-5.8 -71.1L-6.3 -71.8L-6.8 -72.5L-7.1 -73.2L-7.4 -73.8L-7.7 -74.4L-7.9 -75.1L-8 -75.7L-8.1 -76.4L-8.1 -77.1L-8.1 -77.7L-7.9 -78.2L-7.6 -78.5Z',
    penas: 'M-5.8 -75.9L-5.2 -75.7L-4.5 -75.5L-3.7 -75.3L-2.8 -75L-1.8 -74.6L-0.8 -74.2L0.3 -73.7L1.4 -73L2.7 -72.1L4.1 -71L5.6 -69.8L7.2 -68.5L8.7 -67.2L10 -66L11.2 -65.1L12 -64.4M-5.3 -74.2L-4.8 -74L-4.1 -73.8L-3.2 -73.5L-2.3 -73.2L-1.3 -72.8L-0.3 -72.4L0.7 -71.9L1.7 -71.3L2.7 -70.6L3.8 -69.8L5 -68.8L6.2 -67.8L7.3 -66.9L8.3 -66L9.2 -65.3L9.8 -64.7M-4.8 -72.5L-4.3 -72.3L-3.6 -72L-2.7 -71.7L-1.8 -71.4L-0.8 -71L0.1 -70.5L1.1 -70.1L1.9 -69.6L2.7 -69.1L3.6 -68.5L4.4 -67.9L5.2 -67.2L6 -66.5L6.7 -65.9L7.2 -65.4L7.7 -65.1M-4.3 -70.8L-3.8 -70.6L-3.1 -70.3L-2.2 -70L-1.3 -69.6L-0.3 -69.1L0.6 -68.7L1.5 -68.3L2.2 -68L2.8 -67.6L3.3 -67.2L3.8 -66.9L4.2 -66.5L4.6 -66.2L5 -65.9L5.3 -65.6L5.5 -65.4',
  };
  const [pernas, corpo, bico, asa, penas] = [PASSARO.pernas, PASSARO.corpo, PASSARO.bico, PASSARO.asa, PASSARO.penas].map((d) => new Path2D(d));
  type Placa = 'Alugado' | 'Vago' | 'Vence em 12 dias' | 'Renovado';
  const TOM: Record<Placa, [string, string]> = { Alugado: [COR.verde, COR.chao], Renovado: [COR.verde, COR.chao], Vago: [COR.creme, COR.chao], 'Vence em 12 dias': [COR.laranja, COR.chao] };
  // Meio de cada casa na rua, a altura do telhado e o que a placa diz antes e depois de ele passar.
  const CASAS: [number, number, Placa, Placa][] = [
    [75, 166, 'Alugado', 'Alugado'], [217, 158, 'Vago', 'Alugado'], [354, 190, 'Alugado', 'Alugado'], [482, 140, 'Vence em 12 dias', 'Renovado'], [626, 174, 'Alugado', 'Alugado'],
    [772, 178, 'Vago', 'Alugado'], [912, 166, 'Alugado', 'Alugado'], [1050, 180, 'Vence em 12 dias', 'Renovado'], [1175, 142, 'Alugado', 'Alugado'],
  ];
  const NINHO = 1292, POUSO = -268, IDA = 6, VOLTA = 5.4, PARADO = 5.4, ANTES = 3, // ANTES: o primeiro tempo pousado, antes de sair voando
     VOLTAS = IDA + VOLTA + PARADO, FIM_RUA = 40;
  const altura = (x: number) => -246 - Math.sin(x / 95) * 13; // voo ondulado, por cima das placas
  const avanco = (k: number) => k - Math.sin(2 * Math.PI * k) / (2 * Math.PI) * 0.7;
  /** Pousado, ele dá um pulinho para o lado, vira rápido, e volta. t: 0 a 1 do tempo parado; n muda o lado e o ritmo de cada vez. */
  function pousado(t: number, dura: number, n: number) {
    const r = t * dura, acaso = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1, d = n % 2 ? -13 : 13, a = dura * (0.17 + acaso * 0.06), b = dura * (0.66 + acaso * 0.07);
    const vai = trecho(r, a, a + 0.3), volta = trecho(r, b, b + 0.3), salto = Math.sin(vai * Math.PI) + Math.sin(volta * Math.PI);
    const lado = 1 - 2 * suave(trecho(r, a + 0.55, a + 0.7)) + 2 * suave(trecho(r, b - 0.45, b - 0.3));
    const agacha = [a, b].reduce((v, i) => v + Math.sin(trecho(r, i - 0.12, i) * Math.PI) * 0.07 + Math.sin(trecho(r, i + 0.3, i + 0.48) * Math.PI) * 0.08, 0);
    return { dx: d * (suave(vai) - suave(volta)), pulo: salto * 8, lado, agacha };
  }
  /** Onde o pássaro está `s` segundos depois de sair do ninho. lado: 1 olha para a esquerda, -1 para a direita. */
  function voo(s: number) {
    if (s < 0) return { x: NINHO, y: POUSO, ar: 0, ...pousado(1 + s / ANTES, ANTES, 0) };
    const r = s % VOLTAS;
    if (r > IDA + VOLTA) return { x: NINHO, y: POUSO, ar: 0, ...pousado((r - IDA - VOLTA) / PARADO, PARADO, Math.floor(s / VOLTAS) + 1) };
    const indo = r < IDA, k = indo ? r / IDA : (r - IDA) / VOLTA, x = indo ? NINHO + (FIM_RUA - NINHO) * avanco(k) : FIM_RUA + (NINHO - FIM_RUA) * avanco(k);
    const perto = suave(trecho(x, NINHO - 170, NINHO)); // sobe um pouco antes e pousa por cima do ninho
    const lado = indo ? 1 - 2 * suave(trecho(r, IDA - 0.35, IDA)) : -1 + 2 * suave(trecho(r, IDA + VOLTA - 0.3, IDA + VOLTA));
    return { x, y: altura(x) * (1 - perto) + POUSO * perto - Math.sin(perto * Math.PI) * 34, lado, ar: indo ? suave(k / 0.06) : suave((1 - k) / 0.06), dx: 0, pulo: 0, agacha: 0 };
  }
  // Em que instante da ida ele passa por cima de cada casa.
  const PASSA = CASAS.map(([x]) => { let a = 0, b = IDA; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (voo(m).x > x) a = m; else b = m; } return a; });
  const rua = new Image(); rua.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(RUA)}`;
  let pronta: HTMLCanvasElement | null = null; // a rua já desenhada no tamanho da tela

  function passaro(c: CanvasRenderingContext2D, s: number, v: ReturnType<typeof voo>) {
    const bate = Math.sin(s * 15) * (0.75 + 0.25 * Math.sin(s * 1.7));
    c.save(); c.translate(v.x + v.dx, v.y - v.pulo - bate * 3 * v.ar); c.scale(1.75 * v.lado, 1.75 * (1 - v.agacha)); c.rotate(-0.5 * v.ar); c.translate(2, 56 + 18 * v.ar);
    c.lineJoin = c.lineCap = 'round';
    const bater = (atras: boolean) => {
      c.save(); c.translate(-6, -77); c.rotate(v.ar * (atras ? -0.95 : -0.75) + v.ar * bate * 0.85 - v.pulo * 0.025); c.scale(1 + 0.45 * v.ar, 1 + 0.3 * v.ar); c.translate(6, 77);
      c.fillStyle = atras ? COR.barro : COR.creme; c.fill(asa); c.strokeStyle = COR.ceu; c.lineWidth = 0.72; c.stroke(asa); if (!atras) { c.lineWidth = 0.5; c.stroke(penas); } c.restore();
    };
    if (v.ar > 0.05) bater(true);
    c.strokeStyle = COR.laranja; c.lineWidth = 0.9; if (v.ar < 0.5) c.stroke(pernas);
    c.fillStyle = COR.laranja; c.fill(corpo); c.fill(bico); c.fillStyle = COR.ceu; c.beginPath(); c.arc(-13, -84.5, 1.2, 0, 7); c.fill();
    bater(false); c.restore();
  }

  let adianta = 0, agora = 0, tempoAntes = 0; // adianta: segundos pulados por quem clicou no pássaro parado
  return {
    leve: (s) => ANTES + IDA + VOLTA + (s % PARADO), // só o pássaro pousado, dando os pulinhos dele
    pronta: rua.decode().catch(() => {}),
    tocar: () => { const r = agora % VOLTAS; if (agora < 0) adianta -= agora; else if (r > IDA + VOLTA) adianta += VOLTAS - r; },
    pintar(c, w, h, tempo, textos = 1) {
      if (tempo < tempoAntes) adianta = 0; // a capa apareceu de novo
      tempoAntes = tempo;
      const s = agora = tempo - ANTES + adianta;
      const est = w < h, u = est ? w / 360 : Math.min(w / 1080, h / 590), base = h * (est ? 0.535 : 0.66), vista = w / u, v = voo(s);
      // a câmera acompanha o pássaro com folga e nunca passa das pontas da rua
      const olha = v.x + (est ? -0.1 * vista * (v.ar ? v.lado : 1) : 0), esq = vista >= 1400 ? 660 - vista / 2 : lim(olha - vista / 2, -40, 1360 - vista);
      c.fillStyle = COR.ceu; c.fillRect(0, 0, w, h);
      c.save(); c.translate(0, base); c.scale(u, u); c.translate(-esq, 0);
      if (!pronta || pronta.width !== Math.round(1400 * u)) {
        pronta = document.createElement('canvas'); pronta.width = Math.round(1400 * u); pronta.height = Math.round(295 * u); pronta.getContext('2d')!.drawImage(rua, 0, 0, pronta.width, pronta.height);
      }
      c.drawImage(pronta, -40, -290, 1400, 295);
      // calçada de cobogó, a mesma do site
      const L = 34, y0 = 5; c.fillStyle = COR.laranja; c.fillRect(esq - 1, y0, vista + 2, L);
      for (let x = Math.floor(esq / L) * L; x < esq + vista; x += L) {
        const a = L * 0.1, m = L / 2, b = L * 0.9; c.fillStyle = COR.barro; c.beginPath();
        c.moveTo(x + m, y0 + a); c.quadraticCurveTo(x + b, y0 + a, x + b, y0 + m); c.quadraticCurveTo(x + b, y0 + b, x + m, y0 + b); c.quadraticCurveTo(x + a, y0 + b, x + a, y0 + m); c.quadraticCurveTo(x + a, y0 + a, x + m, y0 + a); c.fill();
        c.fillStyle = COR.laranja; c.beginPath(); c.moveTo(x + m, y0 + a); c.quadraticCurveTo(x + m * 1.08, y0 + m * 0.92, x + b, y0 + m); c.quadraticCurveTo(x + m * 1.08, y0 + m * 1.08, x + m, y0 + b); c.quadraticCurveTo(x + m * 0.92, y0 + m * 1.08, x + a, y0 + m); c.quadraticCurveTo(x + m * 0.92, y0 + m * 0.92, x + m, y0 + a); c.fill();
      }
      c.fillStyle = COR.chao; c.fillRect(esq - 1, y0 + L, vista + 2, (h - base) / u);
      if (textos > 0.01) {
        c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `600 ${est ? 13 : 12.5}px ${FONTE}`;
        CASAS.forEach(([x, alto, antes, depois], i) => {
          const passou = Math.floor((s - PASSA[i]) / VOLTAS) + 1, desde = s - PASSA[i] - (passou - 1) * VOLTAS;
          const muda = antes !== depois && passou > 0 ? trecho(desde, 0, 0.55) : 1, nome = (muda < 0.4 ? passou + 1 : passou) % 2 ? depois : antes;
          const [fundo, letra] = TOM[nome], tw = c.measureText(nome).width + 20, pula = Math.sin(muda * Math.PI);
          c.save(); c.globalAlpha = textos; c.translate(x, -alto - 22 - pula * 7); c.scale(1, muda < 1 ? Math.max(0.08, Math.abs(Math.cos(muda / 0.8 * Math.PI * (muda < 0.8 ? 1 : 0)))) : 1);
          caixa(c, -tw / 2, -12, tw, 24, 5); c.fillStyle = fundo; c.fill(); c.fillStyle = letra; c.fillText(nome, 0, 0.8); c.restore();
        });
        c.textAlign = 'start';
      }
      passaro(c, s, v); c.restore();
    },
  };
}

/* ---------- Nippon: o carro no escuro total, com uma luz de inspeção que passa por ele ---------- */
function oficina(): Capa {
  const PRETO = '0,0,0', TAM = [2000, 1116], CARRO = [0.41, 0.53], FAROL = [0.465, 0.668]; // TAM: a foto inteira da oficina, de onde o carro foi recortado; os pontos vão de 0 a 1 nela
  let foto: HTMLImageElement, luzX = 0.41, luzY = 0.5, pisca = -9, agora = 0;
  return {
    pronta: carregar('/clientes/img/nippon-carro.webp').then((im) => { foto = im; }),
    leve: (s) => s * 0.35,
    tocar: () => { pisca = agora; },
    pintar(c, w, h, s) {
      if (s < agora) pisca = -9; // a capa apareceu de novo
      agora = s;
      const est = w < h, lw = est ? w * 1.85 : Math.max(w * 1.08, h * 1.02 * TAM[0] / TAM[1]), lh = lw * TAM[1] / TAM[0], k = lw / TAM[0];
      const x = w * (est ? 0.5 : 0.52) - CARRO[0] * lw, y = h * (est ? 0.25 : 0.42) - CARRO[1] * lh;
      c.fillStyle = `rgb(${PRETO})`; c.fillRect(0, 0, w, h); c.drawImage(foto, x + 320 * k, y + 230 * k, 1010 * k, 750 * k);
      // sozinha, a luz vai e volta pelo carro; com o mouse em cima, ela segue o mouse
      const vaX = CARRO[0] + Math.sin(s * 0.55 - 1.2) * 0.2, vaY = 0.48 + Math.sin(s * 0.9) * 0.09, m = mouse.forca;
      luzX += (vaX * (1 - m) + ((mouse.x * w - x) / lw) * m - luzX) * 0.09; luzY += (vaY * (1 - m) + ((mouse.y * h - y) / lh) * m - luzY) * 0.09;
      const lx = x + luzX * lw, ly = y + luzY * lh, raio = lw * 0.36;
      let g = c.createRadialGradient(lx, ly, raio * 0.12, lx, ly, raio);
      g.addColorStop(0, `rgba(${PRETO},0)`); g.addColorStop(0.45, `rgba(${PRETO},0.32)`); g.addColorStop(1, `rgba(${PRETO},0.86)`);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      // o farol acende com duas falhas, e pisca quando alguém clica
      const t = s - 1.1, liga = t < 0 ? 0 : t < 0.09 ? 0.8 : t < 0.2 ? 0.1 : t < 0.28 ? 0.6 : t < 0.42 ? 0.15 : 1, p = s - pisca, brilho = p < 0.7 ? (Math.floor(p / 0.12) % 2 ? 0.1 : 1.35) : liga * (0.94 + Math.sin(s * 2.1) * 0.06);
      if (brilho > 0) {
        const fx = x + FAROL[0] * lw, fy = y + FAROL[1] * lh;
        c.save(); c.globalCompositeOperation = 'lighter';
        for (const [r, a, achata] of [[0.11, 0.34, 1], [0.055, 0.75, 0.6]]) { // halo e lâmpada, pequenos o bastante para não clarear o preto em volta do carro
          c.save(); c.translate(fx, fy); c.rotate(-0.2); c.scale(1, achata);
          g = c.createRadialGradient(0, 0, 0, 0, 0, r * lw); g.addColorStop(0, `rgba(255,240,205,${Math.min(1, a * brilho)})`); g.addColorStop(0.35, `rgba(255,214,150,${a * brilho * 0.28})`); g.addColorStop(1, 'rgba(255,200,120,0)');
          c.fillStyle = g; c.fillRect(-r * lw, -r * lw, 2 * r * lw, 2 * r * lw); c.restore();
        }
        c.restore();
      }
    },
  };
}

/* ---------- LSA: a máquina cortando a chapa ---------- */
// A imagem é a da animação do site da marcenaria, separada em três camadas: a mesa, a ponte que corre na mesa e o cabeçote que corre
// na ponte. Assim o movimento é contínuo na taxa da tela, sem trocar foto, e as três juntas pesam menos de 50 KB.
function corte(): Capa {
  const FUNDO = '#fafaf8', SULCO = '#4a2a10', CLARO = '#ecd0a6', CORTE = 12, VOLTA = 1.8; // segundos de cada chapa e da volta ao começo
  type P = [number, number];
  // Tudo aqui está em pixels da imagem de 1000 x 700. `chao` leva um ponto da chapa (comprimento e largura, de 0 a 1) para a imagem, com a perspectiva.
  const chao = (u: number, v: number): P => { const z = 0.1244 * u - 0.1263 * v + 1; return [(422.79 * u + 161.64 * v + 235) / z, (-64.15 * u + 29.53 * v + 361) / z]; };
  const PES: [P, P] = [[528, 268], [835, 350]], PONTA: P = [692, 331], INCLINA = 0.262; // onde a ponte pisa, a ponta da fresa e a inclinação da ponte
  /** A ponte andou `du` no comprimento da mesa: a transformação que leva o desenho dela para o lugar novo, já no tamanho certo. */
  const mover = (du: number) => {
    const [ax, ay] = chao(0.887 + du, -0.103), [bx, by] = chao(0.902 + du, 1.169), dx = PES[1][0] - PES[0][0], dy = PES[1][1] - PES[0][1];
    const a = (bx - ax) / dx, d = a, b = (by - ay - d * dy) / dx;
    return [a, b, 0, d, ax - a * PES[0][0], ay - b * PES[0][0] - d * PES[0][1]] as const;
  };
  const ponta = (du: number, lado: number): P => { const [a, b, , d, e, f] = mover(du), x = PONTA[0] + lado, y = PONTA[1] + lado * INCLINA; return [a * x + e, b * x + d * y + f]; };

  // O caminho do corte: o contorno de uma porta e a divisão do meio. Cada ponto: quanto a ponte andou e quanto o cabeçote andou nela.
  const caminho: { du: number; lado: number; p: P; ate: number }[] = [];
  const passar = (du: number, lado: number) => { const p = ponta(du, lado), u = caminho.at(-1); caminho.push({ du, lado, p, ate: u ? u.ate + Math.hypot(p[0] - u.p[0], p[1] - u.p[1]) : 0 }); };
  const [D0, D1, L0, L1, RD, RL] = [0.03, -0.64, -105, 44, 0.05, 16], MEIO = -0.3;
  const reta = (a: P, b: P) => { for (let i = 1; i <= 40; i++) passar(a[0] + (b[0] - a[0]) * i / 40, a[1] + (b[1] - a[1]) * i / 40); };
  const canto = (du: number, lado: number, de: number) => { for (let i = 1; i <= 10; i++) { const g = de + i / 10 * Math.PI / 2; passar(du + Math.cos(g) * RD, lado + Math.sin(g) * RL); } };
  passar(MEIO, L0);
  reta([MEIO, L0], [D0 - RD, L0]); canto(D0 - RD, L0 + RL, -Math.PI / 2);
  reta([D0, L0 + RL], [D0, L1 - RL]); canto(D0 - RD, L1 - RL, 0);
  reta([D0 - RD, L1], [D1 + RD, L1]); canto(D1 + RD, L1 - RL, Math.PI / 2);
  reta([D1, L1 - RL], [D1, L0 + RL]); canto(D1 + RD, L0 + RL, Math.PI);
  reta([D1 + RD, L0], [MEIO, L0]); reta([MEIO, L0], [MEIO, L1]);
  const total = caminho.at(-1)!.ate;

  let mesa: HTMLImageElement, ponte: HTMLImageElement, cabecote: HTMLImageElement, antes = 0, tempo = 0, pressa = 0;
  const camada = (n: string) => carregar(`/clientes/img/lsa/${n}.webp`);
  return {
    pronta: Promise.all(['mesa', 'ponte', 'cabecote'].map(camada)).then((v) => { [mesa, ponte, cabecote] = v; }),
    leve: (s) => s * 0.4,
    tocar: () => { pressa = 1; },
    pintar(c, w, h, s) {
      // mexer o mouse ou clicar acelera o corte
      const est = w < h, passou = lim(s - antes, 0, 0.1); antes = s; pressa = Math.max(0, pressa - passou * 0.5);
      tempo = (tempo + passou * (1 + Math.max(pressa, mouse.pressa) * 1.6)) % (CORTE + VOLTA);
      const lw = est ? w * 1.12 : Math.min(w * 0.62, h), k = lw / 1000, x = w * (est ? 0.485 : 0.56) - lw / 2 - (mouse.x - 0.5) * mouse.forca * w * 0.012, y = h * (est ? 0.27 : 0.37) - lw * 0.35;
      // onde a fresa está; na volta ela sobe, atravessa a chapa e desce no começo
      const cortando = tempo < CORTE, feito = total * Math.min(1, tempo / CORTE), volta = suave(trecho(tempo, CORTE + 0.15, CORTE + VOLTA - 0.15)), ergue = cortando ? 0 : Math.sin(trecho(tempo, CORTE, CORTE + VOLTA) * Math.PI) * 9;
      let i = caminho.findIndex((q) => q.ate >= feito); if (i < 1) i = 1;
      const A = caminho[i - 1], B = caminho[i], f = lim((feito - A.ate) / (B.ate - A.ate)), ini = caminho[0];
      let du = A.du + (B.du - A.du) * f, lado = A.lado + (B.lado - A.lado) * f; du += (ini.du - du) * volta; lado += (ini.lado - lado) * volta;
      const M = mover(du), p = ponta(du, lado);

      c.fillStyle = FUNDO; c.fillRect(0, 0, w, h);
      c.save(); c.translate(x, y); c.scale(k, k); c.imageSmoothingQuality = 'high'; c.drawImage(mesa, 0, 0);
      // o sulco: escuro no fundo e um fio claro na beirada; some quando entra a chapa nova
      c.lineJoin = c.lineCap = 'round'; c.globalAlpha = 1 - volta;
      for (const [cor, larg, desce] of [[CLARO, 2.6, 1.1], [SULCO, 2.4, 0]] as const) {
        c.strokeStyle = cor; c.lineWidth = larg; c.beginPath(); c.moveTo(ini.p[0], ini.p[1] + desce);
        for (let n = 1; n < i; n++) c.lineTo(caminho[n].p[0], caminho[n].p[1] + desce);
        c.lineTo(cortando ? p[0] : B.p[0], (cortando ? p[1] : B.p[1]) + desce); c.stroke();
      }
      c.globalAlpha = 1;
      // sombras da fresa e da ponte na chapa
      const [ax, ay] = chao(0.9 + du, 0.02), [bx, by] = chao(0.9 + du, 0.98);
      c.strokeStyle = 'rgba(50,28,10,.07)'; for (const larg of [26, 16, 8]) { c.lineWidth = larg; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
      c.save(); c.translate(p[0], p[1] - 3); c.scale(1, 0.42); const g = c.createRadialGradient(0, 0, 2, 0, 0, 34); g.addColorStop(0, 'rgba(40,20,5,.42)'); g.addColorStop(1, 'rgba(40,20,5,0)'); c.fillStyle = g; c.fillRect(-34, -34, 68, 68); c.restore();
      // ponte e cabeçote (os números são o canto de cada recorte na imagem)
      c.save(); c.transform(...M); c.drawImage(ponte, 490, 110); c.drawImage(cabecote, 648 + lado, 60 + lado * INCLINA - ergue); c.restore();
      // serragem saindo da fresa
      if (cortando) for (let n = 0; n < 18; n++) {
        const t = s * 1.7 + n * 0.377, vida = t % 1, sorte = Math.sin(n * 91.7 + Math.floor(t) * 37.3), alto = 20 + Math.abs(Math.sin(n * 12.9)) * 24;
        c.globalAlpha = (1 - vida) * 0.9; c.fillStyle = n % 3 ? '#c08d55' : '#e3c08f';
        c.beginPath(); c.arc(p[0] + sorte * 52 * vida, p[1] - Math.sin(vida * Math.PI) * alto + vida * 8, n % 3 ? 1.7 : 2.4, 0, 7); c.fill();
      }
      c.globalAlpha = 1; c.restore();
    },
  };
}

/* ---------- Quinta Navalha: o poste girando e alguém marcando horário no celular ---------- */
function barbearia(): Capa {
  const COR = { fundo: '#0b0d12', papel: '#e6e8e7', carta: '#ffffff', tinta: '#0c0e12', apagado: '#6d747b', vermelho: '#c9252c', azul: '#2552b8', creme: '#f6f4ec', linha: '#c9cdcf' };
  const PIX = new Path2D('M5.283 18.36a3.505 3.505 0 0 0 2.493-1.032l3.6-3.6a.684.684 0 0 1 .946 0l3.613 3.613a3.504 3.504 0 0 0 2.493 1.032h.71l-4.56 4.56a3.647 3.647 0 0 1-5.156 0L4.85 18.36ZM18.428 5.627a3.505 3.505 0 0 0-2.493 1.032l-3.613 3.614a.67.67 0 0 1-.946 0l-3.6-3.6A3.505 3.505 0 0 0 5.283 5.64h-.434l4.573-4.572a3.646 3.646 0 0 1 5.156 0l4.559 4.559ZM1.068 9.422 3.79 6.699h1.492a2.483 2.483 0 0 1 1.744.722l3.6 3.6a1.73 1.73 0 0 0 2.443 0l3.614-3.613a2.482 2.482 0 0 1 1.744-.723h1.767l2.737 2.737a3.646 3.646 0 0 1 0 5.156l-2.736 2.736h-1.768a2.482 2.482 0 0 1-1.744-.722l-3.613-3.613a1.77 1.77 0 0 0-2.444 0l-3.6 3.6a2.483 2.483 0 0 1-1.744.722H3.791l-2.723-2.723a3.646 3.646 0 0 1 0-5.156'); // símbolo do Pix, numa caixa de 24 x 24
  const HORAS = ['08:00', '08:45', '09:30', '10:15', '11:00', '11:45', '12:30', '14:00', '14:45', '15:30', '16:15', '17:00', '17:45', '18:30', '19:15'];
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const sorte = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const dias = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; }), fim = dias[5];
  const periodo = dias[0].getMonth() === fim.getMonth() ? `${dias[0].getDate()} a ${fim.getDate()} de ${MES[fim.getMonth()]}` : `${dias[0].getDate()} de ${MES[dias[0].getMonth()]} a ${fim.getDate()} de ${MES[fim.getMonth()]}`;
  const ocupado = (dia: number, i: number) => sorte(dia * 31 + i + 5) < 0.42;
  const VOLTA = 8.4; // segundos de cada reserva
  const escolha = (n: number) => { const livres = HORAS.map((_, i) => i).filter((i) => i > 2 && i < 12 && !ocupado(n % 6, i)); return livres[Math.floor(sorte(n + 70) * livres.length)] ?? 4; };

  // O poste é um tambor listrado dentro de um vidro. A luz só depende da altura, então girar é o mesmo que deslizar as listras:
  // um pedaço que se repete é calculado uma vez (a conta é a do shader do site da barbearia) e depois só anda para o lado.
  let pedaco: HTMLCanvasElement | null = null;
  function listras(r: number) {
    if (pedaco && pedaco.height === 2 * r) return pedaco;
    const larg = Math.round(3.2258 * r), c = document.createElement('canvas'); c.width = larg; c.height = 2 * r;
    const x2 = c.getContext('2d')!, im = x2.createImageData(larg, 2 * r), d = im.data, faixa = (v: number, meio: number, m: number, b: number) => suave((m + b - Math.abs(v - meio)) / b);
    for (let j = 0; j < 2 * r; j++) {
      const y = 1 - (j + 0.5) / r, z = Math.sqrt(Math.max(0, 1 - y * y)), dentro = lim(y / 0.93, -1, 1), nz = Math.sqrt(Math.max(0, 1 - dentro * dentro));
      const luz = (0.16 + 0.98 * Math.max(0, dentro * 0.58 + nz * 0.76)) * (0.35 + 0.65 * suave(nz / 0.34)), vidro = suave((Math.abs(y) - 0.915) / 0.03) * 0.85, a = Math.asin(lim(y, -1, 1));
      const reflexo = faixa(a, 0.62, 0.105, 0.035) * 0.7 + faixa(a, -0.74, 0.035, 0.06) * 0.32 + (1 - z) ** 3 * 0.28 + faixa(a, 0.62, 0.02, 0.5) * 0.1;
      for (let i = 0; i < larg; i++) {
        let f = ((((i / larg) + Math.asin(dentro) * 0.275) % 1) + 1) % 1 * 4; const b = 6 / r;
        const verm = suave((f - 1) / b + 0.5) * (1 - suave((f - 2) / b + 0.5)), azul = suave((f - 3) / b + 0.5) * (1 - suave((f - 4) / b + 1));
        for (let k = 0; k < 3; k++) {
          let v = [0.93, 0.925, 0.89][k]; v += ([0.7, 0.035, 0.045][k] - v) * verm; v += ([0.02, 0.1, 0.36][k] - v) * azul;
          v *= luz; v += ([0.65, 0.7, 0.71][k] * (0.55 + 0.5 * z) - v) * vidro; d[(j * larg + i) * 4 + k] = 255 * lim(v + reflexo) ** (1 / 1.9);
        }
        d[(j * larg + i) * 4 + 3] = 255 * lim((1 - Math.abs(y)) * r / 2);
      }
    }
    x2.putImageData(im, 0, 0); return pedaco = c;
  }

  let giro = 0, antes = 0, impulso = 0, incX = 0, incY = 0;
  /** A tela do celular, em 300 x 540. s: segundos. */
  function app(c: CanvasRenderingContext2D, s: number) {
    const n = Math.floor(s / VOLTA), t = s % VOLTA, dia = n % 6, alvo = escolha(n), letra = (p: number, q = 600) => { c.font = `${q} ${p}px ${FONTE}`; };
    const vez = suave(trecho(t, VOLTA - 0.6, VOLTA)), marcou = t > 1.5, entrou = suave(trecho(t, 1.9, 2.4)) * (1 - suave(trecho(t, 6.5, 7))), pago = t > 4.3;
    c.fillStyle = COR.papel; c.fillRect(0, 0, 300, 540); c.textBaseline = 'middle';
    c.fillStyle = COR.tinta; letra(15.5); c.fillText(periodo, 20, 46);
    c.fillStyle = COR.carta; c.fillRect(20, 68, 15, 15); c.fillStyle = COR.tinta; letra(12.5, 400); c.fillText('livre', 42, 76); c.fillStyle = COR.apagado; c.fillText('00:00', 90, 76); c.fillRect(90, 75.5, c.measureText('00:00').width, 1.2); c.fillText('ocupado', 130, 76);
    // dias: a marca preta desliza para o próximo no fim de cada reserva
    const onde = dia + (dia === 5 ? -5 : 1) * vez; c.fillStyle = COR.tinta; caixa(c, 16 + onde * 45, 98, 43, 54, 4); c.fill(); c.textAlign = 'center';
    dias.forEach((d, i) => { const claro = Math.abs(onde - i) < 0.5; c.fillStyle = claro ? '#fff' : COR.apagado; letra(11.5, 400); c.fillText(SEMANA[d.getDay()], 37.5 + i * 45, 113); letra(16); c.fillText(String(d.getDate()), 37.5 + i * 45, 134); });
    // horários do dia
    c.save(); c.beginPath(); c.rect(0, 160, 300, 380); c.clip();
    for (const [qual, x] of [[dia, -300 * vez], [(dia + 1) % 6, 300 * (1 - vez)]]) {
      if (x >= 300) continue;
      HORAS.forEach((hora, i) => {
        const cx = x + 16 + (i % 3) * 91, cy = 170 + Math.floor(i / 3) * 50, meu = qual === dia && i === alvo, cheio = ocupado(qual, i);
        if (meu && marcou) { const a = suave(trecho(t, 1.5, 1.75)); c.fillStyle = COR.carta; caixa(c, cx, cy, 86, 42, 4); c.fill(); c.globalAlpha = a; c.fillStyle = pago ? COR.azul : COR.vermelho; caixa(c, cx, cy, 86, 42, 4); c.fill(); c.globalAlpha = 1; }
        else if (!cheio) { c.fillStyle = COR.carta; caixa(c, cx, cy, 86, 42, 4); c.fill(); }
        c.fillStyle = meu && marcou ? '#fff' : cheio ? COR.apagado : COR.tinta; letra(14.5, cheio ? 400 : 600); c.fillText(hora, cx + 43, cy + 22);
        if (cheio) { const tw = c.measureText(hora).width; c.fillRect(cx + 43 - tw / 2, cy + 21, tw, 1.2); }
      });
    }
    c.restore();
    // a folha do pagamento sobe por cima
    if (entrou > 0) {
      c.fillStyle = `rgba(12,14,18,${0.45 * entrou})`; c.fillRect(0, 0, 300, 540);
      c.save(); c.translate(0, 540 - 236 * entrou); c.fillStyle = COR.carta; caixa(c, 0, 0, 300, 260, 14); c.fill();
      c.textAlign = 'left'; c.fillStyle = COR.tinta; letra(19); c.fillText(pago ? 'Horário marcado' : 'Confirmar horário', 20, 34);
      letra(14.5); c.fillText('Corte', 20, 74); c.textAlign = 'right'; c.fillText('R$ 35,00', 280, 74);
      const d = dias[dia]; letra(14.5, 400); c.textAlign = 'left'; c.fillText(`${SEMANA[d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()]}`, 20, 98); c.textAlign = 'right'; c.fillText(HORAS[alvo], 280, 98);
      c.fillStyle = COR.linha; c.fillRect(20, 120, 260, 1.2);
      const aperta = Math.sin(trecho(t, 3.8, 4.1) * Math.PI) * 0.03; c.save(); c.translate(150, 170); c.scale(1 - aperta, 1 - aperta);
      c.fillStyle = pago ? COR.azul : COR.tinta; caixa(c, -130, -25, 260, 50, 4); c.fill(); c.fillStyle = '#fff'; letra(15.5); c.textAlign = 'center'; c.fillText(pago ? 'Pix recebido' : 'Pagar com Pix', pago ? 10 : 0, 1);
      if (pago) { const v = trecho(t, 4.35, 4.7); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-62, 1); c.lineTo(-62 + 5 * Math.min(1, v * 2), 1 + 5 * Math.min(1, v * 2)); if (v > 0.5) c.lineTo(-57 + 10 * (v - 0.5) * 2, 6 - 11 * (v - 0.5) * 2); c.stroke(); }
      c.restore(); c.restore();
    }
    // o toque do dedo: no horário e depois no botão
    const hx = 59 + (alvo % 3) * 91, hy = 191 + Math.floor(alvo / 3) * 50;
    for (const [q, tx, ty] of [[1.4, hx, hy], [3.8, 150, 474]]) { const v = trecho(t, q - 0.35, q + 0.45); if (v > 0 && v < 1) { c.globalAlpha = Math.sin(v * Math.PI) * 0.35; c.fillStyle = COR.tinta; c.beginPath(); c.arc(tx, ty, 13 + 15 * trecho(v, 0.45, 1), 0, 7); c.fill(); c.globalAlpha = 1; } }
    c.textAlign = 'start';
  }

  return {
    leve: (s) => s * 0.5,
    tocar: () => { impulso = 1; },
    pintar(c, w, h, s, textos = 1) {
      const est = w < h, passou = lim(s - antes, 0, 0.1); antes = s; impulso = Math.max(0, impulso - passou * 0.5);
      giro += passou * (0.16 + Math.max(impulso, mouse.pressa) * 0.9);
      c.fillStyle = COR.fundo; c.fillRect(0, 0, w, h);
      // poste, deitado de ponta a ponta
      const r = Math.round(est ? h * 0.062 : h * 0.105), meio = h * (est ? 0.26 : 0.35), p = listras(r);
      c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, meio - r - 3, w, 2 * r + 6);
      for (let x = -((giro % 1) * p.width); x < w; x += p.width) c.drawImage(p, Math.round(x), Math.round(meio - r), p.width + 1, p.height);
      // emblema: o anel gira junto com o poste
      const R = r * (est ? 1.2 : 1.62), ex = w * (est ? 0.2 : 0.24);
      c.save(); c.translate(ex, meio); c.fillStyle = COR.fundo; c.beginPath(); c.arc(0, 0, R * 1.05, 0, 7); c.fill();
      c.lineWidth = R * 0.14; for (let i = 0; i < 20; i++) { c.strokeStyle = i % 2 ? COR.creme : i % 4 ? COR.azul : COR.vermelho; c.beginPath(); c.arc(0, 0, R * 0.9, i * Math.PI / 10 + giro * 1.4, (i + 1.03) * Math.PI / 10 + giro * 1.4); c.stroke(); }
      if (textos > 0.01) { c.globalAlpha = textos; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${R * 0.68}px ${FONTE}`; c.fillText('QN', 0, R * 0.04); c.globalAlpha = 1; c.textAlign = 'start'; }
      c.restore();
      // celular, um pouco inclinado; com o mouse ele acompanha de leve
      incX += ((mouse.x - 0.5) * mouse.forca - incX) * 0.08; incY += ((mouse.y - 0.5) * mouse.forca - incY) * 0.08;
      const k = est ? h * 0.44 / 560 : Math.min(h * 0.62 / 560, w * 0.24 / 320);
      c.save(); c.translate(w * (est ? 0.67 : 0.68) + incX * w * 0.02, h * (est ? 0.065 : 0.07) + 280 * k + incY * h * 0.03); c.rotate(0.06 + incX * 0.08 + Math.sin(s * 0.7) * 0.008); c.scale(k, k);
      c.fillStyle = 'rgba(0,0,0,.35)'; caixa(c, -156, -270, 330, 570, 44); c.fill();
      c.fillStyle = '#23272f'; caixa(c, -162, -282, 324, 564, 42); c.fill(); c.fillStyle = '#0a0b0e'; caixa(c, -159, -279, 318, 558, 40); c.fill();
      caixa(c, -150, -270, 300, 540, 32); c.save(); c.clip(); c.translate(-150, -270); app(c, s); c.restore();
      // na hora do pagamento o Pix sai do botão e sobe para fora do celular
      const v = trecho(s % VOLTA, 4.25, 6.3);
      if (v > 0 && v < 1) {
        const sobe = 1 - (1 - v) ** 2.2, tam = 46 * (0.4 + 0.6 * suave(v / 0.18)) * (1 + Math.sin(lim(v / 0.3) * Math.PI) * 0.12);
        c.globalAlpha = suave(v / 0.08) * (1 - suave((v - 0.78) / 0.22)); c.translate(Math.sin(v * 7) * 10, 200 - 420 * sobe); c.rotate(Math.sin(v * 7 + 1) * 0.1);
        c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 26 * k; c.shadowOffsetY = 8 * k; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, tam, 0, 7); c.fill(); c.shadowColor = 'transparent';
        c.scale(tam / 21, tam / 21); c.translate(-12, -12); c.fillStyle = '#32bcad'; c.fill(PIX); c.globalAlpha = 1;
      }
      c.restore();
    },
  };
}

export const capas: Record<string, () => Capa> = { nidaris, oficina, corte, barbearia };
