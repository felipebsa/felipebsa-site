# Site de Felipe Barbosa (estático)

Abra a pasta no VS Code, botão direito em `index.html` > **Open with Live Server**.

- **Textos e links:** direto no `index.html`.
- **Cores:** `css/tokens.css` (tema claro e escuro).
- **Tijolos:** intensidade em `--tijolo-opacidade` no `css/site.css` (procure o nome; fica no começo, ou em `src/input.css` se for recompilar).
- **Gato (espaço reservado):** `<div id="mascote-slot">` no Início; tamanho e posição em `--mascote-*`.
- **Caixa do Contato:** ids `caixa-aba-esq`, `caixa-aba-dir`, `caixa-aba-tras`, `caixa-fundo`, `caixa-borda`, `caixa-fita` e `caixa-corpo` para animar.
- **Currículo:** os botões abrem um visor com a imagem `img/cv.webp` e o botão "Baixar PDF" baixa `files/cv.pdf`. Trocou o PDF? Rode `python scripts/cv_para_site.py` (precisa de `pip install pymupdf pillow`): ele refaz a imagem e imprime os links clicáveis pra colar no `index.html`, entre os comentários `CV-LINKS`.
- **Mudou classes do Tailwind?** `npm install` e depois `npm run css`.

Faltam, para colocar nas pastas:
- `img/felipe.jpg` e imagens dos projetos em `img/projects/` (hoje o Sobre e os cards saem só com texto)
- lista dos repositórios de estudo (o card fica fechado, sem seta, até lá)
