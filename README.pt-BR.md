# Site do Felipe Barbosa

[English](README.md)

Site pessoal, no ar em [felipebsa.com.br](https://felipebsa.com.br/). Feito com [Astro](https://docs.astro.build/) e Tailwind CSS 4. As decisões de conteúdo e design estão em [`docs/briefing.md`](docs/briefing.md).

## Páginas

| Endereço | O que é | Onde editar |
| --- | --- | --- |
| `/` | Início com os caminhos (também é o link da bio do Instagram) | `src/pages/index.astro` |
| `/tecnico`, `/en/tecnico` | Portfólio técnico | `src/components/tecnico/`, `src/content/` |
| `/clientes` | Vitrine para clientes | `src/pages/clientes/`, `src/content/vitrine/` |
| `/clientes/lsa`, `/clientes/lsa-sistema` | Site da marcenaria e demo do sistema | `src/pages/clientes/` |
| `/clientes/barbearia/index.html` | Demo do agendamento de barbearia | `public/clientes/barbearia/` |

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

## Publicar

A Netlify publica o site a cada push na `main` (configuração em `netlify.toml`).
