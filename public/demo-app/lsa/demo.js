(() => {
const NOME = "lsa";
const VERSAO = "566c86fd";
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
    "padding:12px 18px;border-radius:10px;background:#e8c16e;color:#14180c;font:600 15px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px #0006";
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

/* LSA: responde como a API do repositório woodshop-lsa. Clientes, pedidos, preços e prazos são inventados. */

const BASE = "/demo-app/" + NOME;
const SENHA = "marcenaria123"; // a mesma dos dois botões da tela de entrar

// O sistema usa o endereço para saber em que tela está. A moldura abre o index.html, com ?ir= quando é um link direto.
{
  const ir = new URLSearchParams(location.search).get("ir");
  history.replaceState(null, "", BASE + (ir?.startsWith("/") ? ir : "/"));
}

// "Baixar planilha" é um link comum, que não passa pelo fetch
addEventListener("click", (evento) => {
  if (!evento.target.closest?.('a[href="/api/export"]')) return;
  evento.preventDefault();
  avisar("A planilha do Excel só funciona no sistema real, não na demonstração.");
}, true);

/** O gerar.mjs troca o endereço das fotos por esta função: aqui elas ficam no navegador. */
window.arquivoDaDemo = (id) => db.file.find((f) => f.id === id)?.data ?? "";

/* ---------- contas e datas ---------- */
const agora = () => new Date().toISOString();
const daqui = (dias) => new Date(Date.now() + dias * DIA_MS).toISOString();
const cent = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const reais = (n) => Number(n).toFixed(2).replace(".", ",");
const dataBR = (dia) => dia.split("-").reverse().join("/");
const soma = (lista, campo) => cent(lista.reduce((total, x) => total + campo(x), 0));
/** 0 é segunda, como no sistema. */
const diaDaSemana = (dia) => (new Date(dia + "T12:00:00Z").getUTCDay() + 6) % 7;
const trabalha = (dia) => db.preferences.work_days.includes(diaDaSemana(dia));
function andarDias(dia, passos, sentido) {
  while (passos-- > 0) do dia = somaDias(dia, sentido); while (!trabalha(dia));
  return dia;
}
/** O dia de trabalho de número n a partir de hoje; 0 é hoje, ou o próximo dia em que se trabalha. */
const diaUtil = (n) => {
  let dia = hoje();
  while (!trabalha(dia)) dia = somaDias(dia, 1);
  return andarDias(dia, n, 1);
};
function diasUteisAte(fim) {
  let n = 0;
  for (let dia = hoje(); dia < fim; dia = somaDias(dia, 1)) n += trabalha(dia);
  return n;
}

/* ---------- registros ---------- */
const novoId = () => ++db.ultimoId;
const achar = (tabela, id) => db[tabela].find((x) => x.id === Number(id));
const emUso = (tabela) => db[tabela].filter((x) => !x.shelf);
const quem = () => achar("user", db.sessao);
const gestao = () => quem()?.role === "manager";
const nomeDe = (id) => achar("user", id)?.name ?? null;
const etapa = (id) => achar("stage", id);
const etapasAtivas = () => db.stage.filter((s) => s.active).sort((a, b) => a.position - b.position || a.id - b.id);
const comecou = (o) => o.stages.some((s) => s.started_at);
const avisos = (o) => db.issue.filter((i) => i.order_id === o.id && !i.resolved_at).sort((a, b) => b.id - a.id);
const parado = (o) => avisos(o).some((i) => i.blocks);
const proxima = (o) => o.stages.find((s) => !s.finished_at);
const pagamentos = (o) => db.payment.filter((p) => p.order_id === o.id && !p.shelf);
const pago = (o) => soma(pagamentos(o), (p) => p.amount);
const anotar = (o, text, money = false, user_id = db.sessao, created_at = agora()) => o.events.push({ id: novoId(), user_id, text: text.slice(0, 300), money, created_at });

/* ---------- a fila da oficina: a mesma conta de backend/app/core/planner.py ---------- */
const precisa = (o) => o.materials.filter((m) => m.quantity > m.used).map((m) => [m.material_id, cent(m.quantity - m.used)]);
const comparar = (a, b) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
};
const vez = (o) => [Number(!comecou(o)), Number(!o.pinned), o.due_date || "9999", o.id];

/** Pedido com o material completo passa na frente; o que espera só começa quando chegar tudo. */
function montarFila(extra) {
  const dia = hoje();
  let pedidos = emUso("order").filter((o) => o.status === "active");
  if (extra) pedidos = [...pedidos.filter((o) => o.id !== extra.id), extra];
  pedidos.sort((a, b) => comparar(vez(a), vez(b)));
  const sobra = Object.fromEntries(db.material.map((m) => [m.id, Math.max(m.stock, 0)]));

  // 1. Quem consegue o material inteiro leva; quem não consegue não segura nada.
  const completos = [];
  const esperando = [];
  for (const o of pedidos) {
    const falta = precisa(o);
    if (falta.every(([id, q]) => sobra[id] >= q)) {
      falta.forEach(([id, q]) => (sobra[id] = cent(sobra[id] - q)));
      completos.push(o);
    } else esperando.push(o);
  }

  // 2. Para quem espera, o que falta, quando chega e o que ainda precisa ser comprado.
  const chegando = {};
  for (const p of db.purchase.filter((c) => !c.arrived_at).sort((a, b) => comparar([a.expected_on || "9999"], [b.expected_on || "9999"]))) (chegando[p.material_id] ??= []).push({ resta: p.quantity, dia: p.expected_on });
  const itens = new Map();
  for (const o of esperando) {
    const falta = [];
    for (const [id, q] of precisa(o)) {
      const curto = Math.max(0, cent(q - sobra[id]));
      sobra[id] = Math.max(0, cent(sobra[id] - q));
      if (!curto) continue;
      let resto = curto;
      let chega = null;
      for (const lote of chegando[id] ?? []) {
        const leva = Math.min(resto, lote.resta);
        lote.resta = cent(lote.resta - leva);
        resto = cent(resto - leva);
        if (leva) chega = lote.dia;
        if (!resto) break;
      }
      falta.push({ material: achar("material", id), quantity: curto, arrives_on: resto ? null : chega, to_buy: resto });
    }
    itens.set(o.id, { order: o, state: "waiting", missing: falta });
  }

  // 3. Situação de cada um, e a previsão: cada etapa atende um pedido por vez, na ordem da fila.
  const porDia = (id) => etapa(id)?.hours_per_day || 8;
  for (const o of completos) itens.set(o.id, { order: o, state: "ready", missing: [] });
  for (const i of itens.values()) {
    const o = i.order;
    i.waitsCustomer = o.customer_material && !o.customer_material_arrived && !comecou(o);
    if (o.stages.every((s) => s.finished_at)) i.state = "done";
    else if (parado(o)) i.state = "paused";
    else if (o.stages.some((s) => s.started_at && !s.finished_at)) i.state = "doing";
    else if (comecou(o)) i.state = "ready"; // já começou: segue para a próxima etapa mesmo se faltar um item
    else if (i.waitsCustomer) i.state = "waiting";
    const dias = o.stages.filter((s) => !s.finished_at).reduce((t, s) => t + s.hours / porDia(s.stage_id), 0);
    i.start_by = o.due_date ? andarDias(o.due_date, Math.ceil(dias), -1) : null;
    i.risk = "";
    i.forecast = null;
  }
  /** Quando o pedido pode começar. null: não dá para saber. */
  const comeca = (i) => {
    if (i.state === "paused" || (i.waitsCustomer && !comecou(i.order))) return null;
    if (i.state !== "waiting") return dia;
    const datas = i.missing.map((m) => m.arrives_on);
    return datas.includes(null) ? null : [...datas, dia].sort().at(-1);
  };
  const lugar = { done: 0, doing: 1, ready: 2, waiting: 3, paused: 3 };
  const chave = (i) => [lugar[i.state], lugar[i.state] === 3 ? comeca(i) || "9999" : dia, ...vez(i.order)];
  const fila = [...itens.values()].sort((a, b) => comparar(chave(a), chave(b)));
  const ocupada = {}; // em dias de trabalho a partir de hoje
  for (const i of fila) {
    const inicio = comeca(i);
    if (!inicio) continue;
    let relogio = diasUteisAte(inicio);
    for (const s of i.order.stages) {
      if (s.finished_at) continue;
      const horas = s.hours * (s.started_at ? 0.5 : 1); // em andamento: conta que está na metade
      relogio = Math.max(relogio, ocupada[s.stage_id] ?? 0) + horas / porDia(s.stage_id);
      ocupada[s.stage_id] = relogio;
    }
    i.forecast = diaUtil(Math.max(0, Math.ceil(Number(relogio.toFixed(4))) - 1));
  }
  for (const i of fila) {
    const entrega = i.order.due_date;
    if (!entrega) continue;
    if (entrega < dia) i.risk = "late";
    else if (i.state !== "done" && (i.forecast ? i.forecast > entrega : i.start_by < dia)) i.risk = "risk";
    else if (entrega <= somaDias(dia, 2)) i.risk = "soon";
  }

  // 4. A lista de compras: primeiro o que segura pedido, depois o que está abaixo do mínimo.
  const compras = new Map();
  const linha = (m) => compras.get(m.id) ?? compras.set(m.id, { material: m, for_orders: 0, for_minimum: 0, buy_by: null, orders: [] }).get(m.id);
  for (const o of esperando) {
    const i = itens.get(o.id);
    for (const m of i.missing.filter((x) => x.to_buy)) {
      const l = linha(m.material);
      l.for_orders = cent(l.for_orders + m.to_buy);
      l.orders.push(o);
      if (i.start_by && (!l.buy_by || i.start_by < l.buy_by)) l.buy_by = i.start_by > dia ? i.start_by : dia;
    }
  }
  for (const m of emUso("material")) {
    const baixo = cent(m.min_stock - sobra[m.id] - (chegando[m.id] ?? []).reduce((t, l) => t + l.resta, 0));
    if (m.min_stock && baixo > 0) linha(m).for_minimum = baixo;
  }
  const comprar = [...compras.values()].sort((a, b) => comparar([Number(!a.for_orders), a.buy_by || "9999", a.material.name], [Number(!b.for_orders), b.buy_by || "9999", b.material.name]));
  return { fila, comprar, de: (id) => itens.get(id) };
}

/* ---------- como os registros saem da API; valores só para a gestão ---------- */
const verEtapa = (s) => ({ id: s.id, stage_id: s.stage_id, name: etapa(s.stage_id).name, is_delivery: etapa(s.stage_id).is_delivery, hours: s.hours, started_at: s.started_at, finished_at: s.finished_at, user: nomeDe(s.user_id), user_id: s.user_id });
const verRecado = (m) => ({ id: m.id, text: m.text, user: nomeDe(m.user_id), created_at: m.created_at, seen: m.seen });
const recados = (campo, id) => db.memo.filter((m) => m[campo] === id && !m.removed_at).map((m) => ({ ...verRecado(m), about: campo === "order_id" ? "order" : "customer" }));
const material = (linha) => achar("material", linha.material_id);

function cartao(o, i) {
  const cliente = achar("customer", o.customer_id);
  const atual = proxima(o);
  return {
    id: o.id, title: o.title, status: o.status, due_date: o.due_date, pinned: o.pinned,
    customer: { id: cliente.id, name: cliente.name, kind: cliente.kind },
    stages: o.stages.map(verEtapa), current: atual ? verEtapa(atual) : null, started: comecou(o),
    customer_material: o.customer_material, customer_material_arrived: o.customer_material_arrived,
    colors: o.materials.map(material).filter((m) => m.category === "sheet").map((m) => m.color).slice(0, 3),
    issues: avisos(o).map(({ id, text, blocks }) => ({ id, text, blocks })),
    memos: [...recados("order_id", o.id), ...recados("customer_id", o.customer_id)],
    created_at: o.created_at, delivered_at: o.delivered_at, shelf: o.shelf,
    state: i?.state ?? null, risk: i?.risk ?? "", forecast: i?.forecast ?? null, start_by: i?.start_by ?? null,
    missing: (i?.missing ?? []).map((m) => ({ material_id: m.material.id, name: m.material.name, unit: m.material.unit, color: m.material.color, quantity: m.quantity, to_buy: m.to_buy, arrives_on: m.arrives_on })),
    ...(gestao() && { price: o.price, paid: pago(o), custom: o.custom }),
  };
}
function custos(o) {
  const mat = soma(o.materials, (m) => m.quantity * m.unit_price);
  const mao = cent(soma(o.stages, (s) => s.hours) * db.preferences.hour_price);
  const extra = Number(o.pricing.extra ?? 0);
  return { material: mat, labor: mao, extra, profit: cent(o.price - mat - mao - extra) };
}
function ficha(id) {
  const o = pedido(id);
  const cliente = achar("customer", o.customer_id);
  const base = cartao(o, o.status === "active" ? montarFila().de(o.id) : null);
  const chefe = gestao();
  return {
    ...base,
    customer: { ...base.customer, phone: cliente.phone, address: cliente.address },
    source: o.source, external_ref: o.external_ref, address: o.address, notes: o.notes,
    fields: db.workspace.columns.filter((c) => c.workshop).map((c) => ({ key: c.key, name: c.name, type: c.type, value: o.custom[c.key] ?? null })),
    checklist: o.checklist, can_undo: !!o.snapshot,
    materials: o.materials.map((l) => {
      const { name, unit, color, category, place } = material(l);
      return { material_id: l.material_id, name, unit, color, category, place, quantity: l.quantity, used: l.used, ...(chefe && { unit_price: l.unit_price }) };
    }),
    files: db.file.filter((f) => f.order_id === o.id && !f.shelf).map((f) => ({ id: f.id, name: f.name, mime: f.mime, user: nomeDe(f.user_id), created_at: f.created_at })),
    events: o.events.slice(-60).reverse().filter((e) => chefe || !e.money).map((e) => ({ id: e.id, text: e.text, user: nomeDe(e.user_id), created_at: e.created_at })),
    ...(chefe && {
      payments: pagamentos(o).sort((a, b) => comparar([a.paid_on, a.id], [b.paid_on, b.id])).map(({ id, amount, method, paid_on }) => ({ id, amount, method, paid_on })),
      pricing: o.pricing, costs: custos(o), share_token: o.share_token,
    }),
  };
}
const verMaterial = (m) => {
  const { id, name, category, unit, stock, min_stock, color, place, shelf, price, supplier } = m;
  return { id, name, category, unit, stock, min_stock, color, place, shelf, ...(gestao() && { price, supplier }) };
};
const verCompra = (p) => {
  const m = material(p);
  return { id: p.id, material_id: p.material_id, name: m.name, unit: m.unit, color: m.color, quantity: p.quantity, supplier: p.supplier, expected_on: p.expected_on, arrived_at: p.arrived_at, created_at: p.created_at };
};
const verSobra = (s) => ({ id: s.id, material_id: s.material_id, name: material(s).name, color: material(s).color, width: s.width, height: s.height, place: s.place, used_at: s.used_at, created_at: s.created_at });
const listaDeAvisos = () =>
  db.issue
    .filter((i) => !i.resolved_at && !(i.order_id && achar("order", i.order_id).shelf))
    .sort((a, b) => b.blocks - a.blocks || b.id - a.id)
    .map((i) => {
      const o = i.order_id && achar("order", i.order_id);
      const m = i.material_id && achar("material", i.material_id);
      return { id: i.id, text: i.text, blocks: i.blocks, user: nomeDe(i.user_id), created_at: i.created_at, order: o ? { id: o.id, title: o.title, customer: achar("customer", o.customer_id).name } : null, material: m ? { id: m.id, name: m.name } : null };
    });
const verPessoa = ({ id, name, login, role, active }) => ({ id, name, login, role, active });

/* ---------- estoque ---------- */
function mexer(m, quantidade, reason, order_id = null) {
  if (!quantidade) return;
  m.stock = cent(m.stock + quantidade);
  db.move.push({ id: novoId(), material_id: m.id, order_id, user_id: db.sessao, quantity: cent(quantidade), reason, created_at: agora() });
}
/** O pedido começou: o material sai do estoque. O que não houver continua faltando e segue na lista de compras. */
function usarMaterial(o) {
  for (const l of o.materials) {
    const leva = Math.min(cent(l.quantity - l.used), Math.max(material(l).stock, 0));
    if (leva > 0) {
      mexer(material(l), -leva, "use", o.id);
      l.used = cent(l.used + leva);
    }
  }
}
function devolverMaterial(o) {
  for (const l of o.materials) {
    mexer(material(l), l.used, "return", o.id);
    l.used = 0;
  }
}
/** Chegou material: quem já tinha começado com falta recebe primeiro. */
const servirComecados = () => emUso("order").filter((o) => o.status === "active" && comecou(o)).sort((a, b) => comparar(vez(a), vez(b))).forEach(usarMaterial);

/* ---------- pedidos ---------- */
function pedido(id) {
  const o = achar("order", id);
  // a oficina só enxerga o que foi aprovado e está em uso
  if (!o || o.shelf === "trash" || (!gestao() && (o.shelf || !["active", "delivered"].includes(o.status)))) falha(404, "Este pedido não existe mais ou está na lixeira.");
  return o;
}
const editavel = (id) => {
  const o = pedido(id);
  return o.shelf ? falha(409, "Este pedido está guardado. Restaure antes de mudar.") : o;
};
const fotografar = (o) => (o.snapshot = { user_id: db.sessao, status: o.status, approved_at: o.approved_at, delivered_at: o.delivered_at, stages: o.stages.map(({ id, started_at, finished_at, user_id }) => ({ id, started_at, finished_at, user_id })) });

function lista(busca) {
  const ver = busca.get("view") ?? "active";
  const filtro = busca.get("filter") ?? "";
  const palavras = (busca.get("search") ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const cliente = Number(busca.get("customer_id"));
  const deMaterial = Number(busca.get("material_id"));
  const ordem = busca.get("sort") ?? "";
  const limite = Number(busca.get("limit")) || 40;
  const pagina = Number(busca.get("page")) || 1;
  const plano = montarFila();
  const emUsoAgora = emUso("order");
  const counts = {};
  for (const o of emUsoAgora) counts[o.status] = (counts[o.status] ?? 0) + 1;
  counts.archive = db.order.filter((o) => o.shelf === "archive").length;

  const naFila = ver === "active" && !cliente && !deMaterial;
  let achados;
  if (naFila) {
    const serve = (i) => {
      const o = i.order;
      if (filtro === "late") return ["late", "risk"].includes(i.risk);
      if (filtro === "outsourced") return achar("customer", o.customer_id).kind === "company";
      if (filtro === "unpaid") return o.price > pago(o);
      return !filtro || i.state === filtro;
    };
    achados = plano.fila.filter(serve).map((i) => i.order);
  } else {
    achados = (ver === "archive" ? db.order.filter((o) => o.shelf === "archive") : emUsoAgora.filter((o) => ver === "all" || o.status === ver))
      .filter((o) => (!cliente || o.customer_id === cliente) && (!deMaterial || o.materials.some((m) => m.material_id === deMaterial)))
      .sort((a, b) => (ver === "delivered" ? b.delivered_at.localeCompare(a.delivered_at) : b.id - a.id));
  }
  achados = achados.filter((o) => palavras.every((p) => p === `#${o.id}` || `${o.title} ${achar("customer", o.customer_id).name} ${o.external_ref}`.toLowerCase().includes(p)));
  if (ordem) {
    const valor = {
      title: (o) => o.title.toLowerCase(), customer: (o) => achar("customer", o.customer_id).name.toLowerCase(), due_date: (o) => o.due_date, price: (o) => o.price,
      paid: (o) => (o.price ? pago(o) / o.price : null), status: (o) => (naFila ? ["paused", "waiting", "ready", "doing", "done"].indexOf(plano.de(o.id).state) : o.id),
      progress: (o) => (naFila ? o.stages.filter((s) => s.finished_at).length / Math.max(1, o.stages.length) : o.id),
    }[ordem] ?? ((o) => o.custom[ordem] ?? null);
    const sentido = busca.get("desc") === "true" ? -1 : 1;
    const texto = (v) => Number(typeof v === "string");
    // célula vazia fica sempre no fim
    achados.sort((a, b) => {
      const [x, y] = [valor(a), valor(b)];
      if (x === null || y === null) return Number(x === null) - Number(y === null);
      return sentido * comparar([texto(x), x], [texto(y), y]);
    });
  }
  return {
    items: achados.slice((pagina - 1) * limite, pagina * limite).map((o) => cartao(o, plano.de(o.id))),
    total: achados.length, pages: Math.max(1, Math.ceil(achados.length / limite)), counts,
    sums: { price: soma(achados, (o) => o.price), paid: soma(achados, pago) },
  };
}

/** Etapas e materiais. O que já aconteceu com uma etapa e o que já saiu do estoque continuam valendo. */
function preencher(o, corpo) {
  const pedidas = corpo.stages ?? [];
  if (!pedidas.every((l) => etapa(l.stage_id)) || new Set(pedidas.map((l) => l.stage_id)).size !== pedidas.length) falha(422, "Uma das etapas não existe mais. Atualize a página.");
  const saiu = o.stages.find((s) => s.started_at && !pedidas.some((l) => l.stage_id === s.stage_id));
  if (saiu) falha(409, `${etapa(saiu.stage_id).name} já começou neste pedido e não pode sair.`);
  o.stages = [...pedidas]
    .sort((a, b) => etapa(a.stage_id).position - etapa(b.stage_id).position || a.stage_id - b.stage_id)
    .map((l, position) => ({ ...(o.stages.find((s) => s.stage_id === l.stage_id) ?? { id: novoId(), stage_id: l.stage_id, started_at: null, finished_at: null, user_id: null }), position, hours: Number(l.hours ?? 0) }));
  const quanto = new Map();
  for (const l of corpo.materials ?? []) quanto.set(l.material_id, cent((quanto.get(l.material_id) ?? 0) + Number(l.quantity)));
  if (![...quanto.keys()].every((id) => achar("material", id))) falha(422, "Um dos materiais não existe mais. Atualize a página.");
  o.materials = [...quanto].map(([id, quantity]) => ({ ...(o.materials.find((m) => m.material_id === id) ?? { material_id: id, used: 0, unit_price: achar("material", id).price }), quantity }));
}
function estimar(corpo) {
  const rascunho = { id: corpo.id || 2 ** 31 - 1, status: "active", pinned: false, due_date: null, customer_material: false, customer_material_arrived: false, stages: [], materials: [] };
  preencher(rascunho, corpo);
  const conta = { mode: "project", margin: 35, extra: 0, services: [], ...corpo.pricing };
  const extra = Number(conta.extra);
  const servicos = soma(conta.services, (s) => s.quantity * s.price);
  const mat = soma(rascunho.materials, (m) => m.quantity * m.unit_price);
  let preco = cent(servicos + mat + extra);
  let mao = 0;
  let perda = 0;
  if (conta.mode !== "table") {
    perda = cent((mat * db.preferences.waste) / 100);
    mao = cent(soma(rascunho.stages, (s) => s.hours) * db.preferences.hour_price);
    preco = Math.ceil(cent((mat + perda + mao) / (1 - conta.margin / 100) + servicos + extra) / 10) * 10;
  }
  const item = montarFila(rascunho).de(rascunho.id);
  return {
    price: preco, material: mat, waste: perda, labor: mao, services: servicos, extra, profit: cent(preco - mat - perda - mao - extra - (conta.mode === "table" ? 0 : servicos)),
    forecast: item.forecast, missing: item.missing.map((m) => ({ name: m.material.name, unit: m.material.unit, quantity: m.quantity, arrives_on: m.arrives_on })),
  };
}
const pedidoVazio = () => ({
  id: novoId(), customer_id: null, title: "", status: "quote", due_date: null, price: 0, source: "whatsapp", external_ref: "", address: "", notes: "", pinned: false, customer_material: false, customer_material_arrived: false,
  checklist: [], pricing: {}, custom: {}, share_token: null, snapshot: null, created_at: agora(), approved_at: null, delivered_at: null, stages: [], materials: [], events: [], shelf: null,
});
function gravarPedido(o, corpo) {
  if (corpo.new_customer) {
    const novo = { id: novoId(), kind: "person", phone: "", address: "", notes: "", shelf: null, ...corpo.new_customer };
    db.customer.push(novo);
    o.customer_id = novo.id;
  } else o.customer_id = emUso("customer").find((c) => c.id === corpo.customer_id)?.id ?? falha(422, "Escolha o cliente deste pedido.");
  const { title, due_date = null, price = 0, source = "whatsapp", external_ref = "", address = "", notes = "", pinned = false, customer_material = false, checklist = [], pricing = {} } = corpo;
  Object.assign(o, { title: title.trim(), due_date, price: Number(price), source, external_ref, address, notes, pinned, customer_material, checklist, pricing });
}
function editarPedido(o, corpo) {
  const antes = { entrega: o.due_date, preco: o.price, usados: o.materials.filter((m) => m.used).map((m) => [m.material_id, m.used]) };
  gravarPedido(o, corpo);
  preencher(o, corpo);
  // tirou ou diminuiu um material que já tinha saído: a diferença volta para o estoque
  for (const [id, usado] of antes.usados) {
    const l = o.materials.find((m) => m.material_id === id);
    const fica = l ? Math.min(usado, l.quantity) : 0;
    mexer(achar("material", id), usado - fica, "return", o.id);
    if (l) l.used = fica;
  }
  if (o.status === "active" && comecou(o)) servirComecados();
  o.snapshot = null; // as etapas podem ter mudado: não há mais para onde desfazer
  anotar(o, "Editou o pedido");
  if (antes.entrega !== o.due_date && o.due_date) anotar(o, `Mudou a entrega para ${dataBR(o.due_date)}`);
  if (antes.preco !== o.price) anotar(o, `Mudou o valor de R$ ${reais(antes.preco)} para R$ ${reais(o.price)}`, true);
}

/** O valor de uma célula própria, no tipo da coluna. null apaga. */
function valorDaCelula(coluna, valor) {
  if (valor === null || valor === "" || valor === false) return null;
  const serve = { check: valor === true, number: Number.isFinite(Number(valor)), money: Number.isFinite(Number(valor)), date: /^2\d{3}-\d\d-\d\d$/.test(valor), choice: coluna.options?.includes(valor), text: typeof valor === "string" && valor.length <= 300 }[coluna.type];
  if (!serve) falha(422, `“${String(valor).slice(0, 40)}” não serve para a coluna ${coluna.name}.`);
  return coluna.type === "number" || coluna.type === "money" ? cent(valor) : coluna.type === "text" ? valor.trim() || null : valor;
}
/** Edição direto na planilha. Devolve como estava: enviar de volta desfaz. */
function celulas({ changes }) {
  const antes = [];
  for (const mudanca of changes) {
    const o = emUso("order").find((x) => x.id === mudanca.id) ?? falha(409, "Um dos pedidos foi guardado ou apagado. Atualize a página.");
    const velho = { id: o.id };
    for (const campo of ["title", "due_date", "price"]) {
      if (!(campo in mudanca)) continue;
      const valor = mudanca[campo];
      if (valor === null && campo !== "due_date") falha(422, "Este campo não pode ficar vazio.");
      if (valor === o[campo]) continue;
      velho[campo] = o[campo];
      if (campo === "price") anotar(o, `Mudou o valor de R$ ${reais(o.price)} para R$ ${reais(valor)}`, true);
      else anotar(o, campo === "title" ? `Mudou o nome para ${valor}` : valor ? `Mudou a entrega para ${dataBR(valor)}` : "Tirou a data de entrega");
      o[campo] = campo === "price" ? Number(valor) : valor;
    }
    for (const [chave, bruto] of Object.entries(mudanca.custom ?? {})) {
      const coluna = db.workspace.columns.find((c) => c.key === chave) ?? falha(409, "Esta coluna não existe mais. Atualize a página.");
      const valor = valorDaCelula(coluna, bruto);
      if (valor === (o.custom[chave] ?? null)) continue;
      (velho.custom ??= {})[chave] = o.custom[chave] ?? null;
      if (valor === null) delete o.custom[chave];
      else o.custom[chave] = valor;
    }
    if (Object.keys(velho).length > 1) antes.push(velho);
  }
  return antes;
}
function mudarStatus(o, status) {
  const nomes = { quote: "orçamento", active: "em produção", delivered: "entregue", lost: "recusado" };
  if (o.status === status) falha(409, `O pedido já está como ${nomes[status]}.`);
  if (["quote", "lost"].includes(status) && comecou(o)) falha(409, "A oficina já começou este pedido. Se ele foi cancelado, mande para a lixeira.");
  if (status === "delivered" && o.status !== "active") falha(409, "Aprove o orçamento antes de entregar.");
  fotografar(o);
  if (status === "active" && o.status !== "delivered") o.approved_at = agora();
  if (status === "delivered") for (const s of o.stages.filter((x) => !x.finished_at)) Object.assign(s, { finished_at: agora(), user_id: s.user_id ?? db.sessao });
  o.status = status;
  o.delivered_at = status === "delivered" ? agora() : null;
  anotar(o, { quote: "Voltou para orçamento", active: "Aprovou o pedido", delivered: "Marcou como entregue", lost: "O cliente não quis o orçamento" }[status]);
}

/* ---------- oficina ---------- */
const emProducao = (id) => {
  const o = editavel(id);
  return o.status === "active" ? o : falha(409, "Este pedido não está em produção.");
};
/** Material incompleto não começa. A gestão pode decidir diferente, e aí precisa confirmar. */
function podeComecar(o, force) {
  if (parado(o)) falha(409, "Este pedido está parado por um aviso. A gestão precisa resolver antes.");
  if (comecou(o) || (force && gestao())) return;
  const item = montarFila().de(o.id);
  if (item.waitsCustomer) falha(409, "O material do cliente ainda não chegou.");
  if (item.missing.length) falha(409, `Ainda falta material: ${item.missing.map((m) => m.material.name).join(", ")}.`);
}
function passo(acao, id, corpo) {
  if (acao === "undo") {
    const o = editavel(id);
    const ultimo = o.snapshot ?? falha(409, "Não há nada para desfazer neste pedido.");
    if (!gestao() && ultimo.user_id !== db.sessao) falha(409, "O último passo foi de outra pessoa. Peça para a gestão desfazer.");
    const tinha = comecou(o);
    Object.assign(o, { status: ultimo.status, approved_at: ultimo.approved_at, delivered_at: ultimo.delivered_at, snapshot: null });
    o.stages = o.stages.filter((s) => ultimo.stages.some((v) => v.id === s.id)).map((s) => ({ ...s, ...ultimo.stages.find((v) => v.id === s.id) }));
    if (tinha && !comecou(o)) devolverMaterial(o);
    if (!tinha && comecou(o)) usarMaterial(o);
    anotar(o, "Desfez o último passo");
    return gestao() || ["active", "delivered"].includes(o.status) ? ficha(id) : {};
  }
  const o = emProducao(id);
  const atual = proxima(o);
  if (acao === "start") {
    if (!atual) falha(409, "Todas as etapas deste pedido já terminaram.");
    const nome = etapa(atual.stage_id).name.toLowerCase();
    if (atual.started_at) falha(409, `${nomeDe(atual.user_id) ?? "Alguém"} já começou ${nome} neste pedido.`);
    podeComecar(o, corpo.force);
    fotografar(o);
    if (!comecou(o)) usarMaterial(o);
    Object.assign(atual, { started_at: agora(), user_id: db.sessao });
    anotar(o, `Começou ${nome}`);
  } else if (acao === "finish") {
    if (!atual?.started_at) falha(409, "Esta etapa já foi terminada por outra pessoa. Confira a fila.");
    fotografar(o);
    Object.assign(atual, { finished_at: agora(), user_id: db.sessao });
    anotar(o, `Terminou ${etapa(atual.stage_id).name.toLowerCase()}`);
    if (!proxima(o) && etapa(atual.stage_id).is_delivery) Object.assign(o, { status: "delivered", delivered_at: agora() });
  } else {
    // arrastar no quadro: o que vem antes da etapa escolhida fica pronto, ela e as seguintes voltam a esperar
    const tinha = comecou(o);
    let alvo = corpo.stage_id ? o.stages.findIndex((s) => s.stage_id === corpo.stage_id) : o.stages.length;
    let nova = null;
    if (alvo < 0) {
      const e = etapasAtivas().find((s) => s.id === corpo.stage_id) ?? falha(409, "Esta etapa não existe mais. Atualize a página.");
      alvo = o.stages.filter((s) => comparar([etapa(s.stage_id).position, s.stage_id], [e.position, e.id]) < 0).length;
      nova = { id: novoId(), stage_id: e.id, position: alvo, hours: 0, started_at: null, finished_at: null, user_id: null };
    }
    if (alvo > 0 && !tinha) podeComecar(o, corpo.force);
    fotografar(o);
    if (nova) o.stages.splice(alvo, 0, nova);
    o.stages.forEach((s, n) => {
      s.position = n;
      Object.assign(s, n < alvo ? { started_at: s.started_at ?? agora(), finished_at: s.finished_at ?? agora(), user_id: s.user_id ?? db.sessao } : { started_at: null, finished_at: null, user_id: null });
    });
    if (comecou(o) && !tinha) usarMaterial(o);
    if (tinha && !comecou(o)) devolverMaterial(o);
    anotar(o, alvo < o.stages.length ? `Passou para ${etapa(o.stages[alvo].stage_id).name.toLowerCase()}` : "Marcou todas as etapas como prontas");
  }
  return ficha(id);
}

/** Fotos grandes são diminuídas antes de guardar: o navegador só dá uns 5 MB para o site inteiro. */
async function lerArquivo(arquivo) {
  const comoTexto = (blob) => new Promise((pronto) => {
    const leitor = new FileReader();
    leitor.onload = () => pronto(leitor.result);
    leitor.readAsDataURL(blob);
  });
  if (arquivo.type === "application/pdf") return { mime: arquivo.type, data: await comoTexto(arquivo) };
  const foto = await createImageBitmap(arquivo).catch(() => falha(415, "Envie uma foto (JPG, PNG, WebP) ou um PDF."));
  const escala = Math.min(1, 1000 / Math.max(foto.width, foto.height));
  const tela = Object.assign(document.createElement("canvas"), { width: Math.round(foto.width * escala), height: Math.round(foto.height * escala) });
  tela.getContext("2d").drawImage(foto, 0, 0, tela.width, tela.height);
  return { mime: "image/jpeg", data: tela.toDataURL("image/jpeg", 0.75) };
}

async function pedidos([, id, acao], metodo, corpo, busca) {
  if (id === "estimate") return estimar(corpo);
  if (id === "cells") return celulas(corpo);
  if (id === "bulk") {
    const escolhidos = emUso("order").filter((o) => corpo.ids.includes(o.id));
    const antes = escolhidos.map(({ id: n, pinned, due_date }) => ({ id: n, pinned, due_date }));
    for (const o of escolhidos) {
      if (corpo.pinned != null) {
        o.pinned = corpo.pinned;
        anotar(o, corpo.pinned ? "Passou o pedido para a frente" : "Tirou o pedido da frente");
      }
      if (corpo.due_date) {
        o.due_date = corpo.due_date;
        anotar(o, `Mudou a entrega para ${dataBR(o.due_date)}`);
      }
    }
    return antes;
  }
  if (!id) {
    if (metodo === "GET") return lista(busca);
    const novo = pedidoVazio();
    if (corpo.approve) Object.assign(novo, { status: "active", approved_at: agora() });
    gravarPedido(novo, corpo);
    preencher(novo, corpo);
    db.order.push(novo);
    anotar(novo, corpo.approve ? "Criou o pedido, já aprovado" : "Criou o orçamento");
    return ficha(novo.id);
  }
  const ligado = (nome) => busca.get(nome) === "true";
  switch (acao) {
    case undefined:
      if (metodo === "PUT") editarPedido(editavel(id), corpo);
      return ficha(id);
    case "start": case "finish": case "move": case "undo": return passo(acao, id, corpo);
    case "status": mudarStatus(editavel(id), corpo.status); return ficha(id);
    case "duplicate": {
      const o = pedido(id);
      if (achar("customer", o.customer_id).shelf) falha(409, "O cliente deste pedido está guardado. Restaure o cliente antes.");
      const { customer_id, price, source, address, notes, customer_material, pricing, custom } = structuredClone(o);
      const copia = {
        ...pedidoVazio(), customer_id, price, source, address, notes, customer_material, pricing, custom, title: `${o.title.slice(0, 150)} (cópia)`, checklist: o.checklist.map((t) => ({ ...t, done: false })),
        stages: o.stages.map(({ stage_id, position, hours }) => ({ id: novoId(), stage_id, position, hours, started_at: null, finished_at: null, user_id: null })),
        materials: o.materials.filter((m) => !material(m).shelf).map((m) => ({ material_id: m.material_id, quantity: m.quantity, used: 0, unit_price: material(m).price })),
      };
      db.order.push(copia);
      anotar(copia, `Copiou do pedido #${o.id}`);
      return ficha(copia.id);
    }
    case "payments": {
      const o = editavel(id);
      const novo = { id: novoId(), order_id: o.id, amount: Number(corpo.amount), method: corpo.method ?? "pix", paid_on: corpo.paid_on, shelf: null };
      db.payment.push(novo);
      anotar(o, `Registrou R$ ${reais(novo.amount)} recebidos`, true);
      return { ...ficha(id), payment_id: novo.id };
    }
    case "checklist": {
      const o = editavel(id);
      const tarefa = o.checklist[corpo.index] ?? falha(409, "A lista mudou. Atualize a página.");
      tarefa.done = corpo.done;
      anotar(o, `${corpo.done ? "Marcou" : "Desmarcou"} “${tarefa.text}”`);
      return ficha(id);
    }
    case "customer-material": {
      const o = editavel(id);
      o.customer_material_arrived = ligado("arrived");
      anotar(o, o.customer_material_arrived ? "O material do cliente chegou" : "O material do cliente ainda não chegou");
      return ficha(id);
    }
    case "share": {
      const o = editavel(id);
      o.share_token = ligado("on") ? (o.share_token ?? crypto.randomUUID().replaceAll("-", "")) : null;
      anotar(o, o.share_token ? "Criou o link de acompanhamento" : "Desligou o link de acompanhamento");
      return ficha(id);
    }
    case "files": {
      const o = editavel(id);
      const arquivo = corpo.get("file");
      const pronto = await lerArquivo(arquivo);
      const nome = arquivo.name.slice(0, 160) || "arquivo";
      db.file.push({ id: novoId(), order_id: o.id, user_id: db.sessao, name: nome, ...pronto, created_at: agora(), shelf: null });
      anotar(o, `Anexou ${nome}`);
      return ficha(id);
    }
  }
  return falha(404, "Não encontrado");
}

/* ---------- materiais, compras e sobras ---------- */
const pegarMaterial = (id) => {
  const m = achar("material", id);
  return m && m.shelf !== "trash" ? m : falha(404, "Este material não existe mais ou está na lixeira.");
};
const porNome = (a, b) => a.name.localeCompare(b.name, "pt-BR");
function materiais([, id, acao], metodo, corpo, busca) {
  const campos = () => ({ name: corpo.name.trim(), category: corpo.category, unit: corpo.unit, min_stock: Number(corpo.min_stock ?? 0), price: Number(corpo.price ?? 0), color: corpo.color ?? "#d9d4c7", supplier: corpo.supplier ?? "", place: corpo.place ?? "" });
  if (!id && metodo === "POST") {
    const novo = { id: novoId(), ...campos(), stock: 0, shelf: null };
    db.material.push(novo);
    mexer(novo, Number(corpo.stock ?? 0), "count");
    return verMaterial(novo);
  }
  if (!id) {
    if (busca.get("archived") === "true") return db.material.filter((m) => m.shelf === "archive").sort(porNome).map(verMaterial);
    const plano = montarFila();
    const reservado = {};
    for (const i of plano.fila) {
      for (const [m, q] of precisa(i.order)) {
        const curto = i.missing.find((x) => x.material.id === m)?.quantity ?? 0;
        reservado[m] = cent((reservado[m] ?? 0) + q - Math.min(q, curto));
      }
    }
    return emUso("material").sort(porNome).map((m) => {
      const compra = plano.comprar.find((l) => l.material.id === m.id);
      return { ...verMaterial(m), reserved: reservado[m.id] ?? 0, coming: soma(db.purchase.filter((p) => p.material_id === m.id && !p.arrived_at), (p) => p.quantity), to_buy: compra ? cent(compra.for_orders + compra.for_minimum) : 0 };
    });
  }
  const m = pegarMaterial(id);
  if (acao === "count") {
    const antes = m.stock;
    mexer(m, Number(corpo.stock) - antes, "count");
    if (corpo.stock > antes) servirComecados();
    return { before: antes };
  }
  if (metodo === "PUT") return verMaterial(Object.assign(m, campos()));
  return {
    ...verMaterial(m),
    orders: montarFila().fila.filter((i) => precisa(i.order).some(([n]) => n === m.id)).map((i) => ({
      id: i.order.id, title: i.order.title, customer: achar("customer", i.order.customer_id).name, due_date: i.order.due_date,
      quantity: precisa(i.order).find(([n]) => n === m.id)[1], short: i.missing.find((x) => x.material.id === m.id)?.quantity ?? 0,
    })),
    coming: db.purchase.filter((p) => p.material_id === m.id && !p.arrived_at).map(verCompra),
    moves: db.move.filter((x) => x.material_id === m.id).slice(-40).reverse().map((x) => {
      const o = x.order_id && achar("order", x.order_id);
      return { id: x.id, quantity: x.quantity, reason: x.reason, created_at: x.created_at, user: nomeDe(x.user_id), order: o && o.shelf !== "trash" ? { id: o.id, title: o.title } : null };
    }),
  };
}
function compras([, id, acao], metodo, corpo) {
  const novaCompra = (c) => ({ id: novoId(), material_id: pegarMaterial(c.material_id).id, quantity: Number(c.quantity), supplier: c.supplier ?? "", expected_on: c.expected_on ?? null, arrived_at: null, created_at: agora() });
  if (!id && metodo === "GET") {
    const chegaram = db.purchase.filter((p) => p.arrived_at).sort((a, b) => b.arrived_at.localeCompare(a.arrived_at));
    return {
      to_buy: montarFila().comprar.map((l) => ({ ...verMaterial(l.material), for_orders: l.for_orders, for_minimum: l.for_minimum, buy_by: l.buy_by, orders: l.orders.map((o) => ({ id: o.id, title: o.title, customer: achar("customer", o.customer_id).name })) })),
      coming: db.purchase.filter((p) => !p.arrived_at).sort((a, b) => comparar([a.expected_on ?? "9999", a.id], [b.expected_on ?? "9999", b.id])).map(verCompra),
      arrived: chegaram.slice(0, 20).map(verCompra),
    };
  }
  if (!id) {
    const novas = corpo.map(novaCompra);
    db.purchase.push(...novas);
    return novas.map((c) => c.id);
  }
  const c = achar("purchase", id) ?? falha(404, "Esta compra não existe mais. Atualize a página.");
  if (c.arrived_at) falha(409, "Esta compra já chegou.");
  if (metodo === "DELETE") db.purchase = db.purchase.filter((p) => p !== c);
  if (metodo === "PUT") Object.assign(c, { quantity: Number(corpo.quantity), supplier: corpo.supplier ?? "", expected_on: corpo.expected_on ?? null });
  if (acao !== "arrive") return {};
  // chegou: entra no estoque e a fila se reorganiza. Se veio menos, o resto continua a caminho
  const prontos = () => montarFila().fila.filter((i) => i.state === "ready");
  const antes = montarFila().fila.filter((i) => ["ready", "doing"].includes(i.state)).map((i) => i.order.id);
  const veio = Number(corpo.quantity ?? c.quantity);
  if (veio < c.quantity) db.purchase.push(novaCompra({ ...c, quantity: cent(c.quantity - veio) }));
  Object.assign(c, { quantity: veio, arrived_at: agora() });
  mexer(material(c), veio, "purchase");
  servirComecados();
  return { freed: prontos().filter((i) => !antes.includes(i.order.id)).map((i) => i.order.title) };
}
function sobras([, id, acao], metodo, corpo, busca) {
  const pegar = () => emUso("offcut").find((s) => s.id === Number(id)) ?? falha(404, "Esta sobra não existe mais.");
  if (acao === "use") {
    const s = pegar();
    const usar = busca.get("used") !== "false";
    if (usar && s.used_at) falha(409, "Alguém já usou esta sobra.");
    s.used_at = usar ? agora() : null;
    return {};
  }
  if (metodo !== "GET") {
    const { material_id, width, height, place = "" } = corpo;
    pegarMaterial(material_id);
    if (id) return verSobra(Object.assign(pegar(), { material_id, width, height, place }));
    const nova = { id: novoId(), material_id, width, height, place, used_at: null, created_at: agora(), shelf: null };
    db.offcut.push(nova);
    return verSobra(nova);
  }
  // com medidas, só as sobras em que a peça cabe, deitada ou em pé, da mais justa para a maior
  const [m, w, h] = ["material_id", "width", "height"].map((c) => Number(busca.get(c)));
  return emUso("offcut").filter((s) => !s.used_at && (!m || s.material_id === m) && ((s.width >= w && s.height >= h) || (s.width >= h && s.height >= w))).sort((a, b) => a.width * a.height - b.width * b.height).map(verSobra);
}

/* ---------- clientes, avisos, recados e equipe ---------- */
function verCliente(c) {
  const dele = emUso("order").filter((o) => o.customer_id === c.id && ["active", "delivered"].includes(o.status));
  const total = soma(dele, (o) => o.price);
  const { id, name, kind, phone, address, notes, shelf } = c;
  return { id, name, kind, phone, address, notes, shelf, orders: dele.length, active: dele.filter((o) => o.status === "active").length, total, owes: Math.max(0, cent(total - soma(dele, pago))) };
}
function clientes([, id], metodo, corpo, busca) {
  const { name, kind = "person", phone = "", address = "", notes = "" } = corpo;
  if (!id && metodo === "GET") return db.customer.filter((c) => (busca.get("archived") === "true" ? c.shelf === "archive" : !c.shelf)).sort(porNome).map(verCliente);
  if (!id) {
    db.customer.push({ id: novoId(), name: name.trim(), kind, phone, address, notes, shelf: null });
    return verCliente(db.customer.at(-1));
  }
  const c = achar("customer", id);
  if (!c || c.shelf === "trash") falha(404, "Este cliente não existe mais ou está na lixeira.");
  if (metodo === "PUT") Object.assign(c, { name: name.trim(), kind, phone, address, notes });
  return verCliente(c);
}
function avisosDaOficina([, id], metodo, corpo, busca) {
  if (id) {
    const i = achar("issue", id) ?? falha(404, "Este aviso não existe mais.");
    const resolveu = busca.get("resolved") !== "false";
    i.resolved_at = resolveu ? agora() : null;
    if (i.order_id) anotar(achar("order", i.order_id), `${resolveu ? "Resolveu" : "Reabriu"} o aviso: ${i.text}`);
    return {};
  }
  if (metodo === "GET") return listaDeAvisos();
  if (corpo.order_id) anotar(editavel(corpo.order_id), `Avisou: ${corpo.text}`);
  const novo = { id: novoId(), order_id: corpo.order_id ?? null, material_id: corpo.material_id ?? null, user_id: db.sessao, text: corpo.text.trim(), blocks: !!corpo.blocks && !!corpo.order_id, created_at: agora(), resolved_at: null };
  db.issue.push(novo);
  return { id: novo.id };
}
function recadosDaGestao([, id, acao], metodo, corpo, busca) {
  if (!id && metodo === "GET") {
    return db.memo.filter((m) => !m.removed_at && (gestao() || (!m.order_id && !m.customer_id))).sort((a, b) => b.id - a.id).flatMap((m) => {
      const o = m.order_id && achar("order", m.order_id);
      const c = m.customer_id && achar("customer", m.customer_id);
      if (o?.shelf || c?.shelf) return [];
      return [{ ...verRecado(m), order: o ? { id: o.id, title: o.title, customer: achar("customer", o.customer_id).name } : null, customer: c ? { id: c.id, name: c.name } : null }];
    });
  }
  if (!id) {
    const novo = { id: novoId(), order_id: corpo.order_id ?? null, customer_id: corpo.customer_id ?? null, user_id: db.sessao, text: corpo.text.trim(), seen: [], created_at: agora(), removed_at: null };
    db.memo.push(novo);
    return verRecado(novo);
  }
  const m = achar("memo", id) ?? falha(404, "Este recado não existe mais.");
  if (acao === "remove") m.removed_at = busca.get("removed") !== "false" ? agora() : null;
  else if (acao === "seen") {
    if (!m.seen.some((s) => s.id === db.sessao)) m.seen.push({ id: db.sessao, name: quem().name, at: agora() });
  } else if (m.text !== corpo.text) Object.assign(m, { text: corpo.text.trim(), seen: [] }); // mudou o que estava escrito: precisa ser lido de novo
  return verRecado(m);
}
function equipe([, id], metodo, corpo) {
  if (metodo === "GET") return [...db.user].sort((a, b) => b.active - a.active || porNome(a, b)).map(verPessoa);
  const login = corpo.login.toLowerCase();
  if (db.user.some((u) => u.login === login && u.id !== Number(id))) falha(409, "Já existe alguém com este usuário.");
  if (!id && !corpo.password) falha(422, "Crie uma senha com pelo menos 8 caracteres.");
  let pessoa = id ? achar("user", id) : null;
  if (!pessoa) db.user.push((pessoa = { id: novoId() }));
  // a senha escolhida não é guardada: na demonstração, todas as contas entram com a mesma
  Object.assign(pessoa, { name: corpo.name.trim(), login, role: corpo.role, active: corpo.active ?? true });
  if (!db.user.some((u) => u.role === "manager" && u.active)) falha(409, "Precisa sobrar pelo menos uma pessoa na gestão.");
  return verPessoa(pessoa);
}

/* ---------- arquivo e lixeira ---------- */
const TIPOS = ["customer", "order", "material", "offcut", "payment", "file"]; // a ordem importa: quem leva outros junto vem antes
const escolhidos = (itens) => TIPOS.flatMap((tipo) => itens.filter((i) => i.type === tipo).map((i) => [tipo, achar(tipo, i.id) ?? falha(404, "Este registro não existe mais.")]));
const marcar = (r, shelf, grupo, raiz) => Object.assign(r, { shelf, shelved_at: shelf ? agora() : null, shelf_group: grupo, shelf_root: raiz });
const doGrupo = (grupo) => TIPOS.flatMap((tipo) => db[tipo].filter((r) => r.shelf_group === grupo).map((r) => [tipo, r]));
function guardar(shelf, itens) {
  const feitos = new Set();
  for (const [tipo, r] of escolhidos(itens)) {
    if (feitos.has(r.shelf_group)) continue;
    if (!gestao() && !(tipo === "offcut" || (tipo === "file" && r.user_id === db.sessao))) falha(403, "Só a gestão pode fazer isso.");
    if (shelf === "archive" && !["customer", "order", "material"].includes(tipo)) falha(400, "Isto não pode ser arquivado.");
    if (r.shelf === "archive" && shelf === "trash" && r.shelf_root) {
      feitos.add(r.shelf_group);
      doGrupo(r.shelf_group).forEach(([, x]) => marcar(x, shelf, x.shelf_group, x.shelf_root));
      continue;
    }
    if (r.shelf) falha(409, "Este registro já foi guardado. Atualize a página.");
    const juntos = tipo === "customer" ? emUso("order").filter((o) => o.customer_id === r.id) : [];
    if (shelf === "archive" && juntos.some((o) => o.status === "active")) falha(409, `${r.name} tem pedido em produção. Entregue ou arquive o pedido antes.`);
    if (tipo === "material") {
      const usam = emUso("order").filter((o) => o.status === "active" && precisa(o).some(([id]) => id === r.id)).length;
      if (usam) falha(409, `${r.name} está em ${usam} pedido(s) da fila. Tire de lá antes.`);
    }
    const grupo = novoId();
    feitos.add(grupo);
    juntos.forEach((o) => marcar(o, shelf, grupo, false));
    marcar(r, shelf, grupo, true);
  }
}
function restaurar(itens) {
  const registros = escolhidos(itens);
  if (registros.some(([, r]) => !r.shelf || !r.shelf_root)) falha(409, "Este registro já voltou. Atualize a página.");
  for (const grupo of registros.map(([, r]) => r.shelf_group)) {
    for (const [tipo, r] of doGrupo(grupo)) {
      marcar(r, null, null, false);
      if (tipo === "order") {
        // o cliente volta sozinho; os outros pedidos que saíram com ele continuam guardados, agora cada um por si
        const c = achar("customer", r.customer_id);
        if (c.shelf) {
          doGrupo(c.shelf_group).filter(([t]) => t === "order").forEach(([, o]) => Object.assign(o, { shelf_group: novoId(), shelf_root: true }));
          marcar(c, null, null, false);
        }
      }
      if (["payment", "file"].includes(tipo) && achar("order", r.order_id).shelf) falha(409, "O pedido dele também está guardado. Restaure o pedido primeiro.");
    }
  }
}
function apagar(itens) {
  const registros = itens ? escolhidos(itens) : TIPOS.flatMap((tipo) => db[tipo].filter((r) => r.shelf === "trash" && r.shelf_root).map((r) => [tipo, r]));
  if (registros.some(([, r]) => r.shelf !== "trash" || !r.shelf_root)) falha(409, "Só dá para apagar o que está na lixeira.");
  const ids = Object.fromEntries(TIPOS.map((tipo) => [tipo, new Set(registros.filter(([t]) => t === tipo).map(([, r]) => r.id))]));
  for (const o of db.order) if (ids.customer.has(o.customer_id)) ids.order.add(o.id);
  db.order = db.order.filter((o) => !ids.order.has(o.id));
  // material usado em um pedido antigo faz parte do custo dele: fica
  const ficam = [...ids.material].filter((id) => db.order.some((o) => o.materials.some((m) => m.material_id === id)));
  ficam.forEach((id) => ids.material.delete(id));
  for (const tipo of ["customer", "material", "offcut", "payment", "file"]) db[tipo] = db[tipo].filter((r) => !ids[tipo].has(r.id));
  for (const tabela of ["payment", "file", "issue", "memo", "move"]) db[tabela] = db[tabela].filter((r) => !(ids.order.has(r.order_id) && tabela !== "move") && !ids.customer.has(r.customer_id) && !ids.material.has(r.material_id));
  for (const tabela of ["purchase", "offcut"]) db[tabela] = db[tabela].filter((r) => !ids.material.has(r.material_id));
  for (const m of db.move) if (ids.order.has(m.order_id)) m.order_id = null;
  return { kept: ficam.length };
}
function guardados(shelf) {
  const nomes = {
    customer: (r) => [r.name, r.phone], order: (r) => [r.title, achar("customer", r.customer_id).name], material: (r) => [r.name, `${r.stock} ${r.unit}`],
    offcut: (r) => [`Sobra de ${material(r).name}`, `${r.width} x ${r.height} mm`], payment: (r) => [`Recebimento de ${achar("order", r.order_id).title}`, `R$ ${reais(r.amount)}`], file: (r) => [r.name, achar("order", r.order_id).title],
  };
  return TIPOS.flatMap((tipo) => db[tipo].filter((r) => r.shelf === shelf && r.shelf_root).map((r) => {
    const [name, detail] = nomes[tipo](r);
    return { type: tipo, id: r.id, name, detail, orders: tipo === "customer" ? db.order.filter((o) => o.shelf_group === r.shelf_group).length : 0, shelved_at: r.shelved_at };
  })).sort((a, b) => b.shelved_at.localeCompare(a.shelved_at));
}

/* ---------- início, relatórios e busca ---------- */
function resumo() {
  const plano = montarFila();
  const deve = (o) => o.price - pago(o);
  const devendo = emUso("order").filter((o) => o.status === "delivered" && deve(o) > 0).sort((a, b) => a.delivered_at.localeCompare(b.delivered_at));
  const orcamentos = emUso("order").filter((o) => o.status === "quote");
  return {
    today: hoje(), orders: plano.fila.map((i) => cartao(i.order, i)), issues: listaDeAvisos(),
    to_buy: plano.comprar.filter((l) => l.for_orders).map((l) => ({ id: l.material.id, name: l.material.name, unit: l.material.unit, color: l.material.color, quantity: l.for_orders, buy_by: l.buy_by, orders: l.orders.length })),
    quiet_quotes: orcamentos.filter((o) => o.created_at < daqui(-3)).sort((a, b) => b.id - a.id).slice(0, 20).map((o) => cartao(o)),
    owing: devendo.slice(0, 50).map((o) => cartao(o)), quotes: orcamentos.length,
    to_receive: cent(soma(plano.fila, (i) => Math.max(0, deve(i.order))) + soma(devendo, deve)),
  };
}
function relatorios(quantos) {
  const meses = new Map();
  for (let mes = hoje().slice(0, 7), n = 0; n < quantos; n++, mes = somaDias(mes + "-01", -1).slice(0, 7)) meses.set(mes, { month: mes + "-01", delivered: 0, on_time: 0, with_due: 0, billed: 0, received: 0, profit: 0 });
  const etapas = new Map();
  const tipos = { person: 0, company: 0 };
  const usados = new Map();
  const porCliente = new Map();
  const noDia = (quando) => diaDe(new Date(quando));
  const dias = (de, ate) => (Date.parse(ate) - Date.parse(de)) / DIA_MS;
  for (const o of db.order.filter((x) => x.status === "delivered" && x.shelf !== "trash")) {
    const dia = noDia(o.delivered_at);
    const linha = meses.get(dia.slice(0, 7));
    if (!linha) continue;
    linha.delivered++;
    linha.billed = cent(linha.billed + o.price);
    linha.profit = cent(linha.profit + custos(o).profit);
    if (o.due_date) {
      linha.with_due++;
      linha.on_time += dia <= o.due_date;
    }
    const c = achar("customer", o.customer_id);
    tipos[c.kind] += o.price;
    porCliente.set(c.id, { id: c.id, name: c.name, total: (porCliente.get(c.id)?.total ?? 0) + o.price });
    let pronto = o.approved_at;
    for (const s of o.stages.filter((x) => x.started_at && x.finished_at)) {
      const e = etapas.get(s.stage_id) ?? etapas.set(s.stage_id, { trabalho: 0, espera: 0, n: 0 }).get(s.stage_id);
      e.trabalho += dias(s.started_at, s.finished_at);
      e.espera += pronto ? Math.max(0, dias(pronto, s.started_at)) : 0;
      e.n++;
      pronto = s.finished_at;
    }
    for (const l of o.materials) {
      const { id, name, unit, color } = material(l);
      const u = usados.get(id) ?? usados.set(id, { id, name, unit, color, quantity: 0, cost: 0 }).get(id);
      u.quantity = cent(u.quantity + l.quantity);
      u.cost = cent(u.cost + l.quantity * l.unit_price);
    }
  }
  for (const p of emUso("payment")) {
    const linha = achar("order", p.order_id).shelf !== "trash" && meses.get(p.paid_on.slice(0, 7));
    if (linha) linha.received = cent(linha.received + p.amount);
  }
  return {
    months: [...meses.values()].reverse(),
    stages: [...etapas].sort(([a], [b]) => etapa(a).position - etapa(b).position).map(([id, e]) => ({ name: etapa(id).name, work: Number((e.trabalho / e.n).toFixed(1)), wait: Number((e.espera / e.n).toFixed(1)) })),
    kinds: tipos, materials: [...usados.values()].sort((a, b) => b.cost - a.cost).slice(0, 10), customers: [...porCliente.values()].sort((a, b) => b.total - a.total).slice(0, 10),
  };
}
function procurar(texto) {
  const palavras = texto.toLowerCase().split(/\s+/).filter(Boolean);
  const tem = (...partes) => palavras.length && palavras.every((p) => partes.join(" ").toLowerCase().includes(p));
  const numero = /^#?(\d{1,8})$/.exec(texto.trim())?.[1];
  const dono = (o) => achar("customer", o.customer_id).name;
  return {
    orders: emUso("order").filter((o) => (numero ? o.id === Number(numero) : tem(o.title, dono(o), o.external_ref))).sort((a, b) => b.id - a.id).slice(0, 8).map((o) => ({ id: o.id, title: o.title, customer: dono(o), status: o.status })),
    customers: emUso("customer").filter((c) => tem(c.name, c.phone)).sort(porNome).slice(0, 6).map(({ id, name, phone }) => ({ id, name, phone })),
    materials: emUso("material").filter((m) => tem(m.name)).sort(porNome).slice(0, 6).map(({ id, name, color }) => ({ id, name, color })),
  };
}
function acompanhar(token) {
  const o = emUso("order").find((x) => x.share_token === token);
  if (!o || !["active", "delivered"].includes(o.status)) falha(404, "Este link não vale mais. Fale com a LSA para receber outro.");
  const c = achar("customer", o.customer_id);
  return {
    title: o.title, customer: c.kind === "company" ? c.name : c.name.split(" ")[0], due_date: o.due_date, delivered_at: o.delivered_at,
    stages: o.stages.map((s) => ({ name: etapa(s.stage_id).name, state: s.finished_at ? "done" : s.started_at ? "doing" : "next" })),
  };
}

/* ---------- ajustes ---------- */
const verEtapas = () => etapasAtivas().map(({ id, name, hours_per_day, is_delivery }) => ({ id, name, hours_per_day, is_delivery }));
function gravarEtapas(nova) {
  if (new Set(nova.map((s) => s.name.trim().toLowerCase())).size !== nova.length) falha(422, "Duas etapas estão com o mesmo nome.");
  for (const s of etapasAtivas().filter((x) => !nova.some((n) => n.id === x.id))) {
    if (emUso("order").some((o) => ["active", "quote"].includes(o.status) && o.stages.some((x) => x.stage_id === s.id && !x.finished_at))) falha(409, `Ainda há pedidos que passam por ${s.name}. Tire a etapa deles antes.`);
    s.active = false;
  }
  nova.forEach((linha, position) => {
    let s = linha.id && etapa(linha.id);
    if (!s) db.stage.push((s = { id: novoId() }));
    Object.assign(s, { name: linha.name.trim(), hours_per_day: Number(linha.hours_per_day), is_delivery: !!linha.is_delivery, position, active: true });
  });
  return verEtapas();
}

/* ---------- dados do começo: os mesmos de backend/app/demo.py ---------- */
const EQUIPE = [["Sofia", "gestao", "manager"], ["Bruno", "oficina", "worker"], ["Tiago", "tiago", "worker"]];
// nome, tipo, unidade, estoque, mínimo, preço, cor, onde fica
const MATERIAIS = [
  ["MDF branco TX 15 mm", "sheet", "chapa", 14, 6, 219, "#f4f3ef", "Baia 1"], ["MDF branco TX 18 mm", "sheet", "chapa", 7, 4, 259, "#f4f3ef", "Baia 1"],
  ["MDF freijó 18 mm", "sheet", "chapa", 5, 4, 389, "#b98a5a", "Baia 2"], ["MDF verde sálvia 18 mm", "sheet", "chapa", 2, 2, 412, "#8c9c7f", "Baia 2"],
  ["MDF grafite 18 mm", "sheet", "chapa", 4, 2, 398, "#4b4d50", "Baia 3"], ["MDF carvalho 15 mm", "sheet", "chapa", 3, 3, 345, "#c9a77a", "Baia 3"],
  ["Fundo branco 6 mm", "sheet", "chapa", 12, 5, 118, "#f7f6f2", "Baia 4"], ["Fita branca 22 mm", "edge", "metro", 420, 150, 0.9, "#f4f3ef", "Prateleira A"],
  ["Fita freijó 22 mm", "edge", "metro", 160, 100, 1.4, "#b98a5a", "Prateleira A"], ["Fita verde sálvia 22 mm", "edge", "metro", 60, 50, 1.6, "#8c9c7f", "Prateleira A"],
  ["Fita grafite 22 mm", "edge", "metro", 130, 50, 1.5, "#4b4d50", "Prateleira A"], ["Dobradiça com amortecedor", "hardware", "peça", 96, 60, 11.5, "#c3c7cc", "Gaveteiro 1"],
  ["Corrediça telescópica 45 cm", "hardware", "par", 14, 12, 41, "#aeb3b9", "Gaveteiro 2"], ["Puxador perfil preto", "hardware", "peça", 30, 15, 27, "#2b2c2e", "Gaveteiro 3"], ["Cola de contato", "other", "lata", 3, 2, 68, "#e8c16e", "Armário"],
];
const PESSOAS = ["Helena Prado", "Caio Furtado", "Renata Lobo", "Otávio Reis", "Sônia Alencar", "Davi Porto", "Lúcia Meireles", "Marcos Tavela", "Bianca Rocha", "Ivo Santana", "Clara Nunes Dias", "Paulo Arantes", "Teresa Vidal", "Gustavo Leme"];
const EMPRESAS = ["Móveis Aroeira", "Clínica Arco", "Marcenaria do Vale", "Café Miúdo", "Planejados Ipê"];
// pedido, chapa principal, chapas, fita, metros, ferragens, horas (corte, fita, montagem, entrega), valor
const PROJETOS = [
  ["Cozinha em L com ilha", 3, 9, 9, 140, 26, [9, 8, 34, 8], 28500], ["Guarda-roupa 2,60 m", 2, 6, 8, 90, 14, [6, 5, 20, 5], 14800], ["Painel de TV ripado", 2, 2, 8, 36, 0, [3, 3, 7, 3], 6900],
  ["Gabinete de banheiro", 0, 1, 7, 16, 4, [1, 1, 4, 2], 2900], ["Estante com escrivaninha", 5, 4, 7, 60, 6, [4, 4, 14, 4], 9800], ["Armário de lavanderia", 1, 3, 7, 42, 8, [3, 3, 8, 3], 5400],
  ["Home office grafite", 4, 4, 10, 58, 8, [4, 4, 12, 4], 9200], ["Cabeceira com criados", 2, 2, 8, 30, 4, [2, 2, 8, 3], 5600], ["Balcão de recepção", 4, 3, 10, 34, 6, [3, 3, 12, 5], 11200], ["Closet aberto", 0, 7, 7, 120, 12, [7, 6, 24, 6], 17300],
];
const AVULSOS = [["Corte de 6 chapas", [0], 6, 480], ["Corte e fita de 4 chapas", [0, 1], 4, 760], ["Colagem de 80 m de fita", [1], 0, 320], ["Corte de 12 chapas", [0], 12, 900]];

function criar() {
  const sorte = sorteio(7);
  const dia = hoje();
  db = {
    ultimoId: 0, sessao: null, user: [], stage: [], material: [], customer: [], order: [], payment: [], file: [], issue: [], memo: [], move: [], purchase: [], offcut: [],
    preferences: {
      work_days: [0, 1, 2, 3, 4], hour_price: 65, margin: 35, waste: 10, prices_are_examples: true,
      services: [{ name: "Corte", unit: "chapa", price: 45 }, { name: "Colagem de fita", unit: "metro", price: 4 }, { name: "Montagem", unit: "hora", price: 70 }],
      message_quote: "Oi, {cliente}! O orçamento de {pedido} ficou em {valor}, com entrega prevista para {entrega}. Posso confirmar?",
      message_ready: "Oi, {cliente}! {pedido} ficou pronto. Qual o melhor dia para você?",
      message_track: "Oi, {cliente}! Por este link você acompanha {pedido}: {link}",
    },
    // exemplos do que a gestão pode criar: duas colunas próprias e os recados
    workspace: {
      columns: [{ key: "c_puxador", name: "Puxador", type: "choice", options: ["Cava", "Perfil", "Botão", "Sem puxador"], workshop: true }, { key: "c_medida", name: "Medida conferida", type: "check", options: [], workshop: true }],
      order: [], hidden: [], home: { numbers: ["late", "active", "waiting", "to_receive"], blocks: ["urgent", "week", "doing", "buy"] },
    },
  };
  const por = (tabela, campos) => {
    db[tabela].push({ id: novoId(), ...campos });
    return db[tabela].at(-1);
  };
  const [chefe, ...oficina] = EQUIPE.map(([name, login, role]) => por("user", { name, login, role, active: true }));
  const etapas = [["Corte", 8], ["Fita", 8], ["Montagem", 16], ["Entrega", 8]].map(([name, hours_per_day], position) => por("stage", { name, hours_per_day, is_delivery: name === "Entrega", position, active: true }));
  const mats = MATERIAIS.map(([name, category, unit, stock, min_stock, price, color, place]) => por("material", { name, category, unit, stock, min_stock, price, color, place, supplier: "Distribuidora Exemplo", shelf: null }));
  const cliente = (kind, fone, rua, numero, passo) => (name, i) => por("customer", { name, kind, phone: `(11) 90000-${fone + i}`, address: `${rua} Exemplo, ${numero + i * passo}, Jundiaí`, notes: "", shelf: null });
  const pessoas = PESSOAS.map(cliente("person", 1000, "Rua", 40, 17));
  const empresas = EMPRESAS.map(cliente("company", 2000, "Avenida", 200, 31));
  for (const m of mats) por("move", { material_id: m.id, order_id: null, user_id: chefe.id, quantity: m.stock, reason: "count", created_at: daqui(-20) });

  const linhaDeEtapa = (s, position, hours) => ({ id: novoId(), stage_id: s.id, position, hours, started_at: null, finished_at: null, user_id: null });
  const novo = (campos) => {
    const o = { ...pedidoVazio(), ...campos };
    db.order.push(o);
    return o;
  };
  const projeto = (n, c, entrega, status = "active", criado = -12, nome = "") => {
    const [titulo, chapa, chapas, fita, metros, ferragens, horas, price] = PROJETOS[n];
    return novo({
      customer_id: c.id, title: nome || titulo, status, due_date: somaDias(dia, entrega), price, address: c.address, source: sorte.um(["whatsapp", "whatsapp", "cortecloud", "site"]),
      created_at: daqui(criado), approved_at: status === "quote" ? null : daqui(criado + 2), pricing: { mode: "project", margin: 35, extra: 0, services: [] },
      checklist: ["Conferir medida no local", "Separar ferragens", "Regular portas"].map((text) => ({ text, done: false })),
      stages: etapas.map((s, i) => linhaDeEtapa(s, i, horas[i])),
      materials: [[chapa, chapas], [fita, metros], [6, Math.max(1, Math.floor(chapas / 3))], [11, ferragens]].filter(([, q]) => q).map(([m, quantity]) => ({ material_id: mats[m].id, quantity, used: 0, unit_price: mats[m].price })),
    });
  };
  const avulso = (n, c, entrega, status = "active", criado = -5, chegou = true) => {
    const [title, quais, chapas, price] = AVULSOS[n];
    return novo({
      customer_id: c.id, title, status, due_date: somaDias(dia, entrega), price, source: "cortecloud", external_ref: String(48210 + sorte.inteiro(0, 899)), customer_material: true, customer_material_arrived: chegou,
      created_at: daqui(criado), approved_at: daqui(criado + 0.5), pricing: { mode: "table", margin: 0, extra: 0, services: [] }, stages: quais.map((q, i) => linhaDeEtapa(etapas[q], i, chapas < 8 ? 2 : 4)),
    });
  };
  const usarTudo = (o) => o.materials.forEach((m) => (m.used = m.quantity));
  /** Terminou `feitas` etapas; com fazendo, a seguinte está em andamento. */
  const andar = (o, feitas, fazendo) => {
    const comecoEm = Date.parse(o.approved_at);
    const fatia = (Date.now() - comecoEm) / (o.stages.length + 1);
    o.stages.forEach((s, i) => {
      if (i < feitas) Object.assign(s, { started_at: new Date(comecoEm + fatia * (i + 0.3)).toISOString(), finished_at: new Date(comecoEm + fatia * (i + 0.9)).toISOString(), user_id: sorte.um(oficina).id });
      else if (i === feitas && fazendo) Object.assign(s, { started_at: daqui(-sorte.real(1, 5) / 24), user_id: oficina[i % 2].id });
    });
    usarTudo(o);
    return o;
  };
  const pagar = (o, parte, dias) => por("payment", { order_id: o.id, amount: cent(o.price * parte), method: sorte.um(["pix", "pix", "transfer", "card"]), paid_on: somaDias(dia, Math.min(0, dias)), shelf: null });

  const fazendo = [
    andar(projeto(0, pessoas[0], 6, "active", -22), 2, true), andar(projeto(1, pessoas[1], -2, "active", -25), 2, true), andar(projeto(8, empresas[1], 1, "active", -18), 3),
    andar(projeto(6, pessoas[3], 9, "active", -14), 1, true), andar(projeto(3, pessoas[5], 3), 2), andar(avulso(1, empresas[0], 1), 0, true), andar(avulso(0, empresas[2], 0), 1),
  ];
  const naFila = [
    projeto(2, pessoas[2], 12), projeto(5, pessoas[4], 8), projeto(7, pessoas[6], 15), projeto(4, pessoas[7], 10), projeto(9, pessoas[8], 21), projeto(0, pessoas[9], 27, "active", -12, "Cozinha com torre quente"),
    projeto(3, pessoas[10], 7, "active", -12, "Gabinete com espelheira"), projeto(1, pessoas[11], 24, "active", -12, "Guarda-roupa infantil"),
    avulso(3, empresas[4], 4, "active", -5, false), avulso(2, empresas[2], 2), avulso(0, empresas[0], 5), projeto(6, empresas[3], 18, "active", -12, "Bancada para duas pessoas"), projeto(2, pessoas[12], 30, "active", -12, "Painel do quarto"),
  ];
  fazendo.forEach((o) => pagar(o, 0.5, -15));
  naFila.slice(0, 9).forEach((o) => pagar(o, 0.5, -6));
  projeto(4, pessoas[13], 35, "quote", -9, "Estante da sala");
  projeto(7, pessoas[4], 35, "quote", -1, "Cabeceira estofada");
  projeto(8, empresas[3], 35, "quote", -6, "Balcão de atendimento");
  projeto(5, pessoas[0], 35, "quote", -2, "Lavanderia embutida");

  // entregues nos últimos meses
  for (let n = 0; n < 70; n++) {
    const faz = 3 + n * 2.4;
    const parceiro = n % 3 === 1;
    const levou = parceiro ? sorte.inteiro(3, 6) : sorte.inteiro(12, 24);
    const o = parceiro ? avulso(sorte.inteiro(0, 3), sorte.um(empresas), 0, "delivered", -faz - levou) : projeto(sorte.inteiro(0, 9), sorte.um(pessoas), 0, "delivered", -faz - levou);
    const entregue = diaDe(new Date(Date.now() - faz * DIA_MS));
    o.delivered_at = new Date(entregue + "T15:00:00").toISOString();
    o.due_date = somaDias(entregue, sorte.um([-3, 0, 1, 2, 4, 5]));
    o.checklist.forEach((t) => (t.done = true));
    const inicio = Date.parse(o.approved_at);
    const espaco = (Date.parse(o.delivered_at) - inicio) / o.stages.length;
    o.stages.forEach((s, i) => {
      const trabalho = i === 2 ? sorte.real(0.45, 0.8) : sorte.real(0.15, 0.4);
      Object.assign(s, { started_at: new Date(inicio + espaco * (i + 1 - trabalho)).toISOString(), finished_at: new Date(inicio + espaco * (i + 1)).toISOString(), user_id: sorte.um(oficina).id });
    });
    usarTudo(o);
    pagar(o, n > 1 ? 1 : 0.5, -Math.floor(faz));
  }

  for (const [m, quantity] of [[3, 9], [9, 100]]) por("purchase", { material_id: mats[m].id, quantity, supplier: "Distribuidora Exemplo", expected_on: somaDias(dia, 4), arrived_at: null, created_at: agora() });
  por("issue", { order_id: fazendo[1].id, material_id: null, user_id: oficina[0].id, text: "Uma porta veio com a fita descolando. Preciso refazer.", blocks: false, created_at: agora(), resolved_at: null });
  por("issue", { order_id: null, material_id: mats[14].id, user_id: oficina[1].id, text: "A cola está acabando.", blocks: false, created_at: agora(), resolved_at: null });
  for (const [m, width, height, cavalete] of [[0, 1200, 600, 1], [0, 820, 410, 1], [2, 1500, 450, 2], [2, 600, 600, 2], [4, 900, 700, 2], [5, 1830, 380, 3], [3, 700, 350, 3]]) por("offcut", { material_id: mats[m].id, width, height, place: `Cavalete ${cavalete}`, used_at: null, created_at: agora(), shelf: null });
  [...fazendo, ...naFila].forEach((o, n) => {
    if (!o.customer_material && o.stages.length > 2) o.custom = { c_puxador: db.workspace.columns[0].options[n % 4], ...(n % 3 && { c_medida: true }) };
  });
  const recado = (alvo, text, dias, seen = []) => por("memo", { order_id: null, customer_id: null, ...alvo, user_id: chefe.id, text, seen, created_at: daqui(dias), removed_at: null });
  recado({ customer_id: empresas[0].id }, "Etiquetar todas as peças com o número do serviço.", -2);
  recado({ order_id: fazendo[0].id }, "A cliente trocou o puxador para cava. Não furar as portas.", -20 / 24, [{ id: oficina[0].id, name: oficina[0].name, at: agora() }]);
  recado({ order_id: naFila[1].id }, "Deixar 5 cm de folga atrás por causa do registro.", -3 / 24);
  for (const o of db.order) {
    anotar(o, "Criou o orçamento", false, chefe.id, o.created_at);
    if (o.approved_at) anotar(o, "Aprovou o pedido", false, chefe.id, o.approved_at);
    for (const s of o.stages) {
      const nome = etapa(s.stage_id).name.toLowerCase();
      if (s.started_at) anotar(o, `Começou ${nome}`, false, s.user_id, s.started_at);
      if (s.finished_at) anotar(o, `Terminou ${nome}`, false, s.user_id, s.finished_at);
    }
  }
}

/* ---------- rotas ---------- */
// o que a oficina pode chamar, além dos passos do pedido; o resto é só da gestão
const DA_OFICINA = /^\/(me|logout|queue|issues|memos|materials|offcuts|shelf|orders\/\d+)(\/|$)/;

ligar({
  criar,
  caminho: (url) => (url.origin === location.origin && url.pathname.startsWith("/api/") ? url.pathname.slice(4) : null),
  responder({ caminho, partes, metodo, corpo, busca }) {
    if (partes[0] === "config") return { demo: true, site_url: "https://woodshop.felipebsa.com.br" };
    if (partes[0] === "track") return acompanhar(partes[1]);
    if (partes[0] === "login") {
      const pessoa = db.user.find((u) => u.login === corpo.login.trim().toLowerCase() && u.active);
      if (!pessoa || corpo.password !== SENHA) falha(401, "Usuário ou senha não conferem.");
      db.sessao = pessoa.id;
      mostrarLado();
      return verPessoa(pessoa);
    }
    if (!quem()?.active) falha(401, "Entre de novo.");
    if (!gestao() && !DA_OFICINA.test(caminho)) falha(403, "Só a gestão pode fazer isso.");
    switch (partes[0]) {
      case "logout": db.sessao = null; mostrarLado(); return {};
      case "me": return partes[1] ? falha(400, "Na demonstração, a senha não muda.") : verPessoa(quem());
      case "team": return equipe(partes, metodo, corpo);
      case "queue": return { stages: etapasAtivas().map(({ id, name, is_delivery }) => ({ id, name, is_delivery })), items: montarFila().fila.map((i) => cartao(i.order, i)) };
      case "orders": return pedidos(partes, metodo, corpo, busca);
      case "issues": return avisosDaOficina(partes, metodo, corpo, busca);
      case "memos": return recadosDaGestao(partes, metodo, corpo, busca);
      case "materials": return materiais(partes, metodo, corpo, busca);
      case "purchases": return compras(partes, metodo, corpo);
      case "offcuts": return sobras(partes, metodo, corpo, busca);
      case "customers": return clientes(partes, metodo, corpo, busca);
      case "overview": return resumo();
      case "reports": return relatorios(Number(busca.get("months")) || 6);
      case "search": return procurar(busca.get("q") ?? "");
      case "settings":
        if (metodo === "GET") return { preferences: db.preferences, stages: verEtapas(), demo: true };
        return (db.preferences = { ...db.preferences, ...corpo });
      case "workspace": return metodo === "GET" ? db.workspace : (db.workspace = { ...db.workspace, ...corpo });
      case "stages": return gravarEtapas(corpo);
      case "shelf":
        if (metodo === "GET") return guardados(partes[1]);
        if (partes[1] === "purge") return apagar(corpo.items);
        if (partes[1] === "restore") restaurar(corpo.items);
        else guardar(partes[1], corpo.items);
        return {};
      case "demo": {
        const eu = quem().login;
        const { criadoEm } = db;
        criar();
        Object.assign(db, { criadoEm, sessao: db.user.find((u) => u.login === eu)?.id ?? null });
        return {};
      }
    }
    return falha(404, "Não encontrado");
  },
});

/* ---------- Gestão | Oficina, na barra amarela da moldura (src/scripts/demo.ts) ---------- */

/** Conta para a moldura quem está usando, para ela marcar o lado certo. */
function mostrarLado() {
  parent.dispatchEvent(new CustomEvent("demo-lado", { detail: db.sessao === null ? null : gestao() ? "gestao" : "oficina" }));
}

const gravarSessao = (id) => {
  try {
    db = JSON.parse(localStorage.getItem(DADOS)) ?? db;
    db.sessao = id;
    localStorage.setItem(DADOS, JSON.stringify(db));
  } catch {}
};

/** Entra direto como o outro lado. Os pedidos continuam como estão, para ver em um lado o que mudou no outro. */
window.trocarLado = (login) => {
  gravarSessao(db.user.find((u) => u.login === login).id);
  location.replace(BASE + "/index.html"); // recomeça na primeira tela, porque muitas só existem para a gestão
};

// Quem acabou de passar pelo aviso escolhe de novo entre Gestão e Oficina, em vez de cair no último lado.
// A chave é da moldura; lida assim, e não com getItem, porque ali o nome ganharia o prefixo.
try {
  if (!sessionStorage["demo-" + NOME + "-entrou"]) gravarSessao(null);
} catch {}
mostrarLado();

})();
