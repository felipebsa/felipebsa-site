# Site do Felipe Barbosa

[English](README.md)

Site pessoal, no ar em [felipebsa.com.br](https://felipebsa.com.br/). Feito com [Astro](https://docs.astro.build/) e Tailwind CSS 4. As decisões de conteúdo e design estão em [`docs/briefing.md`](docs/briefing.md).

## Páginas

| Endereço | O que é | Onde editar |
| --- | --- | --- |
| `/` | Início com os caminhos (também é o link da bio do Instagram) | `src/pages/index.astro` |
| `/tecnico`, `/en/tecnico` | Portfólio técnico | `src/components/tecnico/`, `src/content/` |
| `/clientes` | Vitrine para clientes | `src/pages/clientes/`, `src/content/vitrine/` |
| `/demo/<nome>`, `/en/demo/<nome>` | Demonstração de cada sistema | `demos/`, `src/components/demo/`, `src/content/vitrine/demos.ts` |

O início e a página `/clientes` usam `src/layouts/BaseVitrine.astro` e `src/styles/vitrine.css`. O portfólio técnico usa `src/layouts/Base.astro` e `src/styles/global.css`.

## Rodar no computador

Precisa do Node.js 22 ou mais novo.

```bash
npm install      # baixa as dependências (só na primeira vez)
npm run dev      # abre em http://localhost:4321 e recarrega quando você salva
```

## Outros comandos

| Comando | O que faz |
| --- | --- |
| `npm run build` | Gera o site final em `dist/` |
| `npm run preview` | Mostra o que está em `dist/` pra você conferir |
| `npm run check` | Procura erros de tipo nos arquivos `.astro` e `.ts` |

## Demonstrações

Nidaris, Nippon, Quinta Navalha e LSA têm uma demonstração com as telas do próprio sistema. Os dados são inventados e ficam no navegador de quem testa. Nenhum servidor é chamado: `demos/<nome>.js` responde no lugar da API.

As telas prontas ficam em `public/demo-app/` e não devem ser editadas ali. Quando um sistema mudar, gere de novo:

```bash
node demos/gerar.mjs          # os quatro
node demos/gerar.mjs nippon   # só um
```

O gerador lê os repositórios dos sistemas no computador. O caminho deles está no começo de `demos/gerar.mjs`. Se a API do sistema mudou, ajuste também o `demos/<nome>.js`.

## Publicar

A Netlify publica o site a cada push na `main` (configuração em `netlify.toml`).
