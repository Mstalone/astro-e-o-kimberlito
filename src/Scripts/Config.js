// Valores do jogo. As distâncias estão em tiles (1 unidade = 1 tile).
export const CONFIG = {
  fixedTimeStep: 1 / 60, // passo fixo da física (segundos)
  gravity: -30,
  viewHeight: 12, // altura visível da câmara em tiles
  fallDeathY: -3, // abaixo deste y o jogador caiu num buraco

  player: {
    halfWidth: 0.3,
    halfHeight: 0.45,
    // Sprite: 400 px da imagem = 1 unidade (1 tile). O ninja parado fica com ~1,1 de altura,
    // um pouco acima do collider de 0,9 (o capuz passa por cima da cabeça).
    pixelsPerUnit: 400,
    moveSpeed: 6,
    jumpVelocity: 15, // altura do salto ~ v² / (2, 30) ~ 3.7 tiles
    startHP: 3,
    maxHP: 3, // o HUD mostra sempre 3 corações (vidas)
    invulnerableTime: 1.4, // segundos sem sofrer dano depois de ser atingido
    knockback: { x: 6, y: 8, time: 0.25 },
    stompBounce: 11,
  },

  movingPlatform: {
    width: 3,
    thickness: 0.5,
    amplitude: 2.5, // distância máxima ao ponto de origem
    speed: 1.1, // velocidade angular do movimento sinusoidal (rad/s)
  },

  score: {
    coin: 10,
    crystal: 100,
    stomp: 50,
    timeBonusPerSecond: 5,
    hpBonus: 100,
  },
};
