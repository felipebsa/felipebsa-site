# Fonte Rive do mascote

Projeto do Rive CLI que gera `public/rive/mascote.riv`.

- `scene.rml`: a cena inteira, comentada em português (arte, ossos, animações, state machine, View Model).
- `rive.yaml`: configuração do projeto.

## Como gerar o .riv

1. Copie esta pasta para fora do repositório (ou trabalhe nela).
2. `rive . --verify` para conferir e `rive . --publish=local` para gerar `build/cat-snake.riv`.
3. Copie o arquivo para `public/rive/mascote.riv`.

## Como funciona

- Arte: o master (`design/mascote/master.png`) vetorizado em partes, nas cores do desenho.
- Cobra: corrente de 8 ossos com skin. O corpo é um caminho só, com três traços (contorno, base e listras tracejadas), então dobra liso.
- Movimento em camadas que somam, com períodos que não batem: enrolar 7.1s, ondular-S 5.3s, inclinar 3.7s, e bote + língua em ciclo de 15s.
- Gato: respiração, balanço da cabeça, tremidas das orelhas e piscar do olho em O.
- View Model `Mascote`:
  - `parado`: vai para a pose do master.
  - `escuro`: troca a cor dos contornos.
  - `olharX` e `olharY`: a cobra e a cabeça do gato seguem o mouse.
