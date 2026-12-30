(() => {
const NOME = "nippon";
const VERSAO = "2d07ce2e";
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

/* Nippon Detail: responde como a API em FastAPI do repositório Nippon-System. Nenhum cliente daqui existe. */

const TABELAS = { client: "client_id", vehicle: "vehicle_id", service: "service_id", material: "material_id", expense: "expense_id" };
const NAO_ACHOU = {
  client: "Cliente não encontrado.", vehicle: "Veículo não encontrado.", service: "Serviço não encontrado.",
  material: "Material não encontrado.", expense: "Despesa não encontrada.",
};
const meiaNoite = (dia) => (dia ? dia.slice(0, 10) + "T00:00:00" : null);

function guardar(tabela, registro) {
  const id = (db.ultimo[tabela] = (db.ultimo[tabela] || 0) + 1);
  const novo = { [TABELAS[tabela]]: id, ...registro };
  db[tabela].push(novo);
  return novo;
}
const achar = (tabela, id) => db[tabela].find((r) => r[TABELAS[tabela]] === Number(id)) || falha(404, NAO_ACHOU[tabela]);
const apagar = (tabela, teste) => (db[tabela] = db[tabela].filter((r) => !teste(r)));

function criarNippon() {
  const sorte = sorteio(11);
  db = { ultimo: {}, client: [], vehicle: [], service: [], material: [], expense: [] };
  const dia = (n) => meiaNoite(somaDias(hoje(), n));

  const pessoas = ["Marina Queiroz", "André Tavares", "Paula Siqueira", "Rogério Pinho", "Camila Dutra", "Fábio Nogueira", "Letícia Amaral", "Sérgio Bastos", "Vanessa Prado", "Igor Mendonça", "Daniela Reis", "Hugo Falcão"];
  pessoas.forEach((nome, i) => {
    const usuario = nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(" ", ".");
    guardar("client", {
      name: nome, cpf: `000.000.0${String(i + 10)}-00`, cep: "13200-000", address: `Rua Exemplo, ${35 + i * 14}`,
      email: `${usuario}@exemplo.com`, tel: `(11) 90000-${3001 + i}`, created: dia(-170 + i * 13), expired: i === 7,
    });
  });

  const carros = [
    [1, "Honda Civic Touring"], [2, "VW Golf GTI"], [3, "Toyota Corolla Altis"], [4, "BMW 320i M Sport"], [5, "Jeep Compass"], [6, "Chevrolet Opala SS"],
    [7, "Fiat Pulse Abarth"], [8, "Ford Ka"], [9, "Hyundai HB20"], [10, "Kawasaki Ninja 400", "Moto"], [11, "Audi A3 Sedan"], [12, "Toyota Hilux SRX"], [2, "Honda CB 500F", "Moto"], [4, "Mini Cooper S"],
  ];
  carros.forEach(([client_id, model, kind = "Carro"], i) => {
    const letras = "ABCDEFGHJKLMNP"[i];
    guardar("vehicle", { client_id, model, kind, plate: i % 3 ? `DE${letras}${i % 10}A${10 + i}` : `DE${letras}-${1200 + i * 37}`, created: dia(-168 + i * 11), active: client_id !== 8 });
  });

  // título, categoria, valor e o que foi combinado, iguais aos do catálogo do painel
  const catalogo = [
    ["Lavagem Simples", 60, "Lavagem externa e aspiração."], ["Lavagem Detalhada", 150, "Rodas, caixas de roda e acabamentos com pincel."],
    ["Higienização Interna", 200, "Bancos, teto e carpetes."], ["Revitalização de Faróis", 150, "Lixamento e verniz nos dois faróis."],
    ["Polimento Comercial", 600, "Correção leve e proteção."], ["Vitrificação", 800, "Aplicação em uma camada, com cura na loja."],
    ["Polimento Técnico", 1500, "Correção em três etapas, com medição da pintura."], ["Lavagem de Motor", 150, "Limpeza a seco e proteção das borrachas."],
  ];
  const servico = (veiculo, tipo, entrega, finish) => {
    const [title, value, desc] = catalogo[tipo];
    guardar("service", { vehicle_id: veiculo.vehicle_id, client_id: veiculo.client_id, title, desc, date_release: dia(entrega), created: dia(entrega - 2), kind: "Estética", finish, value });
  };
  for (let atras = 172; atras > 1; atras -= sorte.inteiro(1, 3)) servico(sorte.um(db.vehicle), sorte.um([0, 1, 1, 2, 3, 4, 4, 5, 6, 7]), -atras, true);
  [[3, 6, 0], [0, 1, 0], [10, 5, 1], [4, 2, 2], [11, 4, 3], [5, 6, 5], [8, 3, 6], [12, 1, 8]].forEach(([v, t, d]) => servico(db.vehicle[v], t, d, false));

  [["Shampoo automotivo 5 L", "Marca Exemplo", 6, 48, 300], ["Vitrificador 50 ml", "Marca Exemplo", 3, 190, 420], ["Boina de lã 5 pol.", "Marca Exemplo", 8, 42, null], ["Composto polidor", "Marca Exemplo", 4, 96, 260], ["Pano de microfibra", "Marca Exemplo", 40, 6.5, null], ["Selante de rodas", "Marca Exemplo", 0, 74, 180]]
    .forEach(([name, mark, quantity, value, validade]) => guardar("material", { name, mark, quantity, value, total_value: quantity * value, date_available: validade && dia(validade), expired: false, available: quantity > 0 }));

  for (let mes = 5; mes >= 0; mes--) {
    const base = new Date();
    const data = (d) => diaDe(new Date(base.getFullYear(), base.getMonth() - mes, d, 12));
    [["Aluguel", 1800, 5], ["Energia", sorte.inteiro(280, 390), 10], ["Água", sorte.inteiro(170, 260), 12], ["Produtos de limpeza", sorte.inteiro(220, 540), 18]].forEach(([name, value, d]) => {
      if (data(d) <= hoje()) guardar("expense", { name, value, date: meiaNoite(data(d)), origin: name.startsWith("Produtos") ? "automatica" : "manual" });
    });
  }
}

function repetido(tabela, campo, valor, id, mensagem) {
  if (valor && db[tabela].some((r) => r[campo] === valor && r[TABELAS[tabela]] !== id)) falha(409, mensagem);
}
function conferirCliente(c, id) {
  const quem = id ? "outro cliente cadastrado" : "um cliente cadastrado";
  repetido("client", "cpf", c.cpf, id, `Já existe ${quem} com esse CPF.`);
  repetido("client", "email", c.email, id, `Já existe ${quem} com esse e-mail.`);
}
const conferirPlaca = (v, id) => repetido("vehicle", "plate", v.plate, id, `Já existe ${id ? "outro" : "um"} veículo cadastrado com essa placa.`);

function responderNippon({ partes: [tabela, acao, a, b], metodo, corpo }) {
  if (tabela === "auth") return { access_token: "demonstracao" };
  if (tabela === "services") tabela = "service";
  if (!TABELAS[tabela]) falha(404, "Não disponível na demonstração.");

  if (acao === "get") {
    if (!db[tabela].length) falha(404, "Nada cadastrado ainda.");
    return tabela === "service" ? { message: db.service } : db[tabela];
  }

  if (acao === "register") {
    const criado = { created: diaDe(new Date()) + "T" + new Date().toTimeString().slice(0, 8) };
    if (tabela === "client") {
      conferirCliente(corpo);
      return guardar("client", { ...corpo, ...criado, expired: false });
    }
    if (tabela === "vehicle") {
      achar("client", corpo.client_id);
      conferirPlaca(corpo);
      return guardar("vehicle", { ...corpo, ...criado, active: true });
    }
    if (tabela === "service") {
      if (achar("vehicle", corpo.vehicle_id).client_id !== corpo.client_id) falha(404, "Esse veículo não pertence ao cliente selecionado.");
      return guardar("service", { ...corpo, ...criado, date_release: meiaNoite(corpo.date_release), finish: false });
    }
    if (tabela === "material") return guardar("material", { ...corpo, date_available: meiaNoite(corpo.date_available), total_value: corpo.quantity * corpo.value });
    return guardar("expense", { ...corpo, date: meiaNoite(corpo.date), origin: "manual" });
  }

  if (acao === "delete") {
    const id = Number(a);
    achar(tabela, id);
    if (tabela === "client") {
      apagar("service", (s) => s.client_id === id);
      apagar("vehicle", (v) => v.client_id === id);
    }
    if (tabela === "vehicle") apagar("service", (s) => s.vehicle_id === id);
    apagar(tabela, (r) => r[TABELAS[tabela]] === id);
    return { message: "Apagado." };
  }

  if (metodo === "PUT") {
    const registro = achar(tabela, a);
    if (tabela === "client") conferirCliente(corpo, registro.client_id);
    if (tabela === "vehicle") conferirPlaca(corpo, registro.vehicle_id);
    for (const campo of ["date", "date_release", "date_available"]) if (campo in corpo) corpo[campo] = meiaNoite(corpo[campo]);
    Object.assign(registro, corpo);
    if (tabela === "material") registro.total_value = registro.quantity * registro.value;
    return registro;
  }

  // PATCH /tabela/update/campo/id
  const registro = achar(tabela, b);
  if (a === "stock") {
    const chegou = corpo.quantity - registro.quantity;
    registro.quantity = corpo.quantity;
    registro.total_value = registro.quantity * registro.value;
    // estoque que aumenta é compra: vira despesa sozinha, como no sistema real
    if (chegou > 0) guardar("expense", { name: registro.name, value: chegou * registro.value, date: meiaNoite(hoje()), origin: "automatica" });
    return registro;
  }
  Object.assign(registro, corpo);
  const encerrar = (teste) => db.service.filter(teste).forEach((s) => (s.finish = true));
  if (a === "expired" && registro.expired) {
    db.vehicle.filter((v) => v.client_id === registro.client_id).forEach((v) => (v.active = false));
    encerrar((s) => s.client_id === registro.client_id);
  }
  if (a === "active" && !registro.active) encerrar((s) => s.vehicle_id === registro.vehicle_id);
  return registro;
}

ligar({
  sessao: { nippon_token: "demonstracao", nippon_username: "Demonstração" },
  caminho: (url) => (url.hostname === "nippon-detail-production.up.railway.app" ? url.pathname : null),
  criar: criarNippon,
  responder: responderNippon,
});

})();
