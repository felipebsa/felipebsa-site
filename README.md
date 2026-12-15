# Site de Felipe Barbosa [site](https://felipebsa.com.br/tecnico/)

Site pessoal feito com [Astro](https://docs.astro.build/) + Tailwind CSS 4. Decisões de conteúdo e visual: [`docs/briefing.md`](docs/briefing.md).

## Rodar no seu computador

Precisa do Node.js 22 ou mais novo.

```bash
npm install      # baixa as dependências (só na primeira vez)
npm run dev      # abre em http://localhost:4321 e recarrega quando você salva
```

## Outros comandos

| Comando | O que faz |
| --- | --- |
| `npm run build` | Gera o site final em `dist/` |
| `npm run preview` | Abre o que está em `dist/` para conferir |
| `npm run check` | Procura erro de tipo nos arquivos `.astro` e `.ts` |

## Publicar

O Netlify publica sozinho a cada push na `main` (configuração em `netlify.toml`).
