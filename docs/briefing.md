# Briefing: site de Felipe Barbosa

Este documento descreve o site completo e diz o que entra na primeira versão. É a fonte das decisões de conteúdo e visual; o `CLAUDE.md` do repositório resume as regras e explica a parte técnica. Última revisão: 07/12/2026 (migração para Astro e respostas do Felipe). Regra geral para qualquer IA que ler isto: **não invente nada**. Texto, número, projeto, cliente, depoimento, imagem, logo e link só existem se estiverem escritos aqui ou nos arquivos de `src/content/` e `design/`. Se faltar algo, deixe o espaço vazio e avise, não preencha.

---

## 1. O que é

Um domínio só, com três áreas e uma home:

| Endereço | Área | Para quem | Estado |
|---|---|---|---|
| `/tecnico` | Portfólio técnico | Recrutadores e entrevistadores | **Primeira versão. Vai ao ar primeiro.** |
| `/aprendizado` | Conteúdo dos vídeos, PDFs, cronogramas, linhas de estudo | Quem vê os vídeos | Depois. Pode nascer quase vazia. |
| `/clientes` | Projetos e um estudo de caso para negócios locais | Donos de barbearia, estética, padaria etc. | Depois. |
| `/` | Home com três caminhos: "Portfólio técnico", "Quero aprender", "Quero um site" | Link da bio do Instagram | Depois. |

Cada área tem um link direto próprio: o CV e o LinkedIn apontam para `/tecnico`, os vídeos para `/aprendizado`, a divulgação para `/clientes`.

**Enquanto só o técnico existe:** `/` redireciona (302, provisório) para `/tecnico`. Não existe página "em breve" nem página vazia. O menu só mostra uma área quando ela estiver pronta.

O `felipebsa.github.io` continua no ar até o site novo estar publicado. Depois, redireciona para o endereço novo.

## 2. Quem é o Felipe

- Nome: **Felipe Barbosa** (igual ao CV, ao LinkedIn e ao GitHub). Não usar "Castro".
- Estudante do técnico em Desenvolvimento de Sistemas, ETEC Vasco Antônio Venchiarutti, Jundiaí, conclusão prevista dez/2028.
- Dev back-end: Python, FastAPI, SQLAlchemy. Trabalha de segunda a sábado, em serviços operacionais e de manutenção, e estuda programação por conta própria desde dez/2024.
- Planos: AI engineering, vender sites para negócios locais (setup mais mensalidade) e criar conteúdo em vídeo.
- Cidade: Jundiaí, SP.
- Inglês: B2.

O rumo para IA não aparece no Início, porque o site ainda não tem projeto de IA que prove isso. A frase de rumo no Sobre ficou de fora por enquanto (07/12/2026: textos mantidos como estão).

## 3. Área técnica: objetivo e ação principal

- Quem visita: recrutador ou entrevistador, com pouco tempo.
- **Ação principal: baixar o CV.** Botão grande no Início, visível desde o primeiro segundo, e também na navbar. O botão se chama **Currículo**, sempre com o ícone de download (nunca "Baixar CV").
- Ações secundárias: LinkedIn e e-mail.
- Frase de contato (só no Contato, não repetir no Sobre): "Quer conversar sobre uma vaga, um projeto ou um site? Me escreve." A palavra "estágio" não aparece em lugar nenhum.
- O CV tem um arquivo por idioma: `public/files/cv.pdf` (português) e `public/files/cv-en.pdf` (inglês). Trocar o CV é trocar o arquivo e rodar `python scripts/cv_para_site.py`. O texto do site não pode contradizer o CV.

## 4. Seções de `/tecnico` (nesta ordem)

Página única, que rola. Ordem na página hoje: Início, Projetos, Tecnologias, Sobre, Contato. Cada seção é uma âncora (`#inicio`, `#projetos`, `#tecnologias`, `#sobre`, `#contato`). Projetos vêm logo depois do Início (decisão do Felipe: são o principal). **Os projetos nunca ficam escondidos atrás de clique**: aparecem logo depois do Início. Texto curto em tudo, porque recrutador não lê texto comprido.

Início e Sobre têm **fundo liso, sem cards** (a sensação de "piscina infinita"), com o fundo de tijolos estilo grafite da seção 8.2. O Contato fecha a página com uma caixa de papelão aberta (seção 4.5), também sem cards. Cards só existem em Projetos e na pasta de Repositórios de estudo.

### 4.1 Início

- Nome: Felipe Barbosa.
- Primeira frase (a que está no site, aprovada em 07/12/2026): "Dev back-end em Python, de Jundiaí. Faço sistemas com FastAPI e PostgreSQL, e um deles roda numa estética automotiva de verdade." Fala só do que ele faz hoje. Nada de "AI engineer".
- Botões: **Currículo** (principal, com ícone de download), Ver projetos (secundário), Falar comigo (secundário, leva a `#contato`). O Falar comigo voltou em 07/12/2026; o Felipe ainda quer conversar sobre ele depois.
- **O mascote fica deitado em cima do nome** (ver seção 8).
- Sem marca-texto em nenhuma frase.
- Não repetir o selo `{ backend developer }` nem o "Olá, eu sou" do site atual.

### 4.2 Projetos

Cada projeto é um **lambe-lambe** colado no muro (decisão do Felipe em 07/12/2026: fica como está no código). Os dados de cada projeto (textos, stacks, links, status) ficam separados do layout, então adicionar um projeto novo (por exemplo, o de IA) é acrescentar um registro, sem copiar HTML.

- **Abertura da seção:** só a etiqueta "projetos" (pequena, mono, oliva), que é o título da seção. Sem título grande nem subtítulo, porque o "cliente real" já aparece no Início e no selo do Nippon.
- **Composição: quatro lambe-lambes** no mesmo papel creme, cada um rasgado num lugar diferente e com o seu hover: Nippon (rasgado em cima e embaixo; o vento levanta a parte de baixo), LOCTIS (lado direito rasgado e um canto faltando; descola de lado), CVVJ (falta um pedaço no canto de cima; desgruda e vem pra frente), Contractsys (borda esquerda rasgada; o papel ondula). Nada de quadros pendurados nem física.
- **Cada cartaz:** imagem do projeto, nome, status como carimbo na cor do projeto, descrição, as **stacks reais** e os links ("Ver site ↗", "Repositório ↗").
- Cada cartaz é colado no muro quando aparece (ao abrir o site ou ao rolar), **um por vez**, e o efeito tem que ser bem visível (pedido do Felipe em 07/12/2026): o papel chega na mão, torto e com a parte de baixo solta, o topo encosta, a parte de baixo bate no muro e o papel é alisado e ajeitado. Cada cartaz tem o próprio gesto e o próprio tempo. Sem efeito de cola escurecendo o papel (o Felipe achou artificial).
- **Stacks como no site antigo:** etiquetas em mono, texto oliva sobre fundo oliva claro, legíveis. Cada uma é **link para o site oficial** da tecnologia. No hover, a etiqueta enche de oliva, sobe 2px e brilha. As stacks foram tiradas do README e do requirements de cada repositório.
- **Nippon Detail & Custom**, selo "Em produção, cliente real". Gestão completa para uma empresa de estética automotiva, em uso real com cliente pagante: autenticação, clientes e veículos, serviços, estoque, financeiro e agenda de entregas. Stack: Python, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic, PostgreSQL, JWT, JavaScript, Chart.js, Railway, Netlify. Links: site https://nippon-detail.netlify.app e repositório https://github.com/felipebsa/Nippon-System.
- **LOCTIS**, selo "MVP pronto, deploy em andamento". SaaS multi-tenant para locadores: imóveis, contratos, clientes e controle financeiro, em espaços isolados por locador. Stack: Python, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic, PostgreSQL, JWT, Pytest, Docker, Next.js, React, TypeScript, Tailwind CSS. Repositório: https://github.com/felipebsa/LocTis. Só o Felipe muda o status para "no ar".
- **CVVJ:** organiza uma coleção de veículos antigos (cadastro, histórico de serviços, upload de imagens, controle de status). Stack: Python, FastAPI, SQLAlchemy 2.0, Pydantic, SQLite, JavaScript. https://github.com/felipebsa/cvvj
- **Contractsys:** gestão de contratos de locação com login e upload de documentos. Stack: Python, Flask, Flask-Login, SQLite, Jinja2, HTML, CSS. https://github.com/felipebsa/Contractsys
- Imagens em `src/assets/img/projetos/<slug>.webp`, tiradas do site antigo do Felipe. Nunca gerar captura de tela, mockup ou imagem de banco.
- Repositórios de estudo **não** são projetos: ficam na pasta da seção 4.4 e, depois, em `/aprendizado`.

### 4.3 Sobre

Mantém o conteúdo atual do site, com as descrições completas (decisão do Felipe para a v1, a revisar depois). Texto vindo do site atual, com estas correções obrigatórias:

- Nunca escrever "primeiro ano" nem o ano do curso. Escrever: "Técnico em Desenvolvimento de Sistemas, ETEC Vasco Antônio Venchiarutti, conclusão prevista dez/2028".
- Sai o quadro "Buscando: Primeiro estágio em Backend". O Sobre termina no segundo parágrafo (a frase de contato fica só no Contato).
- Frase de rumo para IA: fora por enquanto (07/12/2026).

Conteúdo:
- **Sem foto do Felipe.** Decisão dele em 06/12/2026: o site só tem imagens dos projetos.
- **Letra capitular:** o primeiro parágrafo ("Sou estudante...") começa com um "S" grande em **Fraunces** (serifada, a mesma do site antigo), em oliva, com o mesmo tamanho e encaixe do site antigo.
- Texto de apresentação, formação e foco atual (Backend com Python: FastAPI, SQLAlchemy, PostgreSQL).
- **Trajetória**: Eficaz Sociedade de Empreendimentos, dez/2023 até hoje (autônomo, serviços operacionais e de manutenção); estudo autodidata de programação, dez/2024 até hoje; Técnico em Desenvolvimento de Sistemas, 2026 a 2028 (previsto).
- **Trajetória e Conquistas** ficam num bloco separado do texto, com bastante espaço e **sem linha** entre eles. Trajetória alinhada à esquerda; Conquistas mais à direita, com coluna larga o bastante para nenhum item quebrar linha.
- **Conquistas**: Medalha de Prata, OBMASP (mai/2025, SEDUC-SP); Medalha de Bronze, OLISP (jun/2025, SEDUC-SP); Menção Honrosa, OBMEP (out/2025, IMPA); Destaque, OLITEF 68/74 (set/2025, B3 e STN); Certificado de inglês nível B2.

### 4.4 Tecnologias e estudos

Seção em duas colunas no desktop (no celular, uma embaixo da outra). **Sem parede de logos e sem ícones genéricos**: tecnologia é texto.

**Esquerda (cerca de dois terços): as tecnologias do Felipe.** Entram **todas** as que ele usou de verdade, e só elas. A IA nunca acrescenta item. 
- **Principais, em cima**, numa linha, maiores e em destaque: Python, FastAPI, SQL e PostgreSQL (igual à bio do GitHub).
- **Secundárias, embaixo**, em quatro colunas no desktop (2 no tablet, 1 no celular), pequenas e separadas. Cada coluna tem um título pequeno em fonte mono, na cor `brown`. Linguagens: C++, JavaScript, HTML5, CSS3. Frameworks e bibliotecas: Flask, SQLAlchemy, Alembic, JWT, Pydantic, Pytest. Bancos de dados: MySQL, SQLite. Ferramentas e infraestrutura: Git e GitHub, Docker, Linux, Railway, Netlify, Claude Code (VS Code ficou de fora de propósito). Claude Code fica só aqui, nunca nos principais.
- Sem rótulo "estudando" ou "já usei". É uma lista única, com hierarquia só entre principais e secundárias.

**Direita (cerca de um terço): "Repositórios de estudo" em forma de pasta de papel**, alta, na altura do bloco da esquerda. Cor `primary` com texto `on-primary`, **aba em cima à esquerda** ligada à pasta por uma curvinha, e **textura de papel** (granulado fino em SVG, sem emenda). Fechada, mostra título, a frase "Onde pratico o que estou aprendendo antes de aplicar nos projetos." e uma seta ↗. No hover sobe um pouco.

**Portal (inspirado no nick.computer):** ao clicar, a pasta cresce até cobrir a tela inteira com efeito de mola. O título da pasta voa até o topo e cresce, a seta ↗ gira e vira o botão **←**, as tecnologias ao lado descem e somem, e a lista entra em cascata. O portal tem a mesma textura de papel. Mostra os **9 repositórios de estudo**, **um por linha**, cada um com nome, stacks e uma linha de descrição, com link para o GitHub. Fecha pelo ←, por Esc ou pelo voltar do navegador, fazendo tudo ao contrário e voltando para a pasta. Com `prefers-reduced-motion`, abre e fecha sem animação.

Repositórios (ordem da lista): Backend-Learning, architecture-studies, sql-study, hackerrank_studies, JS-Studies, Language-C, frontend-study (link `felipebsa/frotend-study`), ai-study, web-business-study. As descrições de Backend-Learning, sql-study, JS-Studies e Language-C vêm do site antigo; as outras foram traduzidas da tabela do Felipe.

### 4.5 Contato

- E-mail: felipessantosbsa@gmail.com (link `mailto:` e botão "Copiar e-mail").
- GitHub: https://github.com/felipebsa
- LinkedIn: https://www.linkedin.com/in/felipebsa
- Instagram: https://www.instagram.com/felipe__bsa/
- CV (mesmo arquivo da seção 3)
- Jundiaí, SP
- A frase de contato da seção 3.
- **Caixa de papelão gigante** fechando a página, de ponta a ponta, aberta, no traço de grafite, em tons do `brown`. O texto do Contato (título, frase, e-mail, botões e o rodapé) fica **na face da frente da caixa**, em `on-brown` sobre o `brown` liso. Decidido pelo Felipe em 05/12/2026; **substitui a faixa oliva com borda ondulada**. Detalhes decorativos: fita, etiqueta com código de barras, alças e ícones de embalagem.
- Na v1 fica **parada e aberta**. O Felipe faz depois a animação de abrir ao chegar embaixo (talvez soltando as stacks). Ids para animar: `caixa-aba-esq`, `caixa-aba-dir`, `caixa-aba-tras`, `caixa-fundo`, `caixa-borda`, `caixa-fita` e `caixa-corpo`.
- Sem formulário com envio.

## 5. Navegação

- Navbar: Início, Projetos, Tecnologias, Sobre, Contato (mesma ordem da página), botão **Currículo** e botão de tema. **Sem logo "FB".**
- **Comportamento atual mantido** (decisão do Felipe em 07/12/2026): no topo fica larga e com **fundo transparente**. Ao descer, em telas de 1536px ou mais os itens voam em curva pra uma coluna no canto superior esquerdo (Currículo e tema lado a lado embaixo); em telas menores vira uma pílula flutuante com fundo desfocado. **Sem linha ou borda embaixo.**
- Item ativo marcado numa pílula oliva clara. A marcação segue a posição real das seções na página.
- **Celular:** Currículo, tema e botão **☰**. O menu abre os links numa pílula com fundo desfocado (o ☰ vira X) e fecha ao tocar num link, tocar fora ou apertar Esc.
- Cada área tem o seu menu.

## 6. Marca: regra, não sugestão

A marca se chama Design Olivia e mora em `design/` (README, `tokens.json`, componentes, logo, mascote). **A fonte da verdade é `design/tokens.json`.** Não copiar hexadecimais para outro lugar sem necessidade: leia dos tokens. Telas de referência no design: Início claro, Início escuro, Sobre.

Regras que a IA mais erra:
- Tema claro: creme com oliva. Tema escuro: verde-oliva quase preto.
- **Uso das cores:** a maior parte da página em `bg` e `ink`. `primary` (oliva) é a cor de força. `amber` só no botão de Currículo. `peach` só em detalhes pequenos, nunca em bloco grande. `brown` em títulos pequenos. A cor da página vem do conteúdo real (imagens dos projetos, mascote), não de blocos chapados.
- Fontes: Space Grotesk (títulos), Inter (texto), JetBrains Mono (tags, código, stack) e Fraunces só na letra capitular do Sobre. Todas salvas dentro do site, sem Google Fonts.
- **Cursor:** ponteiro oliva no tema claro e creme no escuro, com mãozinha em links e botões.
- Sálvia é só decorativa, **nunca texto**, em nenhum tema.
- Âmbar e pêssego, no tema claro, só como preenchimento, com o texto `on-amber`/`on-peach` por cima. Nunca como cor de texto.
- Marrom, no tema escuro, não serve de texto.
- Roxo só em realce de código, no máximo uns 5% da tela. Não é cor de marca.
- Anel de foco: linha sólida de 2px com 2px de folga, cor `focus`.
- **Sem marca-texto** na v1.
- O roxo escuro do site atual **não existe mais**. Nada do visual antigo se reaproveita.

## 7. Tema claro e escuro

Os dois temas existem na primeira versão. O padrão é **escuro** (decisão do Felipe em 06/12/2026): quem entra pela primeira vez vê o escuro. Botão de trocar de tema na navbar, escolha guardada no navegador (com `try/catch`, porque pode falhar). Todo componente precisa funcionar nos dois temas, usando só tokens.

## 8. O mascote

- Um **gato laranja com rabo de cobra** oliva listrada: o `<cat-snake>`, feito pelo Felipe em `github.com/felipebsa/cat-snake` (decisão de 07/12/2026; substitui a versão em Rive).
- O desenho **MASTER** é do Felipe (`design/mascote/master.png`): gato deitado, um olho em círculo e outro fechado com cicatriz, patas claras, rabo de cobra listrado com olho e sorriso. Toda pose nova segue ele. O mascote usa **as cores do próprio desenho**, não os tokens: é a exceção à regra das cores (decisão do Felipe em 07/12/2026).
- Lugares: deitado **em cima do nome**, no Início (pose `lie-top`), e **espiando de dentro da caixa** do Contato (pose `peek`).
- O movimento é o do próprio componente: a cobra muda de forma sozinha, ondula, mostra a língua e vira para o mouse; o gato respira, pisca e mexe as orelhas. No tema escuro ganha a borda clara e a cobra mais clara do componente. Clicar nele dá um susto. Tamanho e deslocamento em variáveis CSS.
- Desenho e movimento são do repositório do Felipe. A IA nunca inventa personagem, pose ou desenho fora disso, nem emoji, nem imagem de banco.
- É enfeite: não é botão (o clique só dá o susto), não tem texto, fica escondido de leitor de tela.
- Com `prefers-reduced-motion`, fica parado.

## 8.1 Cor e movimento

A página não pode ficar sem vida, mas a cor vem de poucos pontos, todos com tokens:
- O mascote âmbar, o botão de Currículo âmbar e a pasta de estudos em oliva.
- As imagens dos projetos (arquivos dele).
- Caixa do Contato em `brown`, com o texto na face da frente.

Movimento: o mascote; a pasta de estudos abrindo como portal; entrada ao rolar (decisão do Felipe em 07/12/2026: títulos sobem de dentro de uma fenda, listas e textos sobem em cascata e os lambe-lambes são colados um por vez; toca uma vez, quem já está na tela não anima); hover dos lambe-lambes e das stacks; e os desenhos da Trajetória e das Conquistas que animam no hover (mantidos em 07/12/2026; o Felipe vai revisá-los depois). Nada além disso sem o Felipe pedir. A caixa do Contato só abre e fecha depois da v1 (ela substituiu a onda). O botão de CV nunca espera animação. `prefers-reduced-motion` desliga tudo.

## 8.2 Fundo de tijolos

Decidido pelo Felipe em 05/12/2026: **estilo grafite, desenhado à mão**, no **site inteiro, uniforme**, fundo neutro (não amarelado).
- Tijolos retangulares **encostados** (sem junta), só contorno de lápis fino e irregular, com hachuras leves e algumas rachaduras, opacidade baixa.
- No PC, os textos sobem um tamanho a partir de 768px (Sobre, cards, stacks, tecnologias, trajetória e conquistas).
- **Não** usar tijolo gordinho de desenho animado, retângulo perfeito, tijolo preenchido ou forte, nem apagar a textura atrás do texto.
- Referências (direção, não pixel-perfect): `design/referencia/mockup-claro.jpg` e `mockup-escuro.jpg`.
- SVG (`img/tijolos.svg`) usado como máscara CSS. Intensidade na variável `--tijolo-opacidade`. Nunca imagem de banco.
- O texto por cima mantém o contraste dos tokens. Sem animação na v1.

## 9. Stack e estrutura

Decisão do Felipe em 07/12/2026: o site vai crescer (principalmente o `/aprendizado`), então a prioridade é ser **escalável e fácil de manter**, mesmo que fique um pouco mais complexo agora. Substitui a decisão de 05/12 (HTML puro no Live Server).

- **Astro** (gera site estático), **Tailwind CSS 4**, **TypeScript** nos scripts. Frameworks de interface (React etc.) são permitidos quando forem a melhor escolha, só dentro de uma parte específica e explicada no `CLAUDE.md`.
- Mascote em **Web Component** sem biblioteca (`cat-snake.js`).
- **Onde ficam os textos:** projetos, stacks, repositórios de estudo, contatos, trajetória e conquistas em arquivos de dados em `src/content/` (JSON ou Markdown, com tipos); os componentes só montam o layout. Textos corridos de uma seção só (frase do Início, parágrafos do Sobre) podem ficar no componente. Decidido em 07/12/2026.
- Hospedagem: **Netlify** (deploy a cada push, redirecionamento `/` → `/tecnico`). O domínio ainda não foi escolhido; nunca escrever domínio no código.
- Rodar: `npm install` e `npm run dev`. Publicar: `npm run build` (o Netlify faz sozinho).
- Dois idiomas (decidido em 15/12/2026): português em `/tecnico` (o padrão) e inglês em `/en/tecnico`, com botão PT/EN na navbar. Cada página tem o `lang` certo (`pt-BR` ou `en`).
- SEO básico: título e descrição, favicon.
- Acessibilidade: HTML semântico, `alt` nas imagens com conteúdo, contraste conforme os tokens, foco visível, navegação por teclado, `aria-hidden` no que é decorativo.
- Responsivo: testar em 390px e em 1440px, nos dois temas.

A estrutura de pastas e as regras técnicas ficam no `CLAUDE.md`.

## 10. Fora da primeira versão

- A animação dos tijolos e a da caixa do Contato fechando (a abertura entrou em 07/12/2026)
- Qualquer 3D
- `/aprendizado`, `/clientes` e a tela de escolha da home
- Página própria por projeto
- Blog, login, painel de administração, formulário com envio, banco de dados

Se o prazo apertar, **animação e 3D saem primeiro**. O Felipe pretende usar agentes do Claude para acelerar, então o limite real é ter os arquivos pendentes da seção 14.

## 11. Áreas futuras: regras que já valem

- **`/clientes`**: ação principal é **chamar o Felipe no WhatsApp**, com mensagem pré-preenchida. Projetos bem visíveis logo abaixo do topo. Layout com imagens em zigue-zague (referência: devonstank.com, só a estrutura). Os projetos de demonstração levam selo visível **"Conceito"**. O único cliente real hoje é o Nippon e leva o selo **"Cliente real"**. Nunca inventar depoimento, nome de cliente, número ou logo de empresa. No máximo **um efeito 3D por demo**, sempre com versão estática de reserva para celular fraco.
- **`/aprendizado`**: repositórios de estudo, PDFs, cronogramas. Pode nascer quase vazio.
- O técnico e a área de clientes têm estilos de página diferentes (liso e quieto contra imagens em zigue-zague), mas compartilham as mesmas cores, fontes e componentes da marca.

## 12. O que a IA nunca faz

1. Inventar texto, número, projeto, cliente, depoimento, imagem, logo ou link.
2. Inventar o mascote fora do desenho do Felipe.
3. Trazer framework de interface (React, Vue etc.) ou biblioteca nova sem explicar o porquê no `CLAUDE.md` e sem o Felipe aprovar.
4. Usar card no Início, no Sobre ou no Contato.
4b. Colocar foto do Felipe no site.
5. Colocar linha ou borda embaixo da navbar.
6. Fazer parede de logos ou ícones de tecnologia.
7. Esconder projetos atrás de clique.
8. Escrever "estágio", "primeiro ano", "em breve" ou "lorem ipsum".
9. Usar roxo como cor de marca, sálvia como texto, ou âmbar e pêssego como texto no tema claro.
10. Usar emoji, gradiente de fundo ou ilustração de banco de imagens.
11. Escrever o domínio direto no código.
12. Escrever texto das páginas dentro de arquivos Python.
13. Mudar o status de um projeto para "no ar" sem o Felipe dizer.
14. Fazer commit de senha, chave ou arquivo `.env`.
15. Marcar demonstração como cliente real.
16. Escrever "estudando" ou "já usei" na lista de tecnologias, ou acrescentar tecnologia que o Felipe não listou.
17. Usar azul ou qualquer cor fora dos tokens.
18. Usar marca-texto.
19. Reescrever ou "melhorar" texto do Felipe.
20. Usar `peach` em bloco grande, ou imagem de tijolo de banco.

## 13. Decisões em aberto

- **Domínio**: ainda não escolhido nem comprado. Deve combinar com o nome Felipe Barbosa.
- **Botão Falar comigo**: voltou, mas o Felipe quer conversar sobre ele.
- **Animações da Trajetória e Conquistas**: ficam; o Felipe vai revisar.
- Número de WhatsApp para `/clientes`: decidir antes dessa área.

Fechadas em 07/12/2026: navbar como está; lambe-lambes; ordem Início → Projetos → Tecnologias → Sobre → Contato (o menu segue a página); textos em `src/content/`; textos atuais mantidos (frase do Início, sem frase de IA no Sobre, divisão principais/secundárias das stacks); Netlify.

## 14. Pendências do Felipe (arquivos que a IA não pode criar)

- `design/`: README da marca, `tokens.json` (já existe no design), componentes, **logo e mascote** (arquivos)
- `files/cv.pdf` (o CV atual serve)
- Textos do site atual de felipebsa.github.io (Sobre, trajetória, descrições das conquistas), se ele quiser trocar os que estão
- Os textos do site, escritos pelo Felipe (a IA não reescreve). Enquanto isso, vale o texto do site atual e as frases propostas
- Escolher e comprar o domínio
- Atualizar bio e README do perfil do GitHub (ainda dizem "estágio") junto com o CV novo

## 15. Resumo visual (para gerar uma imagem de referência)

Página no tema escuro, fundo verde-oliva quase preto com uma textura de tijolos desenhados a grafite, encostados, de contorno fino e irregular, bem suave. No topo, uma navbar transparente sem logo: links Início, Projetos, Tecnologias, Sobre e Contato à esquerda (o ativo numa pílula oliva clara) e, à direita, o botão âmbar "Currículo" com ícone de download e o botão de tema. No Início, o nome "Felipe Barbosa" bem grande em Space Grotesk e, em cima dele, o espaço do mascote (gato laranja com rabo de cobra oliva). Abaixo, uma frase curta em Inter e três botões ("Currículo" em âmbar, os outros com contorno). Depois, a etiqueta "projetos" e quatro lambe-lambes creme colados no muro, cada um rasgado de um jeito, com status em carimbo e stacks em etiquetas oliva. Depois, Tecnologias: à esquerda, Python, FastAPI, SQL e PostgreSQL grandes em oliva e quatro colunas pequenas com títulos em mono; à direita, uma pasta de papel oliva com aba em cima, "Repositórios de estudo" e uma seta. Depois, o Sobre sem cards e sem foto, com um "S" capitular serifado em oliva, e Trajetória e Conquistas em duas colunas espaçadas. O Contato fecha a página com uma caixa de papelão gigante aberta em marrom, no traço de grafite, com o texto na face da frente. Cores: oliva, creme, marrom, âmbar só no botão e o laranja do gato. Sem roxo, azul, gradiente, emoji, pêssego em bloco grande, foto de pessoa nem logos de tecnologia.
