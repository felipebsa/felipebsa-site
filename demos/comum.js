/*
 * Base das demonstrações. O gerar.mjs junta este arquivo com o de cada sistema (nippon.js, barbearia.js...)
 * e coloca o resultado como o primeiro script da página do sistema.
 *
 * A tela é a do sistema real. O que muda é quem responde: em vez de um servidor, o fetch é atendido aqui,
 * com dados inventados que ficam só no navegador de quem está testando.
 *
 * NOME e VERSAO são preenchidos pelo gerar.mjs.
 */

// Aberta fora da moldura, a demonstração ficaria sem o aviso e sem a barra: manda para a página certa.
if (window.top === window) location.replace("/demo/" + NOME);

// Cada sistema guarda coisas no navegador (tema, login) e dois deles usam o mesmo nome que este site ("tema").
// Aqui dentro da moldura, toda chave ganha o nome da demonstração na frente, e ninguém mexe no que é do outro.
const PREFIXO = "demo-" + NOME + ":";
for (const metodo of ["getItem", "setItem", "removeItem"]) {
  const original = Storage.prototype[metodo];
  Storage.prototype[metodo] = function (chave, ...resto) {
    return original.call(this, PREFIXO + chave, ...resto);
  };
}

const DADOS = "dados";
const DIA_MS = 864e5;

let db;

const falha = (status, detail) => {
  throw { status, detail };
};

/** Data local em YYYY-MM-DD. O toISOString daria o dia de Londres. */
const diaDe = (data) => new Date(data - new Date(data).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const hoje = () => diaDe(new Date());
const somaDias = (dia, n) => new Date(Date.parse(dia + "T12:00:00Z") + n * DIA_MS).toISOString().slice(0, 10);

/** Sorteio sempre igual, para a demonstração começar do mesmo jeito para todo mundo. */
function sorteio(semente) {
  let n = semente;
  const entre0e1 = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const inteiro = (min, max) => min + Math.floor(entre0e1() * (max - min + 1));
  return { entre0e1, inteiro, real: (min, max) => min + entre0e1() * (max - min), um: (lista) => lista[inteiro(0, lista.length - 1)] };
}

/** Aviso curto embaixo da tela, para o que a demonstração não faz de verdade. */
function avisar(texto) {
  document.getElementById("demo-aviso")?.remove();
  const caixa = document.createElement("div");
  caixa.id = "demo-aviso";
  caixa.setAttribute("role", "status");
  caixa.textContent = texto;
  caixa.style.cssText =
    "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;width:max-content;max-width:calc(100vw - 32px);" +
    "padding:12px 18px;border-radius:10px;background:#e3a54e;color:#14180c;font:600 15px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px #0006";
  // Um <dialog> aberto cobre todo o resto da página, então o aviso entra dentro dele
  (document.querySelector("dialog[open]") || document.body).append(caixa);
  setTimeout(() => caixa.remove(), 4500);
}

// Nenhuma mensagem sai daqui: os telefones são inventados. Os outros links de fora abrem em outra aba.
const WHATSAPP = /^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)|^(whatsapp|tel|mailto|sms):/;
const AVISO_WHATSAPP = "No sistema real, isto abre a conversa com a mensagem pronta. Na demonstração, nada é enviado.";
addEventListener(
  "click",
  (evento) => {
    const link = evento.target.closest?.("a[href]");
    if (!link) return;
    if (WHATSAPP.test(link.getAttribute("href"))) {
      evento.preventDefault();
      avisar(AVISO_WHATSAPP);
    } else if (link.origin !== location.origin && /^https?:$/.test(link.protocol)) {
      link.target = "_blank";
      link.rel = "noopener";
    }
  },
  true,
);
const abrirJanela = window.open.bind(window);
window.open = (url, ...resto) => {
  if (!WHATSAPP.test(String(url))) return abrirJanela(url, ...resto);
  avisar(AVISO_WHATSAPP);
  return null;
};

// Troca de tela pelo menu: a nova aparece com um deslize curto. Só existe na demonstração.
// O observador roda antes de a tela ser pintada, então a nova não pisca. A Nippon e a barbearia já têm a animação delas.
const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)");
let telaAtual;
new MutationObserver(() => {
  const principal = document.querySelector("main:not([hidden])");
  if (!principal) return;
  const tela = [location.pathname, location.hash, principal.id, !!document.querySelector("nav")].join("|");
  if (tela === telaAtual) return;
  const primeira = telaAtual === undefined;
  telaAtual = tela;
  // data-movimento é a opção "sem animações" do próprio Nidaris
  if (primeira || NOME === "nippon" || NOME === "barbearia" || poucoMovimento.matches || document.documentElement.dataset.movimento === "desligado") return;
  principal.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
}).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"] });

/**
 * Liga a demonstração.
 * - sessao: o que já fica gravado para a pessoa entrar sem senha
 * - caminho(url): devolve o caminho da API, ou null se o pedido não for para ela
 * - criar(): monta os dados do começo em `db`
 * - responder({ caminho, metodo, corpo, busca }): devolve o que a API devolveria, ou chama falha()
 */
function ligar({ sessao = {}, caminho, criar, responder }) {
  for (const [chave, valor] of Object.entries(sessao)) localStorage.setItem(chave, valor);

  const gravar = () => {
    try {
      localStorage.setItem(DADOS, JSON.stringify(db));
      return true;
    } catch {
      return false; // navegador sem espaço ou com o armazenamento bloqueado
    }
  };
  const ler = () => {
    try {
      return JSON.parse(localStorage.getItem(DADOS));
    } catch {
      return null;
    }
  };

  db = ler();
  // As datas são contadas a partir de hoje: no dia seguinte a demonstração começa de novo, senão tudo ficaria atrasado
  const criadoEm = hoje() + " " + VERSAO;
  if (db?.criadoEm !== criadoEm) {
    criar();
    db.criadoEm = criadoEm;
    gravar();
  }

  const fetchReal = window.fetch.bind(window);
  window.fetch = async (alvo, opcoes = {}) => {
    const url = new URL(typeof alvo === "string" ? alvo : (alvo.url ?? alvo), location.href);
    const rota = caminho(url);
    if (rota === null) return fetchReal(alvo, opcoes);

    db = ler() ?? db; // outra aba pode ter mudado alguma coisa
    const antes = JSON.stringify(db);
    let status = 200;
    let dados;
    try {
      const texto = typeof opcoes.body === "string" ? opcoes.body : null;
      dados = await responder({
        caminho: rota,
        partes: rota.split("/").slice(1).map(decodeURIComponent),
        metodo: (opcoes.method || "GET").toUpperCase(),
        corpo: texto ? JSON.parse(texto) : (opcoes.body ?? {}),
        busca: url.searchParams,
      });
      if (!gravar() && JSON.stringify(db).length > 3e6) falha(413, "A demonstração não tem espaço para esse arquivo. Tente um menor.");
    } catch (erro) {
      if (!erro.status) console.error(erro);
      db = JSON.parse(antes); // deu erro no meio: nada do que foi mudado vale, como em um banco de dados
      gravar();
      status = erro.status || 500;
      dados = { detail: erro.detail || "Isto não funciona na demonstração." };
    }
    if (dados instanceof Response) return dados;
    if (dados === undefined) return new Response(null, { status: 204 });
    return new Response(JSON.stringify(dados), { status, headers: { "Content-Type": "application/json" } });
  };
}
