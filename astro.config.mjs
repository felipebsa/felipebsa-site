// Configuração do Astro. Docs: https://docs.astro.build/en/reference/configuration-reference/
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // O Netlify preenche a variável URL com o endereço do site na hora do build.
  site: process.env.URL,
  // Enquanto a home não existe, "/" leva para o portfólio técnico.
  // No Netlify quem faz isso é o netlify.toml (302 de verdade); aqui é para o `npm run dev`.
  redirects: { "/": "/tecnico" },
  // Tailwind 4 entra como plugin do Vite (o Vite é a ferramenta de build que o Astro usa por baixo).
  vite: { plugins: [tailwindcss()] },
});
