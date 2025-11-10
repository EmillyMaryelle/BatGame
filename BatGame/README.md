Jogo para trabalho de web simples feito com HTML, CSS e JavaScript puro, onde você controla um morceguinho para coletar insetos e evita fantasmas. O objetivo varia conforme a dificuldade selecionada.

## Como Jogar
- Controles: use as teclas `← → ↑ ↓` ou `W A S D` para mover o morcego.
- Impulso: pressione `Barra de espaço` para um leve impulso vertical.
- Iniciar: clique no botão `Iniciar Jogo` na tela inicial.
- Reiniciar: após o fim do jogo, clique em `Jogar novamente`.

## Objetivo por Dificuldade
- Fácil: coletar 8 insetos.
- Normal: coletar 10 insetos.
- Difícil: coletar 12 insetos.
O objetivo atual aparece:
- Na tela inicial, dentro do painel “Objetivo”.
- No HUD do jogo, como “Objetivo: N”.

## Regras e Eventos
- Coletar insetos aumenta a pontuação.
- Tocar em um fantasma reduz uma vida e o frame do jogo fica vermelho rapidamente.
- O jogo termina por vitória (alcança o objetivo) ou derrota (vidas chegam a 0 ou tempo acaba).
- Eventos usados:
  - `click`: para iniciar e reiniciar o jogo.
  - `mouseover`: efeitos visuais em botões e insetos.
  - `keydown/keyup` e `keypress`: movimentação e impulso do morcego.


## Imagens e Assets
- Pasta `img/` com:
  - `fundo.jpg` e `fundo2.jpg` (fundos da área de jogo).
  - `inseto.png` (sprite do inseto).
  - `fantasma.png` (sprite do obstáculo que remove vidas).
- A área de jogo (`#game-area`) usa por padrão `fundo2.jpg` (ajustável em `style.css`).

## Estrutura do Projeto

## Como Executar
- Opção 1 (mais simples): abra o arquivo `index.html` diretamente no navegador.
- Opção 2 (servidor estático): use qualquer servidor local (ex.: Live Server, http-server, etc.).
  - Em Windows, você pode usar um servidor simples (PowerShell, Node, Python) caso já tenha instalado.

## Customizações Comuns
- Mudar objetivo por dificuldade: edite a função `targetScoreForDiff(diff)` em `script.js`.
- Alterar fundo da área de jogo: em `style.css`, seletor `#game-area` (`background: url('img/fundo2.jpg') ...`).
- Ajustar tamanhos de inseto/fantasma: em `style.css`, seletores `.insect` e `.obstacle` (`width`/`height`).
- Paleta de confetes: em `script.js`, função `showConfetti`, altere o array `colors`.

## Tecnologias Usadas
- HTML5 (estrutura das telas/hud)
- CSS3 (layout, paleta de cores, animações, sprites de fundo)
- JavaScript (movimentação, colisão, spawn de insetos/fantasmas, contagem de tempo, vitória/derrota, confetes)

## Observações
- O jogo foi pensado para ser simples e extensível. É possível adicionar níveis, sons, pontuação avançada e sprites animados (spritesheet) substituindo o fallback de emoji do morcego.
- Caso use spritesheet para o morcego, aplique `background-image` e `animation: flap 0.4s steps(6) infinite;` em `.bat`, ajustando `background-size` e `background-position` conforme seus frames.