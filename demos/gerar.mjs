/*
 * Gera as demonstrações em public/demo-app/, a partir do código dos sistemas de verdade.
 *
 *   node demos/gerar.mjs            gera as quatro
 *   node demos/gerar.mjs nippon     gera só uma
 *
 * Mudou a tela de um sistema? Rode de novo e a demonstração fica igual. Só roda no computador do Felipe:
 * precisa das pastas dos sistemas ao lado desta (E:\Workspace\Dev). O resultado vai para o repositório,
 * porque quem publica o site não tem acesso ao código deles.
 *
 * O código sai do último commit que o git conhece (git archive), sem tocar na pasta de trabalho dos sistemas.
 */
import { createHash } from "node:crypto";
import { execFileSync, execSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const AQUI = import.meta.dirname;
const SISTEMAS = process.env.PASTA_DOS_SISTEMAS ?? join(AQUI, "../../Dev");
const SAIDA = join(AQUI, "../public/demo-app");
const TEMPORARIA = join(tmpdir(), "demos-site-felipe");

const ler = (arquivo) => readFileSync(arquivo, "utf8");
const comecoDoHead = (html, extra) => html.replace(/<head([^>]*)>/, `<head$1>${extra}`);

/** Troca textos em um arquivo. Se algum não existir mais, o sistema mudou e é melhor parar do que gerar algo quebrado. */
function trocar(arquivo, trocas) {
  let texto = ler(arquivo);
  for (const [de, para] of trocas) {
    if (!texto.includes(de)) throw new Error(`Não achei ${JSON.stringify(de)} em ${arquivo}`);
    texto = texto.replaceAll(de, para);
  }
  writeFileSync(arquivo, texto);
}

function instalarEGerar(pasta, comando, ambiente = {}) {
  execSync("npm ci --no-audit --no-fund --loglevel=error", { cwd: pasta, stdio: "inherit" });
  execSync(comando, { cwd: pasta, stdio: "inherit", env: { ...process.env, ...ambiente } });
}

const sistemas = {
  nippon: {
    repositorio: "nippon", commit: "origin/main", pasta: "frontend",
    montar(origem, destino) {
      for (const item of ["css/global.css", "css/central.css", "js/script.js", "js/central.js", "js/efeitos.js", "img/logo-flutuante.png", "img/cursor.svg", "img/cursor-pointer.svg", "fonts"])
        cpSync(join(origem, item), join(destino, item), { recursive: true });
      cpSync(join(origem, "central.html"), join(destino, "index.html"));
      trocar(join(destino, "index.html"), [
        ['="../', '="'], // o painel sai de /pages/central.html para a raiz da demonstração
        ['href="index.html"', 'href="https://nippon-detail.netlify.app"'],
      ]);
    },
  },
  barbearia: {
    repositorio: "barbershop-booking", commit: "origin/main", pasta: "frontend",
    montar(origem, destino, base) {
      const SITE = "https://barbearia-production-c437e2b9.up.railway.app/";
      trocar(join(origem, "src/barbearia.ts"), [['logo: "/', `logo: "${base}/`]]);
      trocar(join(origem, "src/layouts/Base.astro"), [['href="/favicon.svg"', `href="${base}/favicon.svg"`], ['src="/tema.js"', `src="${base}/tema.js"`]]);
      trocar(join(origem, "src/pages/painel.astro"), [
        ['    <link rel="manifest" href="/painel.webmanifest" />\n    <link rel="apple-touch-icon" href="/icone-192.png" />\n', "    <style is:inline>#install { display: none !important; }</style>\n"], // não faz sentido instalar a demonstração
        ['href="/"', `href="${SITE}"`],
      ]);
      // a busca de clientes começa com os últimos atendimentos, em vez de vazia
      trocar(join(origem, "src/scripts/clients.ts"), [[
        '    $("client-list").replaceChildren();\n    status.textContent = HINT;\n    return;',
        `    status.textContent = HINT;
    const ultimos = await api<Found[]>("/admin/clients?ultimos=1").catch(() => []);
    if (current === request) $("client-list").replaceChildren(...(ultimos.length ? [el("li", "mt-6 pb-2", el("h2", "text-xl", "Últimos atendimentos")), ...ultimos.map(row)] : []));
    return;`,
      ]]);
      instalarEGerar(origem, `npx astro build --base ${base}`);
      for (const item of ["_astro", "favicon.svg", "logo-vitrine.svg", "tema.js"]) cpSync(join(origem, "dist", item), join(destino, item), { recursive: true });
      cpSync(join(origem, "dist/painel/index.html"), join(destino, "index.html"));
    },
  },
  lsa: {
    repositorio: "woodshop-lsa", commit: "origin/feat/sistema-producao", pasta: "sistema/frontend",
    montar(origem, destino, base) {
      const raiz = (arquivo) => [`"/${arquivo}`, `"${base}/${arquivo}`];
      trocar(join(origem, "index.html"), [raiz("tema.js"), ['    <link rel="manifest" href="/manifest.webmanifest" />\n', ""]]);
      trocar(join(origem, "src/main.tsx"), [["import { App }", "import { Router } from 'wouter'\nimport { App }"], ["<App />", `<Router base="${base}"><App /></Router>`]]);
      for (const tela of ["App.tsx", "screens/login.tsx", "screens/print.tsx"]) trocar(join(origem, "src", tela), [raiz("logo.svg")]);
      // "Ver como a oficina" com o celular que rola e as notas ao lado
      cpSync(join(AQUI, "lsa-oficina.tsx"), join(origem, "src/screens/oficina-da-demo.tsx"));
      trocar(join(origem, "src/App.tsx"), [["import { Workshop, WorkshopPreview } from '@/screens/workshop'", "import { WorkshopPreview } from '@/screens/oficina-da-demo'\nimport { Workshop } from '@/screens/workshop'"]]);
      // a recuperação de senha está mudando no sistema (pedido do Felipe)
      trocar(join(origem, "src/screens/login.tsx"), [['        <p className="mt-8 max-w-sm text-cinza">Esqueceu a senha? Quem cuida da gestão cria outra em Configurações, Equipe.</p>\n', ""]]);
      trocar(join(origem, "src/screens/track.tsx"), [raiz("logo-completa.svg")]);
      // as fotos dos pedidos ficam no navegador, e uma <img> não passa pelo fetch
      trocar(join(origem, "src/components/order-sheet.tsx"), [
        ["{`/api/files/${f.id}`}", "{(window as any).arquivoDaDemo(f.id)}"], ["{`/api/files/${file.id}`}", "{(window as any).arquivoDaDemo(file.id)}"],
        ["${location.origin}/acompanhar/", "${location.origin}/demo/lsa?ir=/acompanhar/"],
        ["window.open(`/imprimir/", "window.open(`/demo/lsa?ir=/imprimir/"],
      ]);
      trocar(join(origem, "src/screens/print.tsx"), [["${location.origin}/?pedido=", "${location.origin}/demo/lsa?ir=/?pedido="]]);
      instalarEGerar(origem, `npx vite build --base ${base}/`);
      cpSync(join(origem, "dist"), destino, { recursive: true });
      for (const sobra of ["manifest.webmanifest", "icone-192.png", "icone-512.png"]) rmSync(join(destino, sobra), { force: true });
      trocar(join(destino, "index.html"), [[/<link rel="apple-touch-icon"[^>]*>/.exec(ler(join(destino, "index.html")))[0], ""]]);
    },
  },
  nidaris: {
    repositorio: "loctis", commit: "origin/main", pasta: "frontend",
    montar(origem, destino, base) {
      trocar(join(origem, "next.config.mjs"), [["  headers: async () => [{ source: '/:path*', headers }],", `  output: 'export', basePath: '${base}',`]]);
      trocar(join(origem, "app/layout.tsx"), [["'/icon.svg'", `'${base}/icon.svg'`], ["'/apple-icon.png'", `'${base}/apple-icon.png'`]]);
      trocar(join(origem, "app/globals.css"), [["url(/fonts/", `url(${base}/fonts/`]]);
      trocar(join(origem, "components/marca.tsx"), [["/desenhos.svg#", `${base}/desenhos.svg#`]]);
      instalarEGerar(origem, "npx next build", { NEXT_PUBLIC_API_URL: "https://api.demonstracao.invalid", NEXT_PUBLIC_SITE_URL: "https://nidaris.felipebsa.com.br", NEXT_TELEMETRY_DISABLED: "1" });
      cpSync(join(origem, "out"), destino, { recursive: true });
      for (const sobra of readdirSync(destino)) if (/^(404|_not-found|__next)|\.txt$/.test(sobra)) rmSync(join(destino, sobra), { recursive: true });
    },
  },
};

function tamanho(pasta) {
  return readdirSync(pasta, { recursive: true }).reduce((soma, f) => soma + statSync(join(pasta, f)).size, 0);
}

const pedidos = process.argv.slice(2);
for (const nome of pedidos.length ? pedidos : Object.keys(sistemas)) {
  const { repositorio, commit, pasta, montar } = sistemas[nome];
  const base = `/demo-app/${nome}`;
  const copia = join(TEMPORARIA, nome);
  const destino = join(SAIDA, nome);
  rmSync(copia, { recursive: true, force: true });
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(copia, { recursive: true });
  mkdirSync(destino, { recursive: true });

  const pacote = join(TEMPORARIA, `${nome}.tar`);
  execFileSync("git", ["-C", join(SISTEMAS, repositorio), "-c", "core.autocrlf=false", "archive", "--output", pacote, commit, pasta]);
  // Executado de dentro da pasta: o tar do Git Bash entende "C:" como nome de servidor
  execFileSync("tar", ["-xf", `../${nome}.tar`], { cwd: copia });
  montar(join(copia, pasta), destino, base);

  const codigo = [ler(join(AQUI, "comum.js")), ler(join(AQUI, `${nome}.js`))].join("\n").replaceAll("\r\n", "\n");
  // Mudou o código da demonstração, os dados guardados no navegador começam de novo
  const versao = createHash("sha256").update(codigo).digest("hex").slice(0, 8);
  const script = ["(() => {", `const NOME = ${JSON.stringify(nome)};`, `const VERSAO = ${JSON.stringify(versao)};`, codigo, "})();", ""].join("\n");
  writeFileSync(join(destino, "demo.js"), script);
  const pagina = join(destino, "index.html");
  // Primeiro script da página: tem de trocar o fetch antes de o sistema pedir qualquer coisa
  writeFileSync(pagina, comecoDoHead(ler(pagina), `<meta name="robots" content="noindex"><script src="${base}/demo.js"></script>`));
  console.log(`${nome}: ${(tamanho(destino) / 1024).toFixed(0)} KB, de ${execFileSync("git", ["-C", join(SISTEMAS, repositorio), "log", "-1", "--format=%h (%cs)", commit]).toString().trim()}`);
}
