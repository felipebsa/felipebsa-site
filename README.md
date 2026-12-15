# Felipe Barbosa's website [site](https://felipebsa.com.br/tecnico/)

Personal website built with [Astro](https://docs.astro.build/) and Tailwind CSS 4. Content and design decisions are in [`docs/briefing.md`](docs/briefing.md).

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

## Publishing

Netlify publishes the site on every push to `main` (settings in `netlify.toml`).
