/**
 * Coleções de conteúdo: os dados do site, separados do layout.
 *
 * Cada coleção lê um arquivo JSON de src/content/ e confere o formato com um "schema" (zod).
 * Se um campo obrigatório faltar ou vier com o tipo errado, o `npm run build` para e diz onde.
 * Nos componentes, os dados chegam com:  const projetos = await getCollection("projetos");
 *
 * Idiomas: o texto em português fica no próprio registro e o inglês no bloco `en` ao lado.
 * O bloco `en` é obrigatório (sem ele o build para), assim nenhum texto fica sem tradução.
 * Nos componentes, `traduz(registro.data, lang)` (src/i18n/ui.ts) devolve o registro no idioma certo.
 * Docs: https://docs.astro.build/en/guides/content-collections/
 */
import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

const projetos = defineCollection({
  loader: file("src/content/projetos.json"),
  // `image()` confere que a imagem existe e deixa o Astro otimizar no build.
  schema: ({ image }) =>
    z.object({
      ordem: z.number(),
      nome: z.string(),
      carimbo: z.string().optional(), // status, ex.: "Em produção, cliente real"
      descricao: z.string(),
      // Só os projetos com destaque (os que têm imagem grande) trazem decisões técnicas. A nota diz quem escreveu o quê (hoje, só na Nippon).
      decisoes: z.array(z.tuple([z.string(), z.string()])).optional(),
      nota: z.string().optional(),
      ponto: z.tuple([z.string(), z.string()]).optional(), // a decisão técnica dos cards médios (uma só, para caber)
      en: z.object({
        carimbo: z.string().optional(),
        descricao: z.string(),
        decisoes: z.array(z.tuple([z.string(), z.string()])).optional(),
        nota: z.string().optional(),
        ponto: z.tuple([z.string(), z.string()]).optional(),
      }),
      stacks: z.array(z.string()).max(3), // as 3 que aparecem no cartaz
      site: z.url().optional(),
      demo: z.boolean().optional(), // true = existe /demo/<id> (ver demos/gerar.mjs)
      medio: z.boolean().optional(), // true = card médio, dois por linha, entre os destaques e a lista
      repositorio: z.url(),
      imagem: image().optional(), // capa: a carta da frente nos destaques e nos cards médios
      telas: z.array(z.object({ imagem: image(), nome: z.string(), en: z.string() })).default([]), // telas do sistema: com elas, a capa vira uma pilha de cartas (Cartas.astro). Na proporção da capa, 1200 x 627
    }),
});

const estudos = defineCollection({
  loader: file("src/content/estudos.json"),
  schema: z.object({
    ordem: z.number(),
    nome: z.string(),
    url: z.url(),
    tags: z.array(z.string()),
    descricao: z.string(),
    en: z.object({ tags: z.array(z.string()), descricao: z.string() }),
  }),
});

const tecnologias = defineCollection({
  loader: file("src/content/tecnologias.json"),
  schema: z.object({
    ordem: z.number(), // 0 = principais (linha grande em cima)
    titulo: z.string(),
    itens: z.array(z.string()),
    en: z.object({ titulo: z.string(), itens: z.array(z.string()) }),
  }),
});

// Trajetória e Conquistas têm o mesmo formato. `icone` é o nome de um arquivo em components/tecnico/icones/.
const itemComIcone = z.object({
  ordem: z.number(),
  icone: z.string(),
  data: z.string().optional(),
  texto: z.string(),
  detalhe: z.string().optional(),
  en: z.object({ data: z.string().optional(), texto: z.string(), detalhe: z.string().optional() }),
});
const trajetoria = defineCollection({ loader: file("src/content/trajetoria.json"), schema: itemComIcone });
const conquistas = defineCollection({ loader: file("src/content/conquistas.json"), schema: itemComIcone });

export const collections = { projetos, estudos, tecnologias, trajetoria, conquistas };
