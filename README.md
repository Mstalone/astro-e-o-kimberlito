# Astro e o Kimberlito

Jogo 2D de plataformas feito com Vite, Three.js e Rapier 2D para a cadeira de
Desenvolvimento de Jogos Web e Móveis (UBI).

## Como correr

```bash
npm install
npm run dev
```

Para gerar a versão final (pasta `dist/`): `npm run build`

## Controlos

- Mover: setas ou A / D
- Saltar: espaço, seta para cima ou W
- Pausa: Esc ou P
- Som: M

No telemóvel aparecem botões no ecrã.

## Níveis

- Nível 1 (Mina do Luele, 3 minutos): apanhar 30 moedas e os 3 cristais e chegar à placa do fim.
- Nível 2 (Mina de Catoca, 4 minutos): 20 moedas e os 3 cristais. Tem um coração que dá uma vida,
  uma caixa para empurrar, gosmas mais rápidas e plataformas verticais.

Saltar em cima de uma gosma mata-a. Tocar-lhe de lado, nos espinhos ou cair num buraco tira uma vida.
Perde-se o jogo sem vidas ou sem tempo.

## Organização do código

- `src/Scripts/` - classe Game, configuração, física, teclado, som, câmara e leitura dos níveis
- `src/Scenes/` - menu, jogo, vitória, derrota e os níveis (`Levels/`)
- `src/Prefabs/` - jogador, gosma, objetos, plataformas, terreno e fundo
- `src/Animation/` - carregamento das imagens e animação dos sprites
- `src/UI/` - menus, HUD, créditos e CSS
- `public/assets/` - imagens e sons

## Física

- O jogador e as gosmas são corpos dinâmicos do Rapier sem rotação. Mexem-se com `setLinvel`.
- O jogador tem um sensor nos pés para saber se está no chão.
- Moedas, cristais, corações, espinhos e placas são sensores. Depois de cada `world.step()`
  vejo em que sensores o jogador está a tocar com `intersectionPairsWith`.
- A física corre com passo fixo de 1/60 s. Na pausa o tempo do jogo fica a 0.

As fontes das imagens e dos sons estão em `FONTES_E_LICENCAS.md`.
