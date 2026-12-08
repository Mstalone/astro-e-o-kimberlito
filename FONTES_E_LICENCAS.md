# Fontes e Licenças

Registo de todos os recursos externos usados no jogo **Astro e o Kimberlito**
(Desenvolvimento de Jogos Web e Móveis — Licenciatura em Informática Web, Móvel e na Nuvem, UBI).

> Estado atual:
> - **Terreno, tijolos, plataformas móveis e caixa**: tiles do pack *Pixel Platformer Blocks* da Kenney (CC0), ver secção 2.
> - **Personagem jogável**: frames PNG do pack *Ninja Adventure – Free Sprite* da GameArt2D (CC0), ver secção 2.
> - **Gosma (inimigo terrestre)**: sprite sheets do pack *Slime Enemy* de Jovanny "War" Bertó (licença do pack: uso permitido, redistribuição proibida), ver secção 2.
> - **Moeda, espinhos, placas (checkpoint e fim do nível) e imagem de fundo**: imagens fornecidas nas aulas, ver secção 2.
> - **Cristal**: PNG gratuito do Vecteezy (Free License, **atribuição obrigatória**, gerado por IA), ver secção 2.
>   O crédito também aparece no ecrã de Créditos do jogo.
> - **Coração**: PNG gratuito do Vecteezy (Free License, **atribuição obrigatória**, gerado por IA), ver secção 2.
>   O crédito também aparece no ecrã de Créditos do jogo.
> - **Sons**: só ficheiros — 4 efeitos fornecidos nas aulas e a música de fundo, uma faixa comercial **sem licença**
>   (ver secção 3). Não há sons gerados por código.
>
> Sempre que juntares um asset externo, acrescenta uma linha nas tabelas abaixo.

## 1. Bibliotecas de software

| Biblioteca | Versão | Link | Licença |
|---|---|---|---|
| Vite | ^8.4.1 | https://vite.dev | MIT |
| Three.js | ^0.187.0 | https://threejs.org | MIT |
| Rapier 2D (`@dimforge/rapier2d-compat`) | ^0.21.0 | https://rapier.rs | Apache-2.0 |

## 2. Imagens / sprites (`public/assets/images/`)

| Ficheiro | Descrição | Autor | Link da fonte | Licença | Alterações feitas |
|---|---|---|---|---|---|
| `kenney-blocks/sand/tile_0054…0074.png` (9 ficheiros) | Bloco de terreno 3×3 do nível 1 (Mina do Luele) e do menu | Kenney (www.kenney.nl) | https://kenney.nl/assets/pixel-platformer-blocks | CC0 1.0 | Nenhuma (ficheiros individuais copiados da pasta `Tiles/Sand`) |
| `kenney-blocks/rock/tile_0054…0074.png` (9 ficheiros) | Bloco de terreno 3×3 do nível 2 (Mina de Catoca) e do ecrã de derrota | Kenney | https://kenney.nl/assets/pixel-platformer-blocks | CC0 1.0 | Nenhuma (`Tiles/Rock`) |
| `kenney-blocks/stone/tile_0025.png` | Tijolos (`B`) do nível 1 | Kenney | https://kenney.nl/assets/pixel-platformer-blocks | CC0 1.0 | Nenhuma (`Tiles/Stone`) |
| `kenney-blocks/marble/tile_0025.png` | Tijolos (`B`) do nível 2 | Kenney | https://kenney.nl/assets/pixel-platformer-blocks | CC0 1.0 | Nenhuma (`Tiles/Marble`) |
| `kenney-blocks/stone/tile_0005.png` | Plataformas móveis do nível 1 (repetido 6× ao comprido) | Kenney | https://kenney.nl/assets/pixel-platformer-blocks | CC0 1.0 | Nenhuma (`Tiles/Stone`) |
| `kenney-blocks/marble/tile_0005.png` | Plataformas móveis do nível 2 | Kenney | https://kenney.nl/assets/pixel-platformer-blocks | CC0 1.0 | Nenhuma (`Tiles/Marble`) |
| `kenney-blocks/stone/tile_0000.png` | Caixa que o jogador empurra | Kenney | https://kenney.nl/assets/pixel-platformer-blocks | CC0 1.0 | Nenhuma (`Tiles/Stone`) |
| `kenney-blocks/License.txt` | Licença original do pack (versão 1.0, 27-11-2021) | Kenney | — | CC0 1.0 | — |
| `ninja/Idle__000…005.png` (6) | Animação `idle` (ciclo 0→5→1 reaproveita as mesmas imagens) | GameArt2D (pack *Ninja Adventure – Free Sprite*) | https://www.gameart2d.com/ninja-adventure---free-sprites.html · cópia em https://opengameart.org/content/ninja-adventure-free-sprite | CC0 1.0 (confirmado pelo autor do projeto; a pasta recebida não traz ficheiro de licença) | Nenhuma |
| `ninja/Run__000…009.png` (10) | Animação `run` | idem | idem | CC0 1.0 | Nenhuma |
| `ninja/Jump__002.png`, `ninja/Jump__008.png` | Animações `jump` (a subir) e `fall` (a cair) | idem | idem | CC0 1.0 | Nenhuma |
| `ninja/Dead__000.png`, `ninja/Dead__001.png` | Animação `hurt` (recuo ao levar dano) | idem | idem | CC0 1.0 | Recortadas na largura (482 → 280 px) para centrar a figura |
| `ninja/Dead__009.png` | Animação `dead` (ecrã de derrota) | idem | idem | CC0 1.0 | Nenhuma |
| `slime/green-idle.png` | Animação `walk` da gosma (7 frames de 96×32 px) | Jovanny "War" Bertó (@wars_vault), pack *Slime Enemy* | Pack pago do autor (ver `slime/LICENSE.txt`) | Licença do autor: uso comercial e não comercial permitido, modificação permitida, **revenda e redistribuição dos assets proibidas**; crédito facultativo | Nenhuma (só renomeado; original `Idle/Sprite Sheet - Green Idle.png`) |
| `slime/green-death.png` | Animação `die` da gosma (14 frames), quando é pisada | idem | idem | idem | Nenhuma (só renomeado; original `Death/Sprite Sheet - Green Death.png`) |
| `slime/LICENSE.txt` | Licença original do pack | idem | — | — | — |
| `desert/Coin.png` | Moeda (no nível e no ícone do HUD) | Fornecidos nas aulas de Desenvolvimento de Jogos Web e Móveis (projeto-base `jogo2d`, pasta `Sprites/Objects`); autor original não indicado | — | Material fornecido nas aulas para uso nos trabalhos da disciplina (licença original não indicada) | Nenhuma |
| `desert/Spike.png` | Espinhos | idem | — | idem | Nenhuma |
| `desert/SignArrow.png` | Placa de checkpoint | idem | — | idem | Nenhuma |
| `desert/Sign.png` | Placa da linha de chegada (fim do nível) | idem | — | idem | Nenhuma |
| `desert/BG.png` | Imagem de fundo (céu e dunas), com parallax; escurecida no nível 2 | idem | — | idem | Nenhuma (a cor é escurecida no código, não no ficheiro) |
| `items/Crystal.png` | Cristal de kimberlito (objetivo do nível e ícone do HUD) | Rajeshbhai Vaghasiya (gannugraphics) no Vecteezy: *timeless bohemian Crystal quartz NO BACKGROUND…*, ID 60063770 (marcada pelo site como gerada por IA) | [https://www.vecteezy.com/png/60063770-timeless-bohemian-crystal-quartz-no-background-with-transparent-background-expertly-shot](https://www.vecteezy.com/png/60063770-timeless-bohemian-crystal-quartz-no-background-with-transparent-background-expertly-shot) | Vecteezy Free License: uso permitido em projetos digitais com **atribuição obrigatória** ("Crystal PNG by Rajeshbhai Vaghasiya — Vecteezy"); proibido redistribuir o ficheiro isolado ou revendê-lo | Recortada às margens transparentes e reduzida de 4096 px para 256 px |
| `items/Heart.png` | Coração (vidas no HUD e item de +1 vida no nível 2) | Imagivine no Vecteezy: *Ultra Realistic 2D Pixel Heart Icon with Retro Style*, ID 71168527 (marcada pelo site como gerada por IA) | [https://www.vecteezy.com/png/71168527-ultra-realistic-2d-pixel-heart-icon-with-retro-style](https://www.vecteezy.com/png/71168527-ultra-realistic-2d-pixel-heart-icon-with-retro-style) | Vecteezy Free License: uso permitido em projetos digitais com **atribuição obrigatória** ("Heart PNG by Imagivine — Vecteezy"); proibido redistribuir o ficheiro isolado ou revendê-lo | Recortada às margens transparentes e reduzida de 2048 px para 256 px |

**Do pack da gosma, ficaram de fora** (28 ficheiros): as cores azul e vermelha, `Hurt` (a gosma morre com um salto),
`Jump` (a gosma desliza, não salta), as versões `No Flash` da morte e o `README.txt`.

**Da pasta do ninja, ficaram de fora** (90 ficheiros, ações que o jogo não tem): `Attack`, `Jump_Attack`, `Throw`,
`Jump_Throw`, `Kunai.png`, `Glide`, `Climb`, `Slide`, `Idle__006…009` (cópias exatas de 004…001), os restantes frames de
`Jump` e `Dead__002…008`.

**Do pack da Kenney, ficaram de fora** (não combinam com o jogo ou não são precisos): os restantes tiles individuais
(rampas, blocos decorativos e variantes), as 4 folhas `Tilemap/*.png` (usamos ficheiros individuais, mais simples
de carregar), `Preview.png`, `Sample.png` e os atalhos `.url`.

## 3. Sons e música

| Ficheiro | Descrição | Autor | Link da fonte | Licença | Alterações feitas |
|---|---|---|---|---|---|
| `sounds/JumpSound_01.wav` | Salto do jogador (`jump`) | Fornecidos nas aulas de Desenvolvimento de Jogos Web e Móveis (projeto-base `jogo2d`); autor original não indicado | — | Material fornecido nas aulas para uso nos trabalhos da disciplina (licença original não indicada) | Nenhuma |
| `sounds/TreasurePickup.mp3` | Apanhar uma moeda (`coin`) | idem | — | Material fornecido nas aulas para uso nos trabalhos da disciplina (licença original não indicada) | Nenhuma |
| `sounds/Auch.mp3` | Jogador leva dano (`hurt`) | idem | — | Material fornecido nas aulas para uso nos trabalhos da disciplina (licença original não indicada) | Nenhuma |
| `sounds/Collide.mp3` | Saltar em cima de um inimigo (`stomp`) | idem | — | Material fornecido nas aulas para uso nos trabalhos da disciplina (licença original não indicada) | Nenhuma |
| `sounds/astrothunder-loop.mp3` | Música de fundo dos níveis (em loop, pára na pausa e no mute) | Música original: Travis Scott, *Astrothunder* (álbum *Astroworld*, 2018, Cactus Jack / Epic Records). Versão em loop: "ema" ("LOOPED OUTRO") | Descarregado de um vídeo do YouTube através de y2meta (o link do vídeo não ficou registado) | **Sem licença de uso: música protegida por direitos de autor (todos os direitos reservados).** Usada apenas neste trabalho académico, sem distribuição pública | Renomeado (original `Travis Scott - Astrothunder (LOOPED OUTRO) - ema.mp3`) |

## 4. Tipos de letra

Nenhum ficheiro externo: o jogo usa os tipos de letra do sistema (definidos em `src/UI/styles.css`).

## 5. Outros recursos

Nenhum.

## 6. Tutoriais, artigos e documentação consultados

| Título | Link | Para que foi usado |
|---|---|---|
| Documentação do Rapier (JavaScript) | https://rapier.rs/docs/user_guides/javascript/getting_started_js | Corpos, colliders, sensores |
| Rapier — Colliders e sensores | https://rapier.rs/docs/user_guides/javascript/colliders | Sensor dos pés, triggers e grupos de colisão |
| Three.js — TextureLoader | https://threejs.org/docs/#api/en/loaders/TextureLoader | Carregamento dos tiles da Kenney |
| Documentação do Three.js | https://threejs.org/docs/ | Câmara ortográfica, texturas e meshes |
| Guia do Vite | https://vite.dev/guide/ | Configuração e build |

## Lembretes sobre licenças

- **CC0 / Domínio público**: podes usar sem atribuição (mas regista aqui na mesma).
- **CC-BY**: obrigatório indicar o autor (também no ecrã de créditos, se possível).
- **CC-BY-SA**: atribuição + o trabalho derivado tem de usar a mesma licença.
- **CC-BY-NC**: proibido uso comercial (ok para um trabalho académico).
- **Licenças de packs pagos** (ex.: gosma): podes usar no jogo, mas não podes partilhar os ficheiros soltos
  (ex.: num repositório público) nem revendê-los.
- Evita assets sem licença explícita.
