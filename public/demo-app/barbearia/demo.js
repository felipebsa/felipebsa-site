(() => {
const NOME = "barbearia";
const VERSAO = "afb0a8b4";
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

/* Quinta Navalha: responde como a API do repositório barbershop-booking. Clientes, telefones e reservas são inventados. */

delete window.PushManager; // os avisos no celular precisam de um servidor, então o painel nem oferece

const Z = "-03:00";
const MIN = 6e4;
const DAY = 864e5;
const HORIZON = 13;
const iso = (ms) => new Date(ms - 180 * MIN).toISOString().slice(0, 19) + Z;
const at = (day, time) => Date.parse(`${day}T${time.slice(0, 5)}:00${Z}`);
const plus = (day, n) => new Date(Date.parse(day + "T12:00:00Z") + n * DAY).toISOString().slice(0, 10);
const weekday = (day) => ((new Date(day + "T12:00:00Z")).getUTCDay() + 6) % 7;
const monday = (day) => plus(day, -weekday(day));
const dayOf = (ms) => iso(ms).slice(0, 10);
const today = () => dayOf(Date.now());
const err = (status, detail) => {
  throw { status: status, detail };
};
const isOff = (day) => db.off.some((o) => o.start_date <= day && day <= o.end_date);
const hoursOf = (day) => isOff(day) ? null : db.special[day] || (db.days[weekday(day)].works ? db.days[weekday(day)] : null);
function periods(day, h) {
  const out = [], step = db.slot_minutes * MIN, end = at(day, h.closes);
  const a = h.lunch_start && at(day, h.lunch_start), b = h.lunch_start && at(day, h.lunch_end);
  for (let c = at(day, h.opens); c + step <= end; ) {
    if (a && c < b && c + step > a) {
      c = b;
      continue;
    }
    out.push([c, c + step]);
    c += step;
  }
  return out;
}
const insert = (s, e, kind) => !db.slots.some((x) => s < x.e && e > x.s) && !!db.slots.push({ s, e, kind, r: null });
function planned(first) {
  const out = [];
  for (let i = 0; i < HORIZON * 7; i++) {
    const day = plus(first, i), h = hoursOf(day);
    if (h) out.push(...periods(day, h));
  }
  return out;
}
function sync(from = Date.now(), first = today()) {
  const want = planned(first).filter(([s]) => s > from), keys = new Set(want.map(String));
  db.slots = db.slots.filter((x) => x.r || x.kind !== "rule" || x.s <= from || keys.has(String([x.s, x.e])));
  const have = new Set(db.slots.map((x) => x.s));
  want.forEach(([s, e]) => have.has(s) || insert(s, e, "rule"));
  db.slots.sort((x, y) => x.s - y.s);
}
const run = (start, count) => {
  const i = db.slots.findIndex((x) => x.s === start), g = db.slots.slice(i, i + count);
  return i >= 0 && g.length === count && g.every((x, k) => !x.r && x.kind !== "closed" && (!k || x.s === g[k - 1].e)) ? g : null;
};
function attach(slots, sv, extra) {
  const code = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  db.res[code] = { code, nickname: null, phone: null, services: [sv.name], price_cents: sv.price_cents, s: slots[0].s, e: slots.at(-1).e, regular_id: null, sent: false, ...extra };
  slots.forEach((x) => x.r = code);
  return db.res[code];
}
const mine = (r) => db.slots.filter((x) => x.r === r.code);
const free = (r, status) => {
  mine(r).forEach((x) => x.r = null);
  r.status = status;
};
function fill(regular) {
  const sv = db.services.find((s) => s.id === regular.service_id), skipped = [];
  for (; regular.next < plus(today(), HORIZON * 7); regular.next = plus(regular.next, 7 * regular.every_weeks)) {
    const g = run(at(regular.next, regular.starts), sv.slots);
    g ? attach(g, sv, { status: "confirmed", nickname: regular.nickname, phone: regular.phone, regular_id: regular.id }) : skipped.push(regular.next);
  }
  regular.skipped.push(...skipped);
  return skipped;
}
const outside = () => {
  const p = planned(today());
  return Object.values(db.res).filter((r) => r.status === "confirmed" && r.s > Date.now() && !p.some(([s, e]) => s <= r.s && r.s < e));
};
const news = (before) => outside().filter((r) => !before.includes(r.code)).map((r) => ({ code: r.code, nickname: r.nickname, phone: r.phone, start: iso(r.s) })).sort((a, b) => a.start.localeCompare(b.start));
const clear = (a, b) => db.slots = db.slots.filter((x) => x.r || x.s <= Date.now() || x.s < at(a, "00:00") || x.s >= at(b, "00:00") + DAY);
function dropOff(a, b) {
  db.off = db.off.flatMap((o) => o.start_date > b || o.end_date < a ? [o] : [
    ...o.start_date < a ? [{ id: db.id++, start_date: o.start_date, end_date: plus(a, -1) }] : [],
    ...o.end_date > b ? [{ id: db.id++, start_date: plus(b, 1), end_date: o.end_date }] : []
  ]);
}
function check(h, name = "") {
  if (h.closes <= h.opens) err(422, name + "O fim precisa ser depois do começo.");
  if (h.lunch_start && h.lunch_end <= h.lunch_start) err(422, name + "O almoço precisa terminar depois de começar.");
  if (!periods(today(), h).length) err(422, name + "Não cabe nenhum horário. Confira o começo, o fim e o almoço.");
}
function setSlot(b) {
  const s = Date.parse(b.start), i = db.slots.findIndex((x) => x.s === s), x = db.slots[i];
  if (s <= Date.now()) err(409, "Esse horário já passou.");
  if (b.open) {
    if (x?.kind === "closed") db.slots.splice(i, 1);
    else if (!insert(s, s + db.slot_minutes * MIN, "extra")) err(409, "Já existe outro horário nesse intervalo.");
  } else if (!x || x.r) err(409, "Esse horário tem reserva. Cancele a reserva antes de fechar.");
  else if (x.kind === "extra") db.slots.splice(i, 1);
  else x.kind = "closed";
  sync();
}
function seed() {
  let n = 7;
  const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
  const names = ["Dudu", "Marcão", "Bia", "Rafa", "Neto", "Juninho", "Caio", "Beto", "Tico", "Seu Zé"];
  db = {
    id: 10,
    slot_minutes: 60, // de hora em hora, para a agenda da demonstração ficar mais limpa (pedido do Felipe)
    weeks_visible: 4,
    slots: [],
    res: {},
    off: [],
    special: {},
    regulars: [],
    days: Array.from({ length: 7 }, (_, d) => ({ weekday: d, works: d < 6, opens: "08:00", closes: "20:00", lunch_start: "13:00", lunch_end: "14:00" })),
    services: [{ id: 1, name: "Corte", price_cents: 3500, slots: 1, active: true }, { id: 2, name: "Barba", price_cents: 2500, slots: 1, active: true }, { id: 3, name: "Corte com luzes", price_cents: 9e3, slots: 2, active: true }]
  };
  let who;
  const phones = names.map((_, i) => `551190000400${i}`); // números que não existem
  sync(0, plus(monday(today()), -7));
  for (let i = 0; i < 20; i++) rnd();
  for (const slot of db.slots) {
    const ahead = (slot.s - Date.now()) / DAY;
    if (rnd() < (ahead < 1.5 ? 0.6 : ahead < 7 ? 0.35 : ahead < 21 ? 0.1 : 0)) attach([slot], db.services[rnd() < 0.7 ? 0 : 1], { status: "confirmed", nickname: names[(who = Math.floor(rnd() * 10))], phone: rnd() < 0.8 ? phones[who] : null });
  }
  Object.values(db.res).filter((r) => r.e < Date.now() - DAY).slice(3, 4).forEach((r) => r.status = "no_show");
  const spot = db.slots.find((x) => !x.r && x.s > Date.now() + DAY);
  const regular = { id: db.id++, nickname: "Léo", phone: null, service_id: 1, starts: iso(spot.s).slice(11, 16), every_weeks: 1, next: dayOf(spot.s), skipped: [] };
  db.regulars.push(regular);
  fill(regular);
}
const pub = (r) => ({
  code: r.code,
  status: r.status,
  nickname: r.nickname,
  service_name: r.services.join(" + "),
  price_cents: r.price_cents,
  start: iso(r.s),
  end: iso(r.e),
  seconds_left: r.x ? Math.max(0, Math.floor((r.x - Date.now()) / 1e3)) : null,
  pix_code: null,
  pix_qr: null,
  can_cancel: r.status === "confirmed" && r.s > Date.now()
});
const own = (r) => ({ ...pub(r), phone: r.phone, services: r.services, paid: false, due_cents: r.price_cents, regular_id: r.regular_id, missed: r.phone ? Object.values(db.res).filter((x) => x.status === "no_show" && x.phone === r.phone && x.nickname === r.nickname).length : 0 });
const flat = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const phone = (t) => {
  if (!t) return null;
  const d = t.replace(/\D/g, "").replace(/^0+/, "").replace(/^55(?=\d{10,11}$)/, "");
  return /^\d{10,11}$/.test(d) ? "55" + d : err(422, "Confira o WhatsApp: precisa do DDD e do número.");
};
function handle({ caminho: p, partes: k, metodo: method, corpo: b, busca }) {
  const start = busca.get("start");
  Object.values(db.res).forEach((r) => r.status === "held" && r.x <= Date.now() && free(r, "expired"));
  if (p === "/config") return { services: db.services.filter((s) => s.active), slot_minutes: db.slot_minutes, hold_minutes: 2, pix_minutes: 5, payment: "none" };
  if (p === "/week") {
    const limit = at(plus(today(), db.weeks_visible * 7), "00:00"), up = db.slots.filter((x) => x.s >= Date.now() + 30 * MIN && x.s < limit && x.kind !== "closed"), nf = up.find((x) => !x.r);
    const w = monday(start || dayOf(nf ? nf.s : Date.now())), a = at(w, "00:00");
    return {
      week: w,
      today: today(),
      last_week: up.length ? monday(dayOf(up.at(-1).s)) : null,
      next_free: nf ? iso(nf.s) : null,
      slots: up.filter((x) => x.s >= a && x.s < a + 7 * DAY).map((x) => ({ start: iso(x.s), end: iso(x.e), free: !x.r }))
    };
  }
  if (p === "/reservations") {
    const sv = db.services.find((s) => s.id === b.service_id), g = run(Date.parse(b.start), sv.slots);
    return g ? pub(attach(g, sv, { status: "held", x: Date.now() + 2 * MIN })) : err(409, "Alguém acabou de pegar esse horário. Escolha outro.");
  }
  if (k[0] === "reservations") {
    const r = db.res[k[1]] || err(404, "Reserva não encontrada.");
    if (k[2] === "confirm") {
      if (r.status !== "held") err(410, "O tempo para concluir acabou e o horário foi liberado.");
      Object.assign(r, { status: "confirmed", nickname: b.nickname.trim(), phone: phone(b.phone), x: null });
    }
    if (k[2] === "cancel" && r.status === "confirmed") {
      free(r, "canceled");
      r.gone = (new Date()).toISOString();
    }
    if (method === "DELETE" && r.status === "held") free(r, "expired");
    return pub(r);
  }
  if (p === "/auth/login") return { access_token: "demo" };
  if (p === "/auth/me") return { id: 1, username: "dono" };
  if (p === "/admin/week") {
    const w = monday(start || today()), a = at(w, "00:00");
    return {
      week: w,
      now: iso(Date.now()),
      slot_minutes: db.slot_minutes,
      refunds_pending: [],
      canceled_by_client: Object.values(db.res).filter((r) => r.gone && r.s > Date.now()).sort((x, y) => y.gone.localeCompare(x.gone)).map((r) => ({ nickname: r.nickname, start: iso(r.s), at: r.gone })),
      slots: db.slots.filter((x) => x.s >= a && x.s < a + 7 * DAY).map((x) => ({ start: iso(x.s), end: iso(x.e), closed: x.kind === "closed", reservation: x.r ? own(db.res[x.r]) : null })),
      days: Array.from({ length: 7 }, (_, i) => plus(w, i)).map((day) => ({ day: day, mode: isOff(day) ? "off" : db.special[day] ? "hours" : "usual", hours: hoursOf(day) }))
    };
  }
  if (p === "/admin/clients") {
    // só na demonstração: antes de digitar, a busca mostra quem já foi atendido (ver gerar.mjs)
    if (busca.has("ultimos")) return Object.values(db.res).filter((r) => r.status === "confirmed" && r.e <= Date.now()).sort((x, y) => y.s - x.s).slice(0, 10).map((r) => ({ code: r.code, nickname: r.nickname, phone: r.phone, service_name: r.services.join(" + "), start: iso(r.s), past: true, missed: false }));
    const text = busca.get("q") || "", digits = text.replace(/\D/g, "");
    const all = Object.values(db.res).filter((r) => ["confirmed", "no_show"].includes(r.status) && (flat(r.nickname).includes(flat(text)) || digits.length >= 4 && r.phone?.includes(digits))).sort((x, y) => x.s - y.s);
    return [...all.filter((r) => r.e > Date.now()).slice(0, 10), ...all.filter((r) => r.e <= Date.now()).reverse().slice(0, 20)].map((r) => ({ code: r.code, nickname: r.nickname, phone: r.phone, service_name: r.services.join(" + "), start: iso(r.s), past: r.e <= Date.now(), missed: r.status === "no_show" }));
  }
  if (p === "/admin/reminders") {
    const d = plus(today(), 1);
    return Object.values(db.res).filter((r) => r.status === "confirmed" && dayOf(r.s) === d).sort((x, y) => x.s - y.s).map((r) => ({ code: r.code, nickname: r.nickname, phone: r.phone, service_name: r.services.join(" + "), start: iso(r.s), sent: r.sent }));
  }
  if (p === "/admin/slots") return void setSlot(b);
  if (k[1] === "days") {
    const day = k[2], before = outside().map((r) => r.code);
    if (b.hours) check(b.hours);
    const old = {
      mode: isOff(day) ? "off" : db.special[day] ? "hours" : "usual",
      hours: isOff(day) ? null : db.special[day] || null,
      by_hand: db.slots.filter((x) => x.kind !== "rule" && !x.r && x.s > Date.now() && dayOf(x.s) === day).map((x) => ({ start: iso(x.s), open: x.kind === "extra" }))
    };
    dropOff(day, day);
    delete db.special[day];
    if (b.mode === "off") db.off.push({ id: db.id++, start_date: day, end_date: day });
    else if (b.hours) db.special[day] = b.hours;
    clear(day, day);
    sync();
    (b.by_hand || []).forEach((x) => {
      try {
        setSlot(x);
      } catch {
      }
    });
    return { before: old, outside: news(before) };
  }
  if (p === "/admin/schedule") {
    if (method === "GET") return { slot_minutes: db.slot_minutes, weeks_visible: db.weeks_visible, days: db.days, days_off: db.off.filter((o) => o.end_date >= today()).sort((x, y) => x.start_date.localeCompare(y.start_date)) };
    const before = outside().map((r) => r.code), old = db.slot_minutes;
    db.slot_minutes = b.slot_minutes;
    try {
      b.days.forEach((d) => d.works && check(d, ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"][d.weekday] + ": "));
    } catch (e) {
      db.slot_minutes = old;
      throw e;
    }
    db.weeks_visible = b.weeks_visible;
    b.days.forEach((d, i) => db.days[i] = d.works ? d : { ...db.days[i], works: false });
    sync();
    return news(before);
  }
  if (p === "/admin/days-off") {
    const before = outside().map((r) => r.code);
    if (b.end_date < today()) err(422, "Esse dia já passou.");
    if (b.end_date < b.start_date) err(422, "O último dia da folga precisa ser depois do primeiro.");
    dropOff(b.start_date, b.end_date);
    db.off.push({ id: db.id++, ...b });
    clear(b.start_date, b.end_date);
    sync();
    return news(before);
  }
  if (k[1] === "days-off") {
    db.off = db.off.filter((o) => o.id !== +k[2]);
    return void sync();
  }
  if (p === "/admin/regulars") return db.regulars.map((r) => ({ ...r, weekday: weekday(r.next), skipped: r.skipped.filter((d) => d >= today()) }));
  if (k[1] === "regulars") {
    Object.values(db.res).forEach((r) => {
      if (r.regular_id !== +k[2]) return;
      if (r.status === "confirmed" && r.s > Date.now()) free(r, "canceled");
      r.regular_id = null;
    });
    db.regulars = db.regulars.filter((r) => r.id !== +k[2]);
    return void sync();
  }
  if (p === "/admin/reservations") {
    const sv = db.services.find((s) => s.id === b.service_id), s = Date.parse(b.start), g = run(s, sv.slots);
    if (!g) err(409, "Não há horários livres seguidos suficientes para esse serviço.");
    if (!b.every_weeks) {
      attach(g, sv, { status: "confirmed", nickname: b.nickname.trim(), phone: phone(b.phone) });
      return { failed: [] };
    }
    const kind = db.slots.find((x) => x.s === s).kind;
    if (kind === "extra") err(409, "Esse horário não se repete na sua agenda. Marque só desta vez ou escolha outro.");
    const r = { id: db.id++, nickname: b.nickname.trim(), phone: phone(b.phone), service_id: sv.id, starts: iso(s).slice(11, 16), every_weeks: b.every_weeks, next: dayOf(s), skipped: [] };
    db.regulars.push(r);
    return { failed: fill(r) };
  }
  if (k[1] === "reservations") {
    const r = db.res[k[2]], had = mine(r);
    if (k[3] === "reminded") {
      r.sent = true;
      return;
    }
    if (k[3] === "client") {
      const fix = { nickname: b.nickname.trim(), phone: phone(b.phone) };
      Object.assign(r, fix);
      if (r.regular_id) {
        Object.assign(db.regulars.find((x) => x.id === r.regular_id) ?? {}, fix);
        Object.values(db.res).forEach((x) => x.regular_id === r.regular_id && x.s > Date.now() && Object.assign(x, fix));
      }
      return;
    }
    if (k[3] === "restore") {
      const over = db.slots.filter((x) => x.s < r.e && x.e > r.s);
      if (over.some((x) => x.r || x.kind === "closed")) err(409, "Esse horário já foi ocupado. Marque o cliente em outro.");
      if (!over.length) {
        insert(r.s, r.e, "extra");
        db.slots.sort((x, y) => x.s - y.s);
      }
      db.slots.forEach((x) => {
        if (x.s < r.e && x.e > r.s) x.r = r.code;
      });
      r.status = "confirmed";
      return;
    }
    if (k[3] === "attendance") {
      r.status = b.came ? "confirmed" : "no_show";
      return;
    }
    if (k[3] === "cancel") {
      free(r, "canceled");
      sync();
      return { status: r.status };
    }
    if (k[3] === "services") {
      const list = db.services.filter((s) => b.service_ids.includes(s.id)).sort((x, y) => y.price_cents - x.price_cents), need = Math.max(...list.map((s) => s.slots)) - had.length;
      r.services = list.map((s) => s.name);
      r.price_cents = list.reduce((t, s) => t + s.price_cents, 0);
      let fits = true;
      if (need > 0) {
        const more = run(r.e, need);
        fits = !!more;
        more?.forEach((x) => {
          x.r = r.code;
          r.e = x.e;
        });
      }
      if (need < 0) {
        had.slice(need).forEach((x) => x.r = null);
        r.e = mine(r).at(-1).e;
      }
      return { fits };
    }
    had.forEach((x) => x.r = null);
    const g = run(Date.parse(b.start), had.length);
    if (!g) {
      had.forEach((x) => x.r = r.code);
      err(409, "O novo horário não está livre ou não tem tempo suficiente.");
    }
    g.forEach((x) => x.r = r.code);
    Object.assign(r, { s: g[0].s, e: g.at(-1).e, sent: false });
    return void sync();
  }
  if (p === "/admin/services/done") {
    const all = Object.values(db.res).filter((r) => r.status === "confirmed" && r.e <= Date.now()), since = (day) => all.filter((r) => r.s >= at(day, "00:00")), month = since(today().slice(0, 8) + "01"), by = {};
    month.forEach((r) => r.services.forEach((s) => by[s] = (by[s] || 0) + 1));
    const cents = (list) => list.reduce((t, r) => t + r.price_cents, 0);
    return { today_cents: cents(since(today())), week_cents: cents(since(monday(today()))), month_cents: cents(month), total_cents: cents(all), today: since(today()).length, week: since(monday(today())).length, month: month.length, total: all.length, month_by_service: Object.entries(by).map(([name, count]) => ({ name, count })).sort((x, y) => y.count - x.count) };
  }
  if (p === "/admin/services") {
    if (method === "POST") db.services.push({ ...b, id: db.id++ });
    return db.services;
  }
  if (k[1] === "services") return Object.assign(db.services.find((s) => s.id === +k[2]), b);
  err(404, "Não disponível na demonstração.");
}

ligar({
  sessao: { "painel-token": "demonstracao", "painel-sem-dica": "1" },
  caminho: (url) => (url.pathname.startsWith("/api/") ? url.pathname.slice(4) : null),
  criar: seed,
  responder: handle,
});
sync(); // a semana andou desde a última visita: os horários livres acompanham

// Quem tocar em Sair cai na tela de login do sistema: os campos já vêm preenchidos.
addEventListener("DOMContentLoaded", () => {
  const senha = document.getElementById("password");
  senha.form.username.value = "dono";
  senha.value = "demonstracao";
});

})();
