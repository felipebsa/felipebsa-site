# Felipe Barbosa's website

[Português](README.pt-BR.md)

Personal website, live at [felipebsa.com.br](https://felipebsa.com.br/). Built with [Astro](https://docs.astro.build/) and Tailwind CSS 4. Content and design decisions are in [`docs/briefing.md`](docs/briefing.md) (in Portuguese).

## Pages

| Address | What it is | Where to edit |
| --- | --- | --- |
| `/` | Home with the paths (also the Instagram bio link) | `src/pages/index.astro` |
| `/tecnico`, `/en/tecnico` | Technical portfolio | `src/components/tecnico/`, `src/content/` |
| `/clientes` | Client showcase | `src/pages/clientes/`, `src/content/vitrine/` |
| `/demo/<name>`, `/en/demo/<name>` | Demo of each system | `demos/`, `src/components/demo/`, `src/content/vitrine/demos.ts` |

The home and `/clientes` share `src/layouts/BaseVitrine.astro` and `src/styles/vitrine.css`. The technical portfolio uses `src/layouts/Base.astro` and `src/styles/global.css`.

## Run it on your computer

You need Node.js 22 or newer.

```bash
npm install      # downloads the dependencies (first time only)
npm run dev      # opens http://localhost:4321 and reloads when you save
```

## Other commands

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the final site into `dist/` |
| `npm run preview` | Serves what is in `dist/` so you can check it |
| `npm run check` | Looks for type errors in the `.astro` and `.ts` files |

## Demos

Nidaris, Nippon, Quinta Navalha and LSA each have a demo with the system's own screens. The data is made up and stays in the visitor's browser. No server is called: `demos/<name>.js` answers in place of the API.

The built screens live in `public/demo-app/` and should not be edited there. When a system changes, generate them again:

```bash
node demos/gerar.mjs          # all four
node demos/gerar.mjs nippon   # just one
```

The generator reads the systems' repositories on the computer. Their path is at the top of `demos/gerar.mjs`. If the system's API changed, update `demos/<name>.js` too.

## Publishing

Netlify publishes the site on every push to `main` (settings in `netlify.toml`).
