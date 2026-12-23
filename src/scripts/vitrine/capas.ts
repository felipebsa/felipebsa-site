// Capas animadas dos projetos. Cada uma se desenha num canvas do tamanho da tela,
// recebe `p` (0 no começo, 1 no fim) e vira textura do vidro. Quem conta o tempo é a página:
// a cena começa quando a capa aparece, então rolar rápido não pula a animação.
// Exceção: as capas em `continuas`, e as fotos com sujeira, seguem se mexendo enquanto estão na tela.
// As cores de cada capa ficam no topo do bloco dela.
import RUA from '../../assets/vitrine/nidaris-rua.svg?raw';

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
    capa.pintar(c, w, h, leve && capa.leve ? capa.leve(s) : continuas.has(nome) ? s : encher(s));
  };
  await Promise.all([document.fonts.ready, capa.pronta]); pinta();
  addEventListener('resize', pinta);
  aVista(tela, (t) => { if (!continuas.has(nome) && s > 6.5) return; s = t; pinta(); });
}

/** A sujeira da Nippon num canvas transparente por cima da foto. */
export async function sujeiraViva(tela: HTMLCanvasElement) {
  const c = tela.getContext('2d')!, rasc = document.createElement('canvas');
  const [poeira, respingos] = await Promise.all(MANCHAS.map(carregar));
  let antes = 0;
  aVista(tela, (s) => {
    const r = andamentoSujeira(s);
    if (!r && !antes) return;
    antes = r; c.clearRect(0, 0, tela.width, tela.height);
    if (r) sujar(c, rasc, poeira, respingos, r, 0, 0, tela.width, tela.height);
  });
}

export const MANCHAS = ['/clientes/img/nippon-poeira.webp', '/clientes/img/nippon-respingos.webp'];
/** Espera pelo `onload`: o `decode()` pode recusar uma imagem que está boa, e aí a página inteira perdia as animações. */
export const carregar = (src: string) => new Promise<HTMLImageElement>((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => erro(new Error(`Não carregou: ${src}`)); im.src = src; });
/** Andamento, de 0 a 1, das capas que terminam. `s`: segundos desde que a capa apareceu. */
export const encher = (s: number) => 1 - (1 - Math.min(1, Math.max(0, (s - 0.35) / 5.5))) ** 1.6;

/** leve: troca os segundos por um andamento calmo, para quem pede menos movimento. pronta: espera antes de desenhar. textos: 0 a 1, some com as letras atrás das ripas fechadas. */
export interface Capa { leve?: (s: number) => number; pronta?: Promise<unknown>; pintar(c: CanvasRenderingContext2D, w: number, h: number, p: number, textos?: number): void }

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

  return {
    leve: (s) => ANTES + IDA + VOLTA + (s % PARADO), // só o pássaro pousado, dando os pulinhos dele
    pronta: rua.decode().catch(() => {}),
    pintar(c, w, h, tempo, textos = 1) {
      const s = tempo - ANTES;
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

/* ---------- Barbearia: a semana enchendo, horário por horário ---------- */
function agenda(): Capa {
  const COR = { fundo: '#0c0e12', linha: '#23272e', texto: '#f3f4f3', apagado: '#8b939a', vermelho: '#c9252c', azul: '#1b3f86' };
  const DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], HORAS = ['8h', '8h45', '9h30', '10h15', '11h', '11h45', '12h30', '14h', '14h45', '15h30'];
  const NOMES = ['Rafa', 'Duda', 'Léo', 'Caio', 'Nando', 'Biel', 'Tito', 'Vini', 'Juca', 'Beto', 'Igor', 'Zeca', 'Davi', 'Guto', 'Lipe', 'Neto', 'Théo', 'Kauã', 'Hugo', 'Ciro'];
  const sorte = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  // ordem em que cada horário é reservado; os azuis são clientes fixos e já começam marcados
  const cel = DIAS.flatMap((_, d) => HORAS.map((_, i) => { const k = d * HORAS.length + i, fixo = sorte(k + 90) < 0.16; return { d, i, fixo, fica: sorte(k + 300) < 0.34, quando: fixo ? -1 : 0.04 + sorte(k) * 0.72, nome: NOMES[Math.floor(sorte(k + 40) * NOMES.length)] }; }));
  return {
    pintar(c, w, h, p) {
      const est = w < h, u = est ? w / 390 : Math.min(w / 1440, h / 800), dias = est ? 3 : 6, horas = est ? 6 : 8;
      const x0 = (est ? 54 : 96) * u, topo = (est ? 104 : 112) * u, lw = (w - x0 - (est ? 14 : 24) * u) / dias, lh = ((est ? 0.49 : 0.745) * h - topo) / horas, v = (est ? 3 : 4) * u, letra = (est ? 14 : 19) * u;
      c.fillStyle = COR.fundo; c.fillRect(0, 0, w, h); c.textBaseline = 'middle';
      for (let d = 0; d < dias; d++) { c.fillStyle = COR.texto; c.font = `600 ${letra * 1.1}px ${FONTE}`; c.fillText(DIAS[d], x0 + d * lw + v + 2 * u, topo - 22 * u); }
      for (let i = 0; i < horas; i++) { c.fillStyle = COR.apagado; c.font = `400 ${letra * 0.86}px ${FONTE}`; c.fillText(HORAS[i], (est ? 14 : 24) * u, topo + (i + 0.5) * lh); }
      for (const s of cel) {
        if (s.d >= dias || s.i >= horas) continue;
        const x = x0 + s.d * lw + v, y = topo + s.i * lh + v, a = lw - 2 * v, b = lh - 2 * v;
        c.lineWidth = Math.max(1, 1.2 * u); c.strokeStyle = COR.linha; c.strokeRect(x, y, a, b);
        const segura = s.fica ? 0 : trecho(p, s.quando, s.quando + 0.09), pago = s.fixo ? 1 : s.fica ? 0 : suave(trecho(p, s.quando + 0.09, s.quando + 0.14));
        if (segura > 0 && pago < 1 && !s.fixo) { // horário seguro enquanto o Pix não cai: a borda conta o tempo
          c.strokeStyle = COR.vermelho; c.lineWidth = 2.5 * u; c.setLineDash([2 * (a + b)]); c.lineDashOffset = 2 * (a + b) * segura; c.strokeRect(x, y, a, b); c.setLineDash([]);
          c.fillStyle = COR.apagado; c.font = `400 ${letra * 0.86}px ${FONTE}`; if (pago < 0.3) c.fillText('esperando o Pix', x + 12 * u, y + b / 2, a - 20 * u);
        }
        if (pago > 0) {
          c.fillStyle = s.fixo ? COR.azul : COR.vermelho; c.fillRect(x, y, a * pago, b);
          c.save(); c.beginPath(); c.rect(x, y, a * pago, b); c.clip(); c.fillStyle = '#fff'; c.font = `600 ${letra}px ${FONTE}`; c.fillText(s.nome, x + 12 * u, y + b / 2);
          c.font = `400 ${letra * 0.8}px ${FONTE}`; const r = s.fixo ? 'toda semana' : 'pago', tw = c.measureText(r).width; if (a > tw + letra * 5) c.fillText(r, x + a - tw - 12 * u, y + b / 2); c.restore();
        }
      }
    },
  };
}

/* ---------- Nippon: a logo vai sujando e uma linha reta de luz limpa ---------- */
const SUJA = 4.2, LIMPA = 2.2, DESCANSO = 5.5;
/** Andamento da sujeira em segundos. 0 é logo limpa: a página mostra a foto e não redesenha nada. */
export const andamentoSujeira = (s: number) => { const r = (s - 0.5) % (SUJA + LIMPA + DESCANSO); return r > 0 && r < SUJA + LIMPA ? r : 0; };
/** Desenha a sujeira sobre a foto, que ocupa o retângulo x, y, w, h. `poeira` e `respingos` são o recorte da logo dentro da foto de 1600x900. */
export function sujar(c: CanvasRenderingContext2D, rasc: HTMLCanvasElement, poeira: HTMLImageElement, respingos: HTMLImageElement, r: number, x: number, y: number, w: number, h: number) {
  const k = w / 1600, a = 720 * k, b = 488 * k, INCLINA = 0.176; // a inclinação das letras
  // onde a linha está, na altura do meio da logo, em pixels da foto; ela atravessa a capa inteira
  const linha = (suave(trecho(r, SUJA, SUJA + LIMPA)) * 1.1 - 0.05) * w, noTopo = linha - 440 * k + (b / 2) * INCLINA;
  rasc.width = Math.ceil(a); rasc.height = Math.ceil(b);
  const t = rasc.getContext('2d')!;
  t.globalAlpha = suave(trecho(r, 0, 2.6)); t.drawImage(poeira, 0, 0, a, b);
  t.globalAlpha = suave(trecho(r, 0.9, 2.7)); t.drawImage(respingos, 0, 0, a, b);
  if (r > SUJA) {
    t.globalAlpha = 1; t.globalCompositeOperation = 'destination-out';
    t.beginPath(); t.moveTo(-w, 0); t.lineTo(noTopo, 0); t.lineTo(noTopo - b * INCLINA, b); t.lineTo(-w, b); t.fill();
  }
  c.drawImage(rasc, x + 440 * k, y + 120 * k);
  if (r > SUJA) {
    // a linha: reta, com um rastro curto de luz do lado já limpo; as pontas somem nas bordas da foto
    const larga = 80 * k;
    rasc.width = Math.ceil(larga); rasc.height = Math.ceil(h);
    let g = t.createLinearGradient(0, 0, larga, 0); g.addColorStop(0, 'rgba(255,250,240,0)'); g.addColorStop(0.93, 'rgba(255,250,240,0.16)'); g.addColorStop(0.95, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0.9)');
    t.fillStyle = g; t.fillRect(0, 0, larga, h); t.globalCompositeOperation = 'destination-in';
    g = t.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'transparent'); g.addColorStop(0.14, '#000'); g.addColorStop(0.72, '#000'); g.addColorStop(1, 'transparent');
    t.fillStyle = g; t.fillRect(0, 0, larga, h);
    c.save(); c.translate(x + linha, y + 364 * k); c.transform(1, 0, -INCLINA, 1, 0, 0); c.drawImage(rasc, -larga, -364 * k); c.restore();
  }
}

export const capas: Record<string, () => Capa> = { nidaris, agenda };
/** Capas que não terminam: recebem os segundos desde que apareceram, em vez de 0 a 1. */
const continuas = new Set(['nidaris']);
export const continua = (p: { capa?: string; sujeira?: boolean }) => !!p.sujeira || continuas.has(p.capa ?? '');
