# CLAUDE.md: site de Felipe Barbosa

Site pessoal de Felipe Barbosa (dev back-end, Jundiaí, SP): **uma landing page estática**, HTML + Tailwind. Um domínio, três áreas no plano; **só `/tecnico` (a página `index.html`) entra na primeira versão.** O briefing completo está em `docs/briefing.md`: leia antes de começar qualquer tela.

## Regra número 1

**Não invente nada.** Texto, número, projeto, cliente, depoimento, imagem, logo, link e tecnologia só existem se estiverem no `index.html` atual, em `design/` ou neste arquivo. Se faltar algo, deixe vazio, avise o Felipe e pergunte. Nunca preencha com "lorem ipsum" ou imagem de banco.

**Os textos do site são do Felipe.** Ele escreve a própria versão. Nunca reescreva, "melhore" ou encurte um texto dele.

## Stack

- **HTML estático + Tailwind CSS (compilado para `css/site.css`) + JavaScript puro e mínimo.** Abre direto no Live Server.
- **Sem Python, sem framework de front-end (React, Next, Vue), sem banco, sem YAML.** O texto fica escrito direto no `index.html`.
- JavaScript para: botão de tema, copiar e-mail, navbar (item ativo, pílula e coluna lateral), visor do currículo e o portal dos repositórios. O resto é HTML e CSS (`<details>`, âncoras, transições do navegador).
- Hospedagem: qualquer uma de arquivos estáticos (Netlify, GitHub Pages, Cloudflare Pages). O domínio ainda não foi escolhido: nunca escreva um domínio no código.
- Idioma: só português (`lang="pt-BR"`). Não construa sistema de idiomas.
- Para mudar classes do Tailwind: `npm install` e `npm run css` (usa `tailwind.config.js` e `src/input.css`).

## Estrutura de pastas

```
index.html                 # a página inteira (/tecnico)
css/        tokens.css (cores dos dois temas)   site.css (Tailwind compilado)
js/         site.js
img/        tijolos.svg (máscara do fundo)   favicon.svg   felipe.jpg   projects/<slug>.*
fonts/      Space Grotesk, Inter, JetBrains Mono (woff2)
files/      cv.pdf
src/input.css   tailwind.config.js   package.json
design/     tokens.json, referencia/ (telas do mockup)
docs/briefing.md
```

Projeto novo = copiar um bloco de card do `index.html` e trocar os textos e links.

## Seções (nesta ordem, âncoras `#inicio`, `#projetos`, `#tecnologias`, `#sobre`, `#contato`)

- **Ação principal: baixar o CV** (`files/cv.pdf`). Botão grande no Início e na navbar. Secundárias: LinkedIn e e-mail. Frase de contato: "Quer conversar sobre uma vaga, um projeto ou um site? Me escreve." (só no Contato, não repetir no Sobre)
- **Início:** nome grande, frase curta, dois botões (Currículo, Ver projetos) e o espaço do gato em cima do nome. Fala só do que ele faz hoje, nada de "AI engineer". Sem marca-texto.
- **Projetos:** quatro **lambe-lambes** colados no muro, todos no mesmo papel creme, cada um rasgado num lugar diferente e com o seu hover: Nippon (rasgado em cima e embaixo; o vento levanta a parte de baixo), LOCTIS (lado direito rasgado e um canto faltando; descola de lado), CVVJ (falta um pedaço no canto de cima; desgruda e vem pra frente), Contractsys (borda esquerda rasgada; o papel ondula). Dentro: imagem, nome, status como carimbo na cor do projeto, descrição, 3 stacks e links. Não colocar a classe `revelar` nos cartazes (a animação de entrada trava o transform do hover); ela fica no `.mural`. O status do LOCTIS só muda para "no ar" quando o Felipe disser.
- **Tecnologias e estudos:** duas colunas. Esquerda: principais em cima (Python, FastAPI, SQL, PostgreSQL), secundárias embaixo em colunas pequenas com título por categoria. Direita: card **vertical e alto** "Repositórios de estudo", que abre e mostra todos (só quando o Felipe passar a lista). Lista única, sem rótulo "estudando", sem logos nem ícones. Nunca acrescente tecnologia.
- **Sobre:** foto (quando existir), texto, trajetória, conquistas. Nunca escreva "primeiro ano" nem o ano do curso: escreva "conclusão prevista dez/2028".
- **Contato:** fecha a página com a **caixa de papelão** (ver abaixo). E-mail (mailto e botão copiar), GitHub, LinkedIn, Instagram, CV, Jundiaí. Sem formulário.
- Navbar: no topo, horizontal. Ao descer: em telas de 1536px ou mais os itens voam em curva pra uma coluna no canto superior esquerdo (Currículo e tema lado a lado embaixo); em telas menores vira uma pílula flutuante; no celular, menu de sempre.
- Currículo: os botões abrem um visor com `img/cv.webp` e o botão "Baixar PDF" (`files/cv.pdf`). Trocou o PDF? `python scripts/cv_para_site.py`.

## Marca (regra, não sugestão)

Fonte da verdade das cores: `design/tokens.json`, espelhado em `css/tokens.css`. Use as variáveis (`var(--primary)`), não copie hexadecimais.

- Tema escuro (padrão) e claro, os dois na v1, com botão de trocar. Todo componente funciona nos dois.
- Fontes: Space Grotesk (títulos), Inter (texto), JetBrains Mono (títulos pequenos).
- **Uso das cores:** maior parte da página em `bg` e `ink`. `primary` (oliva) é a cor de força. `amber` só no botão de CV e no gato. `peach` só em detalhes pequenos, nunca em bloco grande. `brown` em títulos pequenos e na caixa.
- `sage`: só decoração, **nunca texto**. `amber` e `peach` no claro: só preenchimento, com `on-amber`/`on-peach` por cima. `brown` no escuro: nunca como texto.
- `violet`: só realce de código, até uns 5% da tela.
- Anel de foco: 2px sólido com 2px de folga, token `focus`.
- Nenhuma cor fora dos tokens. Azul e o roxo do site antigo não existem.
- Início, Sobre e Contato: **sem cards**. Cards só em Projetos e no card de estudos.
- **Sem marca-texto** em lugar nenhum da v1.

## Fundo de tijolos

- Estilo **grafite, desenhado à mão**, no site **inteiro, uniforme** (sem apagar atrás de nenhum texto): tijolos retangulares **encostados** (sem junta), só contorno de lápis fino e irregular, com hachuras leves e algumas rachaduras, todos diferentes. Opacidade baixa (`--tijolo-opacidade` ~0.15 claro / ~0.14 escuro).
- **Nunca** tijolo gordinho de desenho animado, retângulo perfeito, contorno grosso e limpo, nem tijolo preenchido ou forte.
- Referência visual: `design/referencia/mockup-claro.jpg` e `mockup-escuro.jpg`.
- Feito em **SVG** (`img/tijolos.svg`, usado como máscara CSS em `.tijolos`). Nunca imagem de banco, nunca PNG pesado. Cor e intensidade pelos tokens: variável `--tijolo-opacidade` em `src/input.css`.
- O texto sobre a textura mantém o contraste dos tokens. Sem animação na v1.

## A caixa do Contato

- **Caixa de papelão gigante no fim da página**, de ponta a ponta, aberta, no traço de grafite. O texto do Contato fica **na face da frente da caixa** (marrom liso), em cima do fundo `brown`, com `on-brown` por cima. O rodapé (GitHub, LinkedIn, Instagram, Currículo, nome e cidade) também fica na caixa.
- Topo da caixa em SVG (abas, interior escuro, borda, fita). Detalhes decorativos: etiqueta com código de barras, duas alças e ícones de embalagem, tudo `aria-hidden`.
- Cores só de tokens: `brown` e tons escuros dele (mistura com preto), contorno mais escuro. Sem laranja, sem pêssego, sem gradiente, sem foto de caixa.
- **Na v1 a caixa fica parada e aberta.** O Felipe faz a animação (abre ao chegar embaixo, talvez soltando as stacks). Ids para animar: `caixa-aba-esq`, `caixa-aba-dir`, `caixa-aba-tras`, `caixa-fundo`, `caixa-borda`, `caixa-fita` (no SVG) e `caixa-corpo` (a frente). Sem JS de animação. `prefers-reduced-motion`: sempre aberta.
- O e-mail e os botões ficam clicáveis qualquer que seja o estado da caixa. Ela é enfeite, não libera conteúdo.

## O gato

- O mascote é o **gato-serpente** do Felipe, um Web Component em `js/cat-snake.js` (`<cat-snake>`), carregado como módulo no fim do `index.html`. O desenho e as animações são dele: **não edite `cat-snake.js`**; quando ele mandar versão nova, só troque o arquivo.
- **Início:** `<cat-snake pose="lie-top">` dentro do `#mascote-slot`, deitado em cima do fim do "Barbosa". Tamanho em `--mascote-largura`, altura da "borda" em `--mascote-y` (em `em` do nome).
- **Contato:** `<cat-snake pose="peek" class="gato-caixa">` espiando de dentro da caixa de papelão; na primeira vez que aparece na tela, a cobra dá um susto (`startle()` em `js/site.js`).
- O `site.js` põe `theme="dark"` nos gatos quando o site está no tema escuro.
- Precisa abrir pelo Live Server (módulo JS não roda em `file://`).

## Movimento

No máximo quatro : rabo do gato, portal dos repositórios de estudo, entrada suave das seções ao rolar, hover dos cards de projeto. A caixa abrindo e fechando só depois da v1. O botão de CV nunca espera animação. `prefers-reduced-motion` desliga tudo.

## Nunca faça

1. Inventar texto, número, projeto, cliente, imagem, logo, link ou tecnologia.
2. Reescrever ou "melhorar" texto do Felipe.
3. Desenhar ou gerar o gato.
4. Usar Python, framework de front-end ou banco de dados.
5. Usar card no Início, Sobre ou Contato.
6. Colocar linha ou borda embaixo da navbar.
7. Fazer parede de logos ou ícones de tecnologia.
8. Esconder projetos atrás de clique.
9. Escrever "estágio", "primeiro ano", "em breve" ou "lorem ipsum".
10. Usar cor fora dos tokens, emoji, gradiente de fundo, marca-texto ou imagem de banco.
11. Usar peach em bloco grande.
12. Escrever o domínio no código.
13. Marcar projeto como "no ar" sem o Felipe dizer.
14. Escrever "estudando" ou "já usei" na lista de tecnologias.
15. Fazer tijolos gordinhos, preenchidos, fortes demais ou apagados atrás do texto.
16. Trocar o cursor: é um ponteiro oliva (tema claro) / creme (tema escuro), com mãozinha em links e botões.
16. Fazer commit de senha, chave ou `.env`.

## Acessibilidade e qualidade

HTML semântico, `alt` nas imagens com conteúdo, `aria-hidden` no decorativo, contraste conforme os tokens, foco visível, navegação por teclado. Teste em 390px e em 1440px, nos dois temas. SEO básico: título e descrição, favicon.

## Antes de entregar

Abra a página nos dois temas e em dois tamanhos e confira: nenhum texto inventado, nenhum item de "Nunca faça" violado, CV baixando, links funcionando.

## Em caso de dúvida

Pergunte ao Felipe. Prefira deixar um espaço vazio a inventar.


## Estudos

Em Tecnologias, as stacks ficam à esquerda e o card verde "Repositórios de estudo" à direita, em forma de **pasta de papel** (aba em cima à esquerda, textura de papel em SVG; o portal aberto tem a mesma textura). O card é um **portal** (inspirado no nick.computer): ao clicar, cresce até a tela inteira (`clip-path` com curva de mola), o título e a seta do card voam até o lugar final (a seta ↗ gira e vira o ←), as stacks ao lado saem de cena, e mostra os 9 repositórios de `content/estudos.yaml`, um por linha, e a seta ← no canto volta (Esc e o voltar do navegador também). **Nunca colocar foto do Felipe no site** — só imagens dos projetos.

## Detalhes combinados

- Projetos abrem só com a etiqueta "projetos" (pequena, mono, oliva), que é o h2 da seção. Sem título grande nem subtítulo (o "cliente real" já aparece no Início e no selo do Nippon).
- Cada card mostra as stacks reais do projeto como etiquetas (tiradas do README/requirements de cada repositório).
- O primeiro parágrafo do Sobre começa com letra capitular grande ("S") em **Fraunces** (serifada, `fonts/fraunces-*.woff2`), em oliva, igual ao site antigo.
- Trajetória e Conquistas ficam num bloco separado do texto do Sobre, com bastante espaço e **sem linha** entre eles.
- O botão do CV se chama **Currículo**, sempre com o ícone de download.
- **Tema padrão: escuro.** Quem entra pela primeira vez vê o escuro; se a pessoa trocar, o navegador lembra.
- O Sobre termina no segundo parágrafo (sem a frase "Quer conversar... Me escreve.", que já está no Contato).
- Trajetória fica alinhada à esquerda e Conquistas mais à direita, com bastante espaço entre as duas.
- No PC os textos são maiores (Sobre, cards, tecnologias, trajetória e conquistas sobem um tamanho a partir de 768px).
- **Navbar sem "FB":** fica **só no topo da página** (não desce junto ao rolar), larga e com fundo transparente. Item ativo em pílula oliva clara. No celular: Currículo, tema e **menu ☰** (abre os links numa pílula com fundo desfocado; fecha ao clicar num link, fora ou com Esc).
- **Stacks dos projetos são links** para o site oficial de cada tecnologia (`content/stack_links.yaml`). No hover a etiqueta enche de oliva, sobe 2px e brilha, como no site antigo.
