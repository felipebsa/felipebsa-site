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
