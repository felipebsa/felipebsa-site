# CLAUDE.md: site de Felipe Barbosa

Site pessoal do Felipe Barbosa (dev back-end, Jundiaí, SP). Um domínio com três áreas e uma home. **Leia `docs/briefing.md` antes de mexer em qualquer tela**: ele tem as decisões de conteúdo e visual. Este arquivo tem as regras curtas e a parte técnica.

| Endereço | Área | Estado |
|---|---|---|
| `/tecnico` | Portfólio técnico (recrutadores) | v1, em migração para Astro |
| `/aprendizado` | Vídeos, PDFs, cronogramas, estudos | Depois |
| `/clientes` | Sites para negócios locais | Depois |
| `/` | Home com os três caminhos | Depois. Até lá, redireciona (302) para `/tecnico` |

## Regra número 1

**Não invente nada.** Texto, número, projeto, cliente, depoimento, imagem, logo, link e tecnologia só existem se estiverem no código atual, em `docs/briefing.md` ou em `design/`. Se faltar algo, deixe vazio e pergunte ao Felipe. Nunca "lorem ipsum" nem imagem de banco.

**Os textos do site são do Felipe.** Nunca reescreva, "melhore" ou encurte um texto dele.

**O Felipe vai estudar este código.** Toda escolha técnica que não for óbvia ganha um comentário curto em português dizendo o porquê. Prefira o jeito simples e padrão do Astro a truques.

## Stack

- **Astro** gera o site estático: cada página vira HTML puro no build, e o navegador só recebe JavaScript onde um componente pede.
- **Tailwind CSS 4** pelo plugin do Vite. Os tokens da marca entram como `@theme` em `src/styles/global.css` (não existe mais `tailwind.config.js`).
- **TypeScript** nos scripts e nos dados.
- **Rive** (`@rive-app/canvas`) só no componente do mascote.
- **Netlify** para publicar: cada push na `main` gera o site. O domínio ainda não foi escolhido: nunca escreva domínio no código.
- Frameworks de interface (React etc.) são permitidos dentro de uma parte específica quando forem a melhor escolha. Antes de adicionar, explique aqui o porquê e peça ao Felipe.

Comandos: `npm install`, `npm run dev` (servidor local com recarga), `npm run build` (gera `dist/`), `npm run preview` (abre o build).

## Estrutura de pastas

```
public/                 # vai para o site sem mudança, com o mesmo caminho
  favicon.svg
  files/cv.pdf
  fonts/                # woff2 (o CSS aponta para /fonts/...)
  svg/tijolos.svg       # máscara do fundo (o CSS aponta para /svg/...)
  rive/mascote.riv      # mascote (gerado no projeto Rive, não editar aqui)
src/
  pages/                # cada arquivo = uma rota
    (/ redireciona para /tecnico: `redirects` no astro.config.mjs e no netlify.toml)
    tecnico.astro       # monta as seções do portfólio
  layouts/
    Base.astro          # <head>, SEO, fontes, tema, fundo de tijolos
  content.config.ts     # formato (schema) de cada coleção de dados
  components/
    ui/                 # IconeSeta, IconeCurriculo, SetaVoltar
    layout/             # Navbar, VisorCV
    mascote/            # Mascote.astro (canvas do Rive; o script é scripts/mascote.ts)
    tecnico/            # Inicio, Projetos, Cartaz, Tecnologias, PastaEstudos, PortalEstudos,
                        # Sobre, ListaComIcone, CaixaContato
      icones/           # desenhos da Trajetória e das Conquistas
      caixa/            # SVGs da caixa de papelão
  content/              # dados: projetos, tecnologias, estudos, trajetoria, conquistas,
                        # perfil (contatos), cv-links
  assets/
    img/projetos/       # otimizadas no build
    img/cv.webp
  styles/
    global.css          # entrada: Tailwind + @theme com os tokens
    tokens.css          # claro/escuro, espelho de design/tokens.json
    fontes.css          # @font-face
    base.css            # variáveis ajustáveis, cursor, foco, tijolos, botões
    secoes/             # CSS de cada seção: navbar, projetos, estudos, sobre, contato, visor-cv, ui
  scripts/              # JS do navegador, um arquivo por função
    comum.ts  tema.ts  navbar.ts  portal-estudos.ts
    visor-cv.ts  copiar-email.ts  papel-onda.ts  mascote.ts
design/                 # fonte da marca (não vai para o site)
  tokens.json  referencia/  mascote/
docs/briefing.md
scripts/cv_para_site.py # ferramenta local para gerar img/cv.webp
legado/                 # site antigo, só para comparar durante a migração. Apagar no fim.
```

Como pensar: **uma seção = um componente** em `components/tecnico/`, com o mesmo nome no CSS (`styles/secoes/`) e no script (`scripts/`), quando tiver.

- Layout com classes do Tailwind direto no HTML do componente.
- CSS que o Tailwind não resolve bem (rasgos dos lambe-lambes, máscara dos tijolos, keyframes) fica em `styles/secoes/<secao>.css`, importado no `global.css`. Peça pequena e isolada pode usar `<style>` no próprio componente (o Astro isola esse CSS sozinho), como o `Mascote.astro`.
- O script de uma seção é importado num `<script>` no fim do componente dela. O Astro junta tudo num arquivo só.
- Telas que cobrem a página (portal, visor do CV) entram no slot `fora` do `Base.astro`, fora do `#pagina`, porque quando abrem o `#pagina` fica `inert`.
- Peças usadas em mais de uma área vão para `ui/` ou `layout/`.

## Onde ficam os textos

Dados ficam separados do layout (decisão de 07/12/2026):

- `src/content/` guarda **projetos, tecnologias, repositórios de estudo, contatos (`perfil.json`), trajetória e conquistas**, em JSON ou Markdown, com o formato descrito em `src/content.config.ts` (o Astro avisa no build se faltar um campo).
- Os componentes só montam o layout a partir desses dados. Adicionar projeto = adicionar um registro, sem copiar HTML.
- Texto corrido que só aparece num lugar (frase do Início, parágrafos do Sobre) pode ficar no próprio componente.
- O `/aprendizado` vai usar o mesmo esquema (cada vídeo, PDF ou cronograma é um registro).

## Seções de `/tecnico` (nesta ordem)

Início (`#inicio`) → Projetos (`#projetos`) → Tecnologias (`#tecnologias`) → Sobre (`#sobre`) → Contato (`#contato`). O menu segue a mesma ordem. Detalhes de cada uma no briefing, seção 4.

- **Ação principal: Currículo** (sempre com ícone de download). Abre o visor com `src/assets/img/cv.webp`, as áreas clicáveis de `src/content/cv-links.json` e o botão "Baixar PDF" (`public/files/cv.pdf`). Trocou o PDF? `python scripts/cv_para_site.py` refaz a imagem e os links.
- **Início:** nome, frase atual, botões Currículo, Ver projetos e Falar comigo. Espaço do mascote em cima do nome.
- **Projetos:** quatro lambe-lambes (Nippon, LOCTIS, CVVJ, Contractsys). A classe `revelar` fica no `.mural`, nunca nos cartazes. O status do LOCTIS só muda para "no ar" quando o Felipe disser.
- **Tecnologias:** stacks à esquerda (principais e secundárias), pasta "Repositórios de estudo" à direita, que abre como portal.
- **Sobre:** texto com capitular "S" em Fraunces, Trajetória e Conquistas com desenhos animados no hover. Sem foto. Nunca "primeiro ano": "conclusão prevista dez/2028".
- **Contato:** caixa de papelão no fim da página, parada e aberta na v1. Ids para animar: `caixa-aba-esq`, `caixa-aba-dir`, `caixa-aba-tras`, `caixa-fundo`, `caixa-borda`, `caixa-fita`, `caixa-corpo`.
- **Navbar:** comportamento atual. Larga e transparente no topo; ao descer, coluna no canto superior esquerdo (≥1536px) ou pílula flutuante (telas menores); no celular, Currículo, tema e ☰.

## O mascote

Gato laranja com rabo de cobra, no Rive. O desenho é do Felipe: `design/mascote/master.png` é o **MASTER**, e toda pose nova segue ele (cores do próprio desenho, contorno grosso, pelo serrilhado, cobra listrada). Decisão de 07/12/2026: o Felipe desenha, e a IA vetoriza e anima no Rive sempre a partir do desenho dele, sem inventar personagem nem pose que ele não pediu.

- Fonte: projeto Rive CLI `cat-snake` no computador do Felipe (`scene.rml`). O build gera o `.riv`, que vai para `public/rive/mascote.riv`. No plano grátis do Rive o arquivo sai com a tela de abertura do Rive; sem ela, só no plano pago.
- No Rive: artboard `Mascote`, state machine `Mascote` (padrão) e View Model `Mascote` com os booleanos `escuro` e `parado` e os números `olharX` e `olharY` (-1 a 1, a pupila da cobra segue o mouse) (no Rive novo, inputs da state machine estão obsoletos; o controle é por View Model).
- No site: `Mascote.astro` desenha o `<canvas>` e `scripts/mascote.ts` carrega o Rive só depois que a página aparece, com `stateMachine: "Mascote"` e `autoBind: true`, liga `escuro` ao evento `tema-mudou` e `parado` ao `prefers-reduced-motion`. O `.wasm` do Rive é servido pelo próprio site, não por CDN.
- Poses: só `nome` (deitado em cima do nome) tem arquivo. `caixa` continua espaço vazio.
- Cores: as do **master**, não os tokens (decisão do Felipe em 07/12/2026: o mascote é uma ilustração e é exceção à regra dos tokens). O contorno fica preto (o do desenho) nos dois temas (decisão do Felipe em 07/12/2026).
- Movimento: forte, com a energia do mascote antigo (`cat-snake.js`), mas organizado no Rive. A cobra é um corpo de ossos que avança, recua e ondula; a cabeça do gato e as orelhas mexem; a cobra e o gato seguem o mouse.
- Arte em partes: `design/mascote/vetorizar.py` gera o SVG em partes (corpo, cabeça, orelhas, pata, cabeça e corpo da cobra) a partir do master.

## Marca (regra, não sugestão)

Fonte da verdade: `design/tokens.json`, espelhado em `src/styles/tokens.css`. Use os tokens (`bg-primary`, `var(--primary)`), nunca hexadecimal solto.

- Tema **escuro é o padrão**; claro com botão de trocar, escolha guardada (com `try/catch`). Todo componente funciona nos dois.
- Fontes: Space Grotesk (títulos), Inter (texto), JetBrains Mono (títulos pequenos, stacks), Fraunces só na capitular. Todas locais.
- `primary` (oliva) é a cor de força. `amber` só no botão de Currículo. `peach` só em detalhe pequeno. `brown` em títulos pequenos e na caixa.
- `sage` nunca é texto. `amber`/`peach` no claro só como fundo, com `on-amber`/`on-peach`. `brown` no escuro nunca é texto. `violet` só em realce de código.
- Foco: 2px sólido com 2px de folga, token `focus`.
- Cursor: ponteiro oliva (claro) / creme (escuro), mãozinha em links e botões.
- Fundo de tijolos em grafite, SVG como máscara, uniforme no site inteiro, opacidade em `--tijolo-opacidade`.
- Início, Sobre e Contato sem cards.

## Nunca faça

1. Inventar texto, número, projeto, cliente, imagem, logo, link ou tecnologia.
2. Reescrever ou "melhorar" texto do Felipe.
3. Inventar o mascote: pose, personagem ou desenho que não saia do desenho do Felipe.
4. Adicionar framework ou biblioteca sem explicar o porquê aqui e sem o Felipe aprovar.
5. Usar card no Início, Sobre ou Contato.
6. Colocar foto do Felipe no site.
7. Colocar linha ou borda embaixo da navbar.
8. Fazer parede de logos ou ícones de tecnologia.
9. Esconder projetos atrás de clique.
10. Escrever "estágio", "primeiro ano", "em breve" ou "lorem ipsum".
11. Usar cor fora dos tokens, emoji, gradiente de fundo, marca-texto ou imagem de banco.
12. Usar `peach` em bloco grande.
13. Escrever o domínio no código.
14. Marcar projeto como "no ar" sem o Felipe dizer.
15. Escrever "estudando" ou "já usei" na lista de tecnologias, ou acrescentar tecnologia.
16. Fazer tijolos gordinhos, preenchidos, fortes demais ou apagados atrás do texto.
17. Fazer commit de senha, chave ou `.env`.

## Acessibilidade e qualidade

HTML semântico, `alt` nas imagens com conteúdo, `aria-hidden` no decorativo, foco visível, navegação por teclado, `prefers-reduced-motion` desliga as animações. Antes de entregar: `npm run build` sem erro, página nos dois temas, em 390px e 1440px, Currículo abrindo e baixando, links funcionando, nada da lista "Nunca faça".

## Em caso de dúvida

Pergunte ao Felipe. Prefira deixar um espaço vazio a inventar.
