// Vidro canelado: uma imagem vista por ripas verticais que refratam, abrem e trocam.
import { capas, type Capa } from './capas';
import type { Projeto } from '../../content/vitrine/projetos';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 uRes; uniform sampler2D uA, uB; uniform vec2 uTamA, uTamB, uMouse;
uniform float uTroca, uAbre, uEntra, uN, uVel, uFim, uForca, uTempo; uniform vec4 uFaixa; uniform vec3 uCor; uniform vec2 uFoco; uniform vec2 uAlto; uniform vec2 uSombra; uniform vec2 uClara;
vec3 pega(sampler2D t, vec2 tam, vec2 q, float regiao, vec2 foco){
  float a = tam.x / tam.y; vec2 s = regiao > a ? vec2(1., a / regiao) : vec2(regiao / a, 1.);
  return texture2D(t, clamp(q * s + (1. - s) * foco, 0.001, .999)).rgb;
}
void main(){
  vec2 p = gl_FragCoord.xy / uRes;
  float i = floor(p.x * uN), f = fract(p.x * uN), c = (i + .5) / uN;
  float fechado = 1. - uAbre;
  float perto = exp(-pow((c - uMouse.x) * 5.5, 2.)) * uForca;
  // entrada: cada ripa cresce a partir do meio
  float e = clamp(uEntra * 1.9 - abs(c - .5) * 1.8, 0., 1.); e = 1. - pow(1. - e, 4.);
  float cy = mix(uFaixa.x, .5, uAbre), h = mix(uFaixa.y, .5, uAbre);
  float onda = sin(c * 9. + uTempo * .7) * .012 + sin(c * 21. - uTempo * .45) * .006;
  float alt = (h + (perto * .055 + onda + uVel * sin(c * 14.) * .05) * fechado) * e;
  float dy = abs(p.y - cy);
  float vao = mix(uFaixa.z, 0., smoothstep(.1, .95, uAbre));
  float px = uN / uRes.x;
  float dentro = smoothstep(alt + 1. / uRes.y, alt - 1. / uRes.y, dy);
  float corte = vao > .001 ? smoothstep(.5 - vao * .5 + px * .5, .5 - vao * .5 - px * .5, abs(f - .5)) : 1.;
  // troca de projeto, ripa por ripa
  float k = clamp(uTroca * 1.7 - c * .7, 0., 1.); k = k * k * (3. - 2. * k);
  float mexe = sin(k * 3.14159);
  float lente = mix(1., uFaixa.w, fechado * (1. - perto * .9)); lente = max(lente, 1. + mexe * 3.);
  float x = c + (f - .5) / uN * lente;
  float regiao = uRes.x / (2. * h * uRes.y);
  float y = (p.y - (cy - h)) / (2. * h);
  y += (perto * .02 + uVel * (fract(i * .37) - .5) * .12) * fechado;
  vec3 a = pega(uA, uTamA, vec2(x, y + k * .18), regiao, vec2(uFoco.x, uAlto.x));
  vec3 b = pega(uB, uTamB, vec2(x, y - (1. - k) * .18), regiao, vec2(uFoco.y, uAlto.y));
  float passou = smoothstep(k + .002, k - .002, p.y * .998 + .001);
  float qual = k <= 0. ? 0. : k >= 1. ? 1. : passou;
  vec3 cor = mix(a, b, qual);
  // volume da ripa
  float curva = abs(f - .5) * 2., rel = clamp((lente - 1.) / 2.5, 0., 1.);
  cor *= 1. - rel * .42 * curva * curva;
  cor += rel * .07 * smoothstep(.35, 0., abs(f - .28));
  // sombra embaixo e em cima para o texto; com sombraCurta ela fica só atrás do texto
  float baixo = mix(.1, 1., smoothstep(0., mix(.36, .72, mix(uSombra.x, uSombra.y, qual)), p.y));
  // numa capa clara o texto é escuro, então ela não escurece
  cor *= mix(1., baixo * mix(.62, 1., smoothstep(1., .84, p.y)), uAbre * (1. - mix(uClara.x, uClara.y, qual)));
  // fim: as ripas viram a cor do rodapé
  float z = clamp(uFim * 1.8 - (1. - c) * .8, 0., 1.); z = z * z * (3. - 2. * z);
  cor = mix(cor, uCor, step(p.y, z) * step(.0001, z));
  float alfa = dentro * corte;
  gl_FragColor = vec4(cor * alfa, alfa);
}`;

/** q: há quantos segundos a capa de cada projeto apareceu. */
export interface Estado { troca: number; abre: number; entra: number; vel: number; fim: number; forca: number; mx: number; q: number[] }

/** `espaco` devolve o topo e a base livres para a faixa, em pixels. */
export async function criarVidro(tela: HTMLCanvasElement, fontes: Projeto[], cor: [number, number, number], espaco: () => [number, number]) {
  const gl = tela.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, fonte); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const L = Object.fromEntries(['uRes', 'uA', 'uB', 'uTamA', 'uTamB', 'uMouse', 'uTroca', 'uAbre', 'uEntra', 'uN', 'uVel', 'uFim', 'uForca', 'uTempo', 'uFaixa', 'uCor', 'uFoco', 'uAlto', 'uSombra', 'uClara'].map((n) => [n, u(n)]));

  interface Tex { t: WebGLTexture; w: number; h: number }
  const textura = (): WebGLTexture => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    return t;
  };
  const enviar = (t: WebGLTexture, o: TexImageSource) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, o); };

  // Cada cena redesenha o próprio canvas quando o tempo dela anda, e o canvas vira textura.
  class Cena {
    capa: Capa; tela = document.createElement('canvas'); tex: Tex = { t: textura(), w: 1, h: 1 }; ultimo = -1; textos = -1;
    constructor(p: Projeto) { this.capa = capas[p.capa](); }
    async abrir() { await this.capa.pronta; return this; }
    medir(w: number, h: number) { if (this.tela.width !== w || this.tela.height !== h) { this.tela.width = w; this.tela.height = h; this.ultimo = -1; } }
    /** A imagem da capa aos `q` segundos. */
    ver(q: number, textos: number): Tex {
      if (Math.abs(q - this.ultimo) > (tela.clientWidth > 760 ? 0.015 : 0.03) || Math.abs(textos - this.textos) > 0.01) {
        this.textos = textos; this.ultimo = q;
        this.capa.pintar(this.tela.getContext('2d', { alpha: false })!, this.tela.width, this.tela.height, q, textos);
        enviar(this.tex.t, this.tela); this.tex.w = this.tela.width; this.tex.h = this.tela.height;
      }
      return this.tex;
    }
  }
  const cenas = await Promise.all(fontes.map((f) => new Cena(f).abrir()));
  gl.uniform1i(L.uA, 0); gl.uniform1i(L.uB, 1); gl.uniform3f(L.uCor, ...cor);

  let medida = '';
  const medir = () => {
    const d = Math.min(devicePixelRatio, 1.75), w = tela.clientWidth, h = tela.clientHeight, largo = w > 760;
    // No celular a barra de endereço dispara `resize` a cada subida e descida, sem mudar o tamanho da cena.
    if (medida === `${w} ${h} ${d}`) return;
    medida = `${w} ${h} ${d}`;
    tela.width = Math.round(w * d); tela.height = Math.round(h * d);
    // limite de tamanho das cenas: acima disso só pesa, ainda mais no celular
    const r = Math.min(1, (largo ? 1600 : 1250) / Math.max(tela.width, tela.height));
    for (const c of cenas) c.medir(Math.round(tela.width * r), Math.round(tela.height * r));
    gl.viewport(0, 0, tela.width, tela.height);
    gl.uniform2f(L.uRes, tela.width, tela.height);
    gl.uniform1f(L.uN, largo ? 30 : 13);
    const [a, b] = espaco();
    // desconta a folga que a onda e o mouse somam à altura das ripas
    gl.uniform4f(L.uFaixa, 1 - (a + b) / 2 / h, Math.max(0.1, (b - a) / 2 / h - 0.035), 0.2, largo ? 3.1 : 2.6);
  };
  medir();
  return {
    medir,
    tocar(i: number) { cenas[i].capa.tocar?.(); },
    desenhar(e: Estado, de: number, para: number, tempo: number) {
      const letras = Math.min(1, Math.max(0, (e.abre - 0.45) / 0.4));
      const a = cenas[de].ver(e.q[de], letras), b = de === para ? a : cenas[para].ver(e.q[para], letras);
      gl.uniform2f(L.uSombra, fontes[de].sombraCurta ? 0 : 1, fontes[para].sombraCurta ? 0 : 1);
      gl.uniform2f(L.uClara, fontes[de].clara ? 1 : 0, fontes[para].clara ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t);
      gl.uniform2f(L.uFoco, fontes[de].foco, fontes[para].foco);
      const alto = tela.width < tela.height ? 0.66 : 0.55; // altura do assunto dentro da faixa
      gl.uniform2f(L.uAlto, fontes[de].alto ?? alto, fontes[para].alto ?? alto);
      gl.uniform2f(L.uTamA, a.w, a.h); gl.uniform2f(L.uTamB, b.w, b.h);
      gl.uniform1f(L.uTroca, e.troca); gl.uniform1f(L.uAbre, e.abre); gl.uniform1f(L.uEntra, e.entra); gl.uniform1f(L.uVel, e.vel); gl.uniform1f(L.uFim, e.fim); gl.uniform1f(L.uForca, e.forca); gl.uniform1f(L.uTempo, tempo);
      gl.uniform2f(L.uMouse, e.mx, 0);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
