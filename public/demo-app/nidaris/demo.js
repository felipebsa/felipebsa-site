(() => {
const NOME = "nidaris";
const VERSAO = "656ca61f";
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

/* Nidaris: responde como a API do repositório Nidaris. Imóveis, inquilinos e valores são inventados. */

const HOST_API = "api.demonstracao.invalid"; // o gerar.mjs monta o front-end com este endereço, que não existe
const TIPOS = ["property", "client", "contract", "service", "note"]; // a ordem importa: quem leva outros junto vem antes
const TOKEN = "demonstracao";

/* ---------- datas: dias em YYYY-MM-DD, meses no dia 1 ---------- */
const agora = () => new Date().toISOString().slice(0, 19);
const mesDe = (dia) => dia.slice(0, 8) + "01";
const ultimoDia = (mes) => new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5, 7), 0)).getUTCDate();
const proximoMes = (mes) => mesDe(somaDias(mes.slice(0, 8) + "28", 4));
const noDia = (mes, n) => mes.slice(0, 8) + String(Math.min(n, ultimoDia(mes))).padStart(2, "0");
const centavos = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/* ---------- registros ---------- */
const novoId = () => ++db.ultimoId;
const emUso = (tipo) => db[tipo].filter((x) => !x.shelf);
const foraDaLixeira = (tipo) => db[tipo].filter((x) => x.shelf !== "trash");
const achar = (tipo, id) => db[tipo].find((x) => x.id === Number(id));
const NOMES = { property: "Property", client: "Client", contract: "Contract", service: "Service", note: "Note" };
const pegar = (tipo, id) => {
  const registro = achar(tipo, id);
  return registro && !registro.shelf ? registro : falha(404, NOMES[tipo] + " not found");
};
const pagina = (lista, busca) => {
  const limite = Number(busca.get("limit")) || 24;
  const atual = Number(busca.get("page")) || 1;
  return { items: lista.slice((atual - 1) * limite, atual * limite), page_atual: atual, page_max: Math.max(1, Math.ceil(lista.length / limite)), total: lista.length };
};

const PREFIXO_UNIDADE = { apartment: "Apto", house: "Casa", commercial_unit: "Sala", warehouse: "Galpão" };
function nomes(imovel) {
  const rua = imovel.address.split(" - ")[0];
  const numero = String(imovel.extra_data?.numero ?? "").trim();
  const bloco = String(imovel.extra_data?.bloco ?? "").trim();
  const unidade = numero ? `${PREFIXO_UNIDADE[imovel.kind]} ${numero}${bloco ? `, bloco ${bloco}` : ""}` : rua;
  const curta = numero ? unidade[0].toLowerCase() + unidade.slice(1) : "";
  if (imovel.condominium) return { unit: unidade, name: `${imovel.condominium}, ${curta || rua}` };
  // na casa, o número é o da rua, e muita gente já escreve o do apartamento no endereço
  const repetido = numero && imovel.address.split(/[^\p{L}\p{N}_]+/u).includes(numero);
  return { unit: unidade, name: !curta || imovel.kind === "house" || repetido ? rua : `${rua}, ${curta}` };
}
const nomeDo = (id) => nomes(achar("property", id)).name;
const mostrar = (tipo, registro) => {
  const { shelved_at, shelf_group, shelf_root, ...resto } = registro;
  return tipo === "property" ? { ...resto, ...nomes(registro) } : resto;
};

/* ---------- aluguel do mês: calculado do contrato, só o pagamento é guardado ---------- */
const ENCARGOS = { iptu: "IPTU", condominio: "condomínio" };
const valorExtra = (contrato, chave) => {
  const valor = contrato.extra_data?.[chave];
  return typeof valor === "number" && valor > 0 && valor < 1e6 ? centavos(valor) : 0;
};
const encargos = (contrato) =>
  Object.entries(ENCARGOS).filter(([chave]) => contrato.extra_data?.[chave + "_quem"] === "junto" && valorExtra(contrato, chave)).map(([chave, nome]) => ({ nome, valor: valorExtra(contrato, chave) }));
const somaEncargos = (contrato) => encargos(contrato).reduce((soma, e) => soma + e.valor, 0);
function custosDoDono(contrato, aluguel) {
  const pagos = Object.keys(ENCARGOS).filter((chave) => contrato.extra_data?.[chave + "_quem"] === "dono").reduce((soma, chave) => soma + valorExtra(contrato, chave), 0);
  return centavos(pagos + (aluguel * Math.min(valorExtra(contrato, "taxa_administracao"), 100)) / 100);
}

function vencimento(contrato, mes) {
  const inicio = contrato.start_date.slice(0, 10);
  const fim = contrato.end_date.slice(0, 10);
  const escolhido = contrato.extra_data?.dia_vencimento;
  const dia = noDia(mes, Number.isInteger(escolhido) && escolhido >= 1 && escolhido <= 31 ? escolhido : Number(inicio.slice(8)));
  // doze meses de contrato dão doze aluguéis
  return dia < inicio || dia > fim || (dia === fim && fim.slice(8) === inicio.slice(8)) ? null : dia;
}
function primeiroMes(contrato) {
  const criado = diaDe(new Date(contrato.created_at + "Z"));
  const inicio = contrato.start_date.slice(0, 10);
  return mesDe(criado > inicio ? criado : inicio);
}
function aniversario(contrato, dia) {
  const inicio = contrato.start_date.slice(0, 10);
  const ano = Math.max(Number(dia.slice(0, 4)), Number(inicio.slice(0, 4)) + 1);
  for (const a of [ano, ano + 1]) {
    const data = noDia(`${a}-${inicio.slice(5, 7)}-01`, Number(inicio.slice(8)));
    if (data >= dia) return data < contrato.end_date.slice(0, 10) ? data : null;
  }
  return null;
}
function aluguel(contrato, mes) {
  const pagamento = db.payment.find((p) => p.contract_id === contrato.id && p.month === mes);
  const vence = vencimento(contrato, mes);
  // encerrado antes da hora ou arquivado não gera cobrança nova; o que já foi pago continua no histórico
  if (!pagamento && (!vence || contrato.status === "terminated" || contrato.shelf || mes < primeiroMes(contrato))) return null;
  const imovel = achar("property", contrato.property_id);
  const cliente = achar("client", contrato.client_id);
  return {
    contract_id: contrato.id, property_id: imovel.id, property_name: nomes(imovel).name, priority: imovel.priority,
    client_id: cliente.id, client_name: cliente.name, client_phone: cliente.phone,
    month: mes, due_date: vence ?? pagamento.paid_at,
    value: pagamento ? pagamento.amount : contrato.value + somaEncargos(contrato),
    charges: pagamento ? pagamento.charges : somaEncargos(contrato),
    charges_label: encargos(contrato).map((e) => e.nome).join(" e ") || null,
    status: pagamento ? "paid" : vence < hoje() ? "late" : "open",
    payment_id: pagamento?.id ?? null, paid_at: pagamento?.paid_at ?? null,
  };
}
const contratosQueContam = () => foraDaLixeira("contract").filter((c) => c.status !== "pending");
function aluguelRecente(filtro) {
  const lista = [];
  for (let mes = mesDe(somaDias(hoje(), -365)); mes <= hoje(); mes = proximoMes(mes)) lista.push(...contratosQueContam().filter(filtro).map((c) => aluguel(c, mes)));
  return lista.filter(Boolean).sort((a, b) => b.due_date.localeCompare(a.due_date));
}

function painel(mes) {
  const dia = hoje();
  const antigo = [mes, mesDe(somaDias(dia, -365))].sort()[0];
  const contratos = contratosQueContam().filter((c) => c.end_date.slice(0, 10) >= antigo);
  const atrasados = [];
  for (const c of contratos) {
    for (let m = [primeiroMes(c), antigo].sort()[1]; m < mesDe(dia); m = proximoMes(m)) {
      const item = m === mes ? null : aluguel(c, m);
      if (item?.status === "late") atrasados.push(item);
    }
  }
  const porPrioridade = (a, b) => b.priority - a.priority || a.due_date.localeCompare(b.due_date) || a.property_name.localeCompare(b.property_name);
  const valendo = contratos.filter((c) => c.status === "active" && !c.shelf);
  const renovado = (c) => valendo.some((o) => o.property_id === c.property_id && o.start_date >= c.end_date);
  const pessoas = (c) => ({ id: c.id, property_id: c.property_id, property_name: nomeDo(c.property_id), client_id: c.client_id, client_name: achar("client", c.client_id).name });
  return {
    month: mes,
    rents: contratos.map((c) => aluguel(c, mes)).filter(Boolean).sort(porPrioridade),
    previous_late: atrasados.sort(porPrioridade),
    ending_contracts: valendo.filter((c) => c.end_date.slice(0, 10) <= somaDias(dia, 60) && !renovado(c)).map((c) => ({ ...pessoas(c), end_date: c.end_date.slice(0, 10) })).sort((a, b) => a.end_date.localeCompare(b.end_date)),
    adjustments: valendo.map((c) => ({ ...pessoas(c), date: aniversario(c, dia), index: c.extra_data?.indice_reajuste ?? null })).filter((a) => a.date && a.date <= somaDias(dia, 30)).sort((a, b) => a.date.localeCompare(b.date)),
    pending_services: emUso("service")
      .filter((s) => s.status === "pending" || (s.status === "in_progress" && s.due_date && s.due_date <= somaDias(dia, 7)))
      .sort((a, b) => b.priority - a.priority || (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || a.id - b.id)
      .map((s) => ({ id: s.id, name: s.name, property_name: s.property_id ? nomeDo(s.property_id) : null, priority: s.priority, due_date: s.due_date })),
    vacant_properties: emUso("property").filter((p) => p.status === "available").sort((a, b) => b.priority - a.priority || a.address.localeCompare(b.address)).map((p) => ({ id: p.id, name: nomes(p).name, priority: p.priority })),
    counts: {
      properties: emUso("property").length, clients: emUso("client").length,
      contracts: emUso("contract").filter((c) => c.status === "active").length,
      services: emUso("service").filter((s) => s.status === "pending" || s.status === "in_progress").length,
    },
  };
}

/* ---------- impostos: a mesma conta de backend/app/core/tax.py ---------- */
const FAIXAS = [[2428.8, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]];
const ANO_DA_TABELA = 2026;
function impostoDoMes(renda) {
  const desconto = Math.min(607.2, renda);
  const base = centavos(renda - desconto);
  const [, aliquota, deduzir] = FAIXAS.find(([ate]) => base <= ate);
  const antes = Math.max(centavos(base * aliquota - deduzir), 0);
  const cheia = renda <= 5000 ? 312.89 : renda <= 7350 ? centavos(978.62 - 0.133145 * renda) : 0;
  const reducao = Math.min(Math.max(cheia, 0), antes);
  return { discount: desconto, base, rate: aliquota, tax_before_reduction: antes, reduction: reducao, tax: centavos(antes - reducao) };
}
function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const k = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * k) / 451);
  const n = h + k - 7 * m + 114;
  return `${ano}-${String(Math.floor(n / 31)).padStart(2, "0")}-${String((n % 31) + 1).padStart(2, "0")}`;
}
function prazoDoImposto(mes) {
  let dia = noDia(proximoMes(mes), 31);
  const fechado = [-48, -47, -2, 60].map((n) => somaDias(pascoa(Number(dia.slice(0, 4))), n)).concat(dia.slice(0, 4) + "-12-31");
  while ([0, 6].includes(new Date(dia + "T12:00:00Z").getUTCDay()) || fechado.includes(dia)) dia = somaDias(dia, -1);
  return dia;
}
function impostos(mes) {
  const pagamentos = db.payment
    .filter((p) => p.paid_at >= mes && p.paid_at < proximoMes(mes) && achar("contract", p.contract_id).shelf !== "trash")
    .sort((a, b) => a.paid_at.localeCompare(b.paid_at) || a.id - b.id)
    .map((p) => {
      const c = achar("contract", p.contract_id);
      const cliente = achar("client", c.client_id);
      const recebido = centavos(p.amount - p.charges);
      return { contract_id: c.id, property_id: c.property_id, property_name: nomeDo(c.property_id), client_id: cliente.id, client_name: cliente.name, payer: cliente.cpf.length === 14 ? "company" : "person", rent: recebido, owner_costs: Math.min(custosDoDono(c, recebido), recebido) };
    });
  const total = (quem, campo) => centavos(pagamentos.filter((p) => p.payer === quem).reduce((soma, p) => soma + p[campo], 0));
  const renda = centavos(total("person", "rent") - total("person", "owner_costs"));
  const dia = hoje();
  const valendo = emUso("contract").filter((c) => c.status === "active" && c.start_date.slice(0, 10) <= dia && c.end_date.slice(0, 10) >= dia);
  const alugados = new Set(valendo.map((c) => c.property_id)).size;
  const porAno = valendo.reduce((soma, c) => soma + c.value, 0) * 12;
  return {
    month: mes, payments: pagamentos, company_rent: total("company", "rent"),
    monthly_tax: Number(mes.slice(0, 4)) < ANO_DA_TABELA ? null : { table_year: ANO_DA_TABELA, deadline: prazoDoImposto(mes), rent: total("person", "rent"), owner_costs: total("person", "owner_costs"), income: renda, minimum_payment: 10, ...impostoDoMes(renda) },
    consumption_tax: { rented_properties: alugados, yearly_rent: porAno, properties_limit: 3, yearly_rent_limit: 260500, applies: alugados > 3 && porAno > 260500 },
  };
}

/* ---------- contratos ---------- */
const noMesmoPeriodo = (imovel, inicio, fim, menos) => emUso("contract").some((c) => c.property_id === imovel && c.status === "active" && c.id !== menos && c.start_date < fim && c.end_date > inicio);
function conferirAtivo(imovel, inicio, fim, menos) {
  if (fim.slice(0, 10) < hoje()) falha(400, "An active contract cannot have an end_date in the past");
  if (noMesmoPeriodo(imovel, inicio, fim, menos)) falha(409, "Property already has an active contract in this period");
}
function acertarImovel(id) {
  const imovel = achar("property", id);
  if (emUso("contract").some((c) => c.property_id === id && c.status === "active")) imovel.status = "rented";
  else if (imovel.status === "rented") imovel.status = "available";
}
const DATAS_ERRADAS = "Invalid data: end_date must be greater than start_date and value must be greater than zero.";

/* ---------- quadros ---------- */
const colunas = (quadro) => db.columns.filter((c) => !quadro || c.board === quadro).sort((a, b) => a.position - b.position || a.id - b.id);
const colunaDoStatus = (status) => colunas("service").find((c) => c.status === status);
const coluna = (id, quadro) => colunas(quadro).find((c) => c.id === Number(id)) ?? falha(404, "Column not found");
const outraColuna = (c) => colunas("service").find((o) => o.status === c.status && o.id !== c.id) ?? falha(409, "Last column of this status");
function porNaColuna(cartao, c) {
  const id = c?.id ?? null;
  if (cartao.column_id !== id) Object.assign(cartao, { column_id: id, position: null });
  if (c?.board === "service") cartao.status = c.status;
}

/* ---------- arquivo e lixeira ---------- */
const NA_ORDEM = (itens) =>
  TIPOS.flatMap((tipo) => [...new Set(itens.filter((i) => i.type === tipo).map((i) => i.id))].map((id) => [tipo, achar(tipo, id) ?? falha(404, "Record not found")]));
function guardar(shelf, itens) {
  const grupos = new Set();
  const imoveis = new Set();
  for (const [tipo, registro] of NA_ORDEM(itens)) {
    if (grupos.has(registro.shelf_group)) continue; // já saiu junto com outro desta mesma escolha
    if (tipo === "note" && shelf === "archive") falha(400, "Notes cannot be archived");
    if (registro.shelf === "archive" && registro.shelf_root && shelf === "trash") {
      grupos.add(registro.shelf_group);
      for (const t of TIPOS) for (const x of db[t]) if (x.shelf_group === registro.shelf_group) Object.assign(x, { shelf, shelved_at: agora() });
      continue;
    }
    if (registro.shelf) falha(404, "Record not found");
    const marca = { shelf, shelved_at: agora(), shelf_group: novoId(), shelf_root: false };
    grupos.add(marca.shelf_group);
    const contratos = tipo === "contract" ? [registro] : emUso("contract").filter((c) => (tipo === "property" ? c.property_id : tipo === "client" ? c.client_id : null) === registro.id);
    for (const c of contratos) {
      if (c.status === "active") imoveis.add(c.property_id);
      Object.assign(c, marca);
    }
    if (tipo === "property") for (const s of emUso("service")) if (s.property_id === registro.id) Object.assign(s, marca);
    Object.assign(registro, marca, { shelf_root: true });
  }
  imoveis.forEach(acertarImovel);
}
function restaurar(itens) {
  const registros = NA_ORDEM(itens);
  if (registros.some(([, r]) => !r.shelf || !r.shelf_root)) falha(404, "Record not found");
  const pendentes = registros.map(([, r]) => r.shelf_group);
  const feitos = new Set();
  const ativos = [];
  const precisa = (tipo, id) => {
    const pai = id && achar(tipo, id);
    if (pai?.shelf_group) pendentes.push(pai.shelf_group);
  };
  while (pendentes.length) {
    const grupo = pendentes.pop();
    if (feitos.has(grupo)) continue;
    feitos.add(grupo);
    for (const tipo of TIPOS) {
      for (const x of db[tipo].filter((r) => r.shelf_group === grupo)) {
        Object.assign(x, { shelf: null, shelved_at: null, shelf_group: null, shelf_root: false });
        if (tipo === "contract") {
          precisa("property", x.property_id);
          precisa("client", x.client_id);
          if (x.status === "active") ativos.push(x);
        } else if (tipo === "service") precisa("property", x.property_id);
        else if (tipo === "note") precisa(x.entity_type, x.entity_id);
      }
    }
  }
  let encerrados = 0;
  for (const c of ativos) {
    if (noMesmoPeriodo(c.property_id, c.start_date, c.end_date, c.id)) {
      c.status = "terminated";
      encerrados++;
    }
    acertarImovel(c.property_id);
  }
  return { ended_contracts: encerrados };
}
function apagar(itens) {
  const registros = itens ? NA_ORDEM(itens) : TIPOS.flatMap((tipo) => db[tipo].filter((r) => r.shelf === "trash" && r.shelf_root).map((r) => [tipo, r]));
  if (registros.some(([, r]) => r.shelf !== "trash" || !r.shelf_root)) falha(404, "Record not found");
  const ids = Object.fromEntries(TIPOS.map((tipo) => [tipo, new Set(registros.filter(([t]) => t === tipo).map(([, r]) => r.id))]));
  for (const c of db.contract) if (ids.property.has(c.property_id) || ids.client.has(c.client_id)) ids.contract.add(c.id);
  for (const s of db.service) if (ids.property.has(s.property_id)) ids.service.add(s.id);
  for (const n of db.note) if (ids[n.entity_type].has(n.entity_id)) ids.note.add(n.id);
  db.payment = db.payment.filter((p) => !ids.contract.has(p.contract_id));
  for (const tipo of TIPOS) db[tipo] = db[tipo].filter((r) => !ids[tipo].has(r.id));
}
function nomeEDetalhe(tipo, r) {
  if (tipo === "property") return [nomes(r).name, r.address];
  if (tipo === "client") return [r.name, r.email ?? ""];
  if (tipo === "contract") return [nomeDo(r.property_id), achar("client", r.client_id).name];
  if (tipo === "service") return [r.name, r.property_id ? nomeDo(r.property_id) : ""];
  const pai = achar(r.entity_type, r.entity_id);
  return [r.content.slice(0, 120), pai ? nomeEDetalhe(r.entity_type, pai)[0] : ""];
}
function guardados(shelf, so) {
  return TIPOS.filter((t) => !so || t === so)
    .flatMap((tipo) => db[tipo].filter((r) => r.shelf === shelf && r.shelf_root).map((r) => {
      const contratos = db.contract.filter((c) => (tipo === "property" ? c.property_id : tipo === "client" ? c.client_id : tipo === "contract" ? c.id : null) === r.id);
      const [name, detail] = nomeEDetalhe(tipo, r);
      return {
        type: tipo, id: r.id, name, detail, shelved_at: r.shelved_at,
        contracts: tipo === "contract" ? 0 : contratos.length,
        services: tipo === "property" ? db.service.filter((s) => s.property_id === r.id).length : 0,
        payments: db.payment.filter((p) => contratos.some((c) => c.id === p.contract_id)).length,
      };
    }))
    .sort((a, b) => b.shelved_at.localeCompare(a.shelved_at) || b.id - a.id);
}

/* ---------- rotas ---------- */
const cartaoNovo = (campos) => ({ id: novoId(), landlord_id: 1, column_id: null, position: null, priority: 1, shelf: null, ...campos, created_at: agora() });
const escolher = (objeto, campos) => Object.fromEntries(campos.map((c) => [c, objeto[c] ?? null]));
const CAMPOS = {
  property: ["address", "cep", "kind", "status", "condominium", "extra_data"],
  client: ["name", "cpf", "email", "phone"],
  contract: ["property_id", "client_id", "value", "start_date", "end_date", "status", "extra_data"],
  service: ["property_id", "name", "description", "value", "due_date"],
};
const FILTROS = {
  property: ["status", "kind"], client: ["cpf"], contract: ["status", "property_id", "client_id"], service: ["status", "property_id"],
};

/** Confere e devolve os campos prontos para gravar. `atual` é o registro que está sendo editado, ou undefined. */
function conferir(tipo, corpo, atual) {
  const campos = { ...escolher(corpo, CAMPOS[tipo]), priority: corpo.priority ?? 1 };
  if (tipo === "property") campos.condominium = campos.condominium?.trim().replace(/\s+/g, " ") || null;
  if (tipo === "client") {
    const dono = db.client.find((c) => c.cpf === campos.cpf && c.id !== atual?.id);
    if (dono) falha(409, dono.shelf === "archive" ? "CPF belongs to an archived client" : dono.shelf ? "CPF belongs to a client in the trash" : "CPF already registered for this landlord");
  }
  if (campos.property_id && !emUso("property").some((p) => p.id === campos.property_id)) falha(404, "not exist this property id");
  if (tipo === "contract") {
    if (!emUso("client").some((c) => c.id === campos.client_id)) falha(404, "not exist this client id");
    if (campos.end_date <= campos.start_date || !(campos.value > 0)) falha(400, DATAS_ERRADAS);
    if (campos.status === "active") conferirAtivo(campos.property_id, campos.start_date, campos.end_date, atual?.id);
  }
  if (tipo === "service") Object.assign(campos, { description: campos.description ?? "", value: campos.value ?? 0 });
  return campos;
}

function cadastro(tipo, [, acao, detalhe, id, , status], metodo, corpo, busca) {
  if (acao === "register") {
    const registro = cartaoNovo(conferir(tipo, corpo));
    if (tipo === "service") porNaColuna(registro, corpo.column_id ? coluna(corpo.column_id, "service") : colunaDoStatus(corpo.status ?? "pending"));
    db[tipo].push(registro);
    if (tipo === "contract" && registro.status === "active") acertarImovel(registro.property_id);
    return mostrar(tipo, registro);
  }
  if (acao === "renew") {
    const antigo = pegar(tipo, detalhe);
    if (!["active", "expired"].includes(antigo.status)) falha(400, "Only an active or expired contract can be renewed");
    if (corpo.end_date <= antigo.end_date || !(corpo.value > 0)) falha(400, DATAS_ERRADAS);
    conferirAtivo(antigo.property_id, antigo.end_date, corpo.end_date, antigo.id);
    if (antigo.end_date.slice(0, 10) < hoje()) antigo.status = "expired";
    const novo = cartaoNovo({ ...escolher(antigo, CAMPOS.contract), priority: antigo.priority, column_id: antigo.column_id, value: corpo.value, start_date: antigo.end_date, end_date: corpo.end_date, status: "active" });
    db.contract.push(novo);
    acertarImovel(novo.property_id);
    return mostrar(tipo, novo);
  }
  if (acao === "delete") {
    guardar("trash", [{ type: tipo, id: pegar(tipo, detalhe).id }]);
    return undefined;
  }
  if (acao === "update") {
    const registro = pegar(tipo, id);
    const antes = { imovel: registro.property_id, status: registro.status };
    if (metodo === "PATCH") {
      if (tipo === "contract" && corpo.status === "active") conferirAtivo(registro.property_id, registro.start_date, registro.end_date, registro.id);
      if (tipo === "service") corpo.status !== registro.status && porNaColuna(registro, colunaDoStatus(corpo.status));
      else registro.status = corpo.status;
    } else {
      Object.assign(registro, conferir(tipo, corpo, registro));
      if (tipo === "service" && (corpo.column_id || corpo.status !== registro.status)) porNaColuna(registro, corpo.column_id ? coluna(corpo.column_id, "service") : colunaDoStatus(corpo.status));
    }
    if (tipo === "contract" && [antes.status, registro.status].includes("active")) new Set([antes.imovel, registro.property_id]).forEach(acertarImovel);
    return mostrar(tipo, registro);
  }
  if (detalhe === "id") return mostrar(tipo, pegar(tipo, id));
  let lista = busca.get("include_archived") === "true" ? foraDaLixeira(tipo) : emUso(tipo);
  if (detalhe === "status") lista = lista.filter((r) => r.status === id);
  if (detalhe === "property") lista = lista.filter((r) => r.property_id === Number(id) && (!status || r.status === status));
  for (const filtro of FILTROS[tipo]) if (busca.get(filtro)) lista = lista.filter((r) => String(r[filtro]) === busca.get(filtro));
  const texto = (busca.get("name") ?? busca.get("address") ?? "").toLowerCase();
  if (texto) lista = lista.filter((r) => (r.name ?? r.address).toLowerCase().includes(texto));
  return pagina(lista.map((r) => mostrar(tipo, r)), busca);
}

function quadro([, alvo, id, extra], metodo, corpo, busca) {
  if (alvo !== "columns") {
    if (extra === undefined) {
      const c = corpo.column_id != null ? coluna(corpo.column_id, alvo) : null;
      for (const cartao of corpo.ids.map((n) => emUso(alvo).find((r) => r.id === n) ?? falha(404, "Record not found"))) {
        if (c) porNaColuna(cartao, c);
        if (corpo.priority != null) cartao.priority = corpo.priority;
      }
      return undefined;
    }
    if (corpo.column_id == null && alvo === "service") falha(400, "A service needs a column");
    const cartao = pegar(alvo, extra);
    porNaColuna(cartao, corpo.column_id != null ? coluna(corpo.column_id, alvo) : null);
    corpo.order?.forEach((n, i) => {
      const outro = emUso(alvo).find((r) => r.id === n && r.column_id === cartao.column_id);
      if (outro) outro.position = i;
    });
    return escolher(cartao, ["id", "column_id", "position", "priority", "shelf"]);
  }
  if (metodo === "GET") return colunas(id === "all" ? null : (busca.get("board") ?? "service"));
  if (id === undefined) {
    const nome = corpo.board ?? "service";
    const lista = colunas(nome);
    if (lista.length >= 20) falha(409, "Too many columns");
    const status = nome === "service" ? (corpo.status ?? "in_progress") : null;
    // entra antes de Concluído e Cancelado, que costumam ficar no fim
    const fim = ["completed", "cancelled"];
    const achou = lista.findIndex((c) => fim.includes(c.status));
    const lugar = fim.includes(status) || achou < 0 ? lista.length : achou;
    lista.forEach((c, i) => (c.position = i < lugar ? i : i + 1));
    const nova = { id: novoId(), board: nome, name: corpo.name.trim(), status, position: lugar };
    db.columns.push(nova);
    return nova;
  }
  if (id === "order") {
    corpo.ids.forEach((n, i) => (coluna(n, corpo.board ?? "service").position = i));
    return colunas(corpo.board ?? "service");
  }
  const c = coluna(id);
  const cartoes = db[c.board].filter((r) => r.column_id === c.id);
  if (extra === "sort") return void cartoes.forEach((r) => (r.position = null));
  if (metodo === "DELETE") {
    // os cartões não se perdem: os de serviço vão para outra coluna do mesmo status, os outros ficam sem coluna
    const destino = c.board === "service" ? outraColuna(c).id : null;
    cartoes.forEach((r) => Object.assign(r, { column_id: destino, position: null }));
    db.columns = db.columns.filter((o) => o.id !== c.id);
    return undefined;
  }
  if (c.board === "service" && corpo.status && corpo.status !== c.status) {
    outraColuna(c);
    c.status = corpo.status;
    cartoes.forEach((r) => (r.status = corpo.status));
  }
  c.name = corpo.name.trim();
  return c;
}

function pagamento([, acao, id], metodo, corpo, busca) {
  const criarPagamento = (contrato, mes, pago, valor) => {
    if (!vencimento(contrato, mes)) falha(400, "Contract has no rent in this month");
    if (db.payment.some((p) => p.contract_id === contrato.id && p.month === mes)) return null;
    const extra = somaEncargos(contrato);
    const total = valor || contrato.value + extra;
    const novo = { id: novoId(), contract_id: contrato.id, month: mes, amount: total, charges: Math.min(extra, total), paid_at: pago };
    db.payment.push(novo);
    return novo;
  };
  if (acao === "register" && id === "many") return corpo.rents.map((r) => criarPagamento(pegar("contract", r.contract_id), mesDe(r.month), hoje())).filter(Boolean);
  if (acao === "register") {
    const contrato = pegar("contract", corpo.contract_id);
    if ((corpo.paid_at ?? "") > hoje()) falha(400, "paid_at cannot be in the future");
    return criarPagamento(contrato, mesDe(corpo.month), corpo.paid_at ?? hoje(), corpo.amount) ?? falha(409, "Rent already received in this month");
  }
  if (acao === "get") {
    const so = Number(busca.get("contract_id"));
    return pagina(db.payment.filter((p) => achar("contract", p.contract_id).shelf !== "trash" && (!so || p.contract_id === so)).sort((a, b) => b.month.localeCompare(a.month) || b.id - a.id), busca);
  }
  const ids = acao === "undo" ? corpo.ids : [Number(id)];
  if (!ids.every((n) => db.payment.some((p) => p.id === n))) falha(404, "Payment not found");
  db.payment = db.payment.filter((p) => !ids.includes(p.id));
  return undefined;
}

function nota([, acao, detalhe, id, dono], corpo, busca) {
  // a nota some junto com o registro dela quando ele é guardado, e volta com ele
  const visiveis = emUso("note").filter((n) => !achar(n.entity_type, n.entity_id)?.shelf);
  const uma = (n) => visiveis.find((x) => x.id === Number(n)) ?? falha(404, "Note not found");
  if (acao === "register") {
    pegar(corpo.entity_type, corpo.entity_id);
    const nova = { id: novoId(), landlord_id: 1, entity_type: corpo.entity_type, entity_id: corpo.entity_id, content: corpo.content.trim(), shelf: null, created_at: agora() };
    db.note.push(nova);
    return mostrar("note", nova);
  }
  if (acao === "update") return mostrar("note", Object.assign(uma(id), { content: corpo.content.trim() }));
  if (acao === "delete") return guardar("trash", [{ type: "note", id: uma(detalhe).id }]);
  if (detalhe === "id") return mostrar("note", uma(id));
  if (detalhe === "entity") return pagina(visiveis.filter((n) => n.entity_type === id && n.entity_id === Number(dono)).map((n) => mostrar("note", n)), busca);
  const tipo = busca.get("entity_type");
  const de = Number(busca.get("entity_id"));
  const texto = (busca.get("search") ?? "").toLowerCase();
  const lista = visiveis.filter((n) => (!tipo || n.entity_type === tipo) && (!de || n.entity_id === de) && n.content.toLowerCase().includes(texto));
  return pagina(lista.sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id).map((n) => mostrar("note", n)), busca);
}

function conta([, acao], corpo) {
  if (acao === "me") return db.dono;
  if (acao === "preferences") {
    db.dono.preferences = { ...db.dono.preferences, [corpo.page]: corpo.blocks };
    return db.dono;
  }
  if (acao === "signups") {
    // quem pede isto é a tela de entrar
    avisar("Na demonstração, qualquer e-mail e senha entram.");
    return { open: false };
  }
  if (acao === "login") return { access_token: TOKEN, token_type: "bearer" };
  return falha(400, "Na demonstração, a conta não muda.");
}

/* ---------- dados do começo ---------- */
// endereço, tipo, cliente, aluguel, dia de vencimento, dias até o contrato acabar, meses sem pagar, condomínio, dados do imóvel, encargos do contrato
const ALUGADOS = [
  ["Rua Barão de Jundiaí, 282", "house", "Mariana Alves", 1900, 5, 340, 0, null, {}, { iptu: 110, iptu_quem: "junto" }],
  ["Av. Jundiaí, 717", "house", "Rafael Lima", 2400, 10, 230, 2, null, {}, { iptu: 145, iptu_quem: "dono" }],
  ["Rua do Rosário, 919", "commercial_unit", "Studio Castro", 2100, 10, 250, 0, "Centro Empresarial Rosário", { numero: "12" }, { iptu: 90, iptu_quem: "inquilino", condominio: 380, condominio_quem: "inquilino" }],
  ["Rua Bela Vista, 1971", "apartment", "Carlos Pereira", 1400, 15, 12, 1, "Edifício Bela Vista", { numero: "31", bloco: "A" }, { iptu: 60, iptu_quem: "junto", condominio: 420, condominio_quem: "junto" }],
  ["Rua Bela Vista, 1971", "apartment", "Beatriz Rocha", 1350, 15, 300, 0, "Edifício Bela Vista", { numero: "42", bloco: "A" }, { iptu: 60, iptu_quem: "dono", condominio: 420, condominio_quem: "inquilino" }],
  ["Rua Senador Fonseca, 365", "commercial_unit", "Tiago Ramos", 2100, 28, 180, 0, null, {}, {}],
  ["Av. Nove de Julho, 1023", "warehouse", "Oficina Nunes", 3200, 30, 385, 0, null, { area_m2: 420 }, { iptu: 230, iptu_quem: "inquilino", indice_reajuste: "IPCA" }],
];
const EMPRESAS = ["Studio Castro", "Oficina Nunes"]; // pagam com CNPJ
const VAGOS = [["Rua Marechal Deodoro, 1252", "house", null, {}], ["Rua Bela Vista, 1971", "apartment", "Edifício Bela Vista", { numero: "53", bloco: "B" }]];
const SERVICOS = [
  [5, "Vazamento na cozinha", 600, "pending", 3], [1, "Pintura da fachada", 1500, "in_progress", 1],
  [3, "Troca de fechadura", 180, "pending", 0], [0, "Revisão elétrica", 450, "completed", 1],
];
const COLUNAS = {
  service: [["Pendente", "pending"], ["Aguardando orçamento", "pending"], ["Em andamento", "in_progress"], ["Concluído", "completed"], ["Cancelado", "cancelled"]],
  property: [["Tudo certo"], ["Precisa de atenção"], ["Em obra"]],
  client: [["Em dia"], ["Acompanhar"], ["Interessados"]],
  contract: [["Em dia"], ["A renovar"], ["Em negociação"]],
};

function criar() {
  const dia = hoje();
  const criadoHa = (dias) => somaDias(dia, -dias) + "T12:00:00";
  db = {
    ultimoId: 0, columns: [], property: [], client: [], contract: [], service: [], note: [], payment: [],
    dono: { id: 1, name: "Helena Prado", email: "helena@example.com", preferences: null, created_at: criadoHa(300) },
  };
  for (const [board, lista] of Object.entries(COLUNAS)) lista.forEach(([name, status = null], position) => db.columns.push({ id: novoId(), board, name, status, position }));
  const imovel = (address, kind, status, condominium, dados) => {
    const novo = { ...cartaoNovo({ address: `${address} - Centro, Jundiaí/SP`, cep: "13201000", kind, status, condominium, extra_data: Object.keys(dados).length ? dados : null }), created_at: criadoHa(300) };
    db.property.push(novo);
    return novo;
  };
  ALUGADOS.forEach(([endereco, tipo, nome, valor, vence, faltam, semPagar, condominio, dados, custos], i) => {
    const casa = imovel(endereco, tipo, "rented", condominio, dados);
    const cliente = { ...cartaoNovo({ name: nome, cpf: String((EMPRESAS.includes(nome) ? 1e13 : 1e10) + i), email: null, phone: "11900000000" }), created_at: criadoHa(300) };
    const fim = somaDias(dia, faltam);
    const contrato = {
      ...cartaoNovo({ property_id: casa.id, client_id: cliente.id, value: valor, start_date: somaDias(fim, -730) + "T00:00:00", end_date: fim + "T00:00:00", status: "active", extra_data: { dia_vencimento: vence, ...custos } }),
      created_at: criadoHa(300),
    };
    db.client.push(cliente);
    db.contract.push(contrato);
    const vencidos = [];
    for (let mes = primeiroMes(contrato); mes <= dia; mes = proximoMes(mes)) {
      const data = vencimento(contrato, mes);
      if (data && data <= dia) vencidos.push([mes, data]);
    }
    const extra = somaEncargos(contrato);
    for (const [mes, data] of vencidos.slice(0, vencidos.length - semPagar)) db.payment.push({ id: novoId(), contract_id: contrato.id, month: mes, amount: valor + extra, charges: extra, paid_at: data });
  });
  for (const [endereco, tipo, condominio, dados] of VAGOS) imovel(endereco, tipo, "available", condominio, dados);
  for (const [i, name, value, status, priority] of SERVICOS) db.service.push(cartaoNovo({ property_id: db.property[i].id, name, description: "Exemplo", value, status, column_id: colunaDoStatus(status).id, priority, due_date: null }));
  db.service.push(cartaoNovo({ property_id: null, name: "Renovar o seguro dos imóveis", description: "Pedir proposta a duas corretoras", value: 0, status: "pending", column_id: colunas("service")[1].id, priority: 2, due_date: somaDias(dia, 6) }));
}

ligar({
  sessao: { loctis_token: TOKEN },
  criar,
  caminho: (url) => (url.hostname === HOST_API ? url.pathname : null),
  responder({ partes, metodo, corpo, busca }) {
    const mes = mesDe(busca.get("month") ?? hoje());
    switch (partes[0]) {
      case "auth": return conta(partes, corpo);
      case "property": case "client": case "contract": case "service": return cadastro(partes[0], partes, metodo, corpo, busca);
      case "board": return quadro(partes, metodo, corpo, busca);
      case "payment": return pagamento(partes, metodo, corpo, busca);
      case "note": return nota(partes, corpo, busca);
      case "tax": return impostos(mes);
      case "shelf":
        if (metodo === "GET") return pagina(guardados(busca.get("shelf"), busca.get("type")), busca);
        if (partes[1] === "restore") return restaurar(corpo.items);
        if (partes[1]) return apagar(metodo === "DELETE" ? null : corpo.items);
        return guardar(corpo.shelf, corpo.items);
      case "dashboard": {
        if (!partes[1]) return painel(mes);
        if (partes[1] === "property" || partes[1] === "client") return aluguelRecente((c) => c[partes[1] + "_id"] === pegar(partes[1], partes[2]).id);
        const lista = [];
        const fim = mesDe(busca.get("end"));
        for (let m = mesDe(busca.get("start")); m <= fim && lista.length < 36; m = proximoMes(m)) lista.push(m);
        return lista.flatMap((m) => contratosQueContam().map((c) => aluguel(c, m)).filter(Boolean));
      }
      case "excel": return falha(400, "A planilha do Excel só funciona no sistema real, não na demonstração.");
    }
    return falha(404, "Isto não funciona na demonstração.");
  },
});

})();
