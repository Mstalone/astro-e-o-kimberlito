// Funções de ajuda para o Rapier: mundo, grupos de colisão e sensores.
import RAPIER from '@dimforge/rapier2d-compat';
import { CONFIG } from './Config.js';

export { RAPIER };

export function createWorld() {
  const world = new RAPIER.World({ x: 0, y: CONFIG.gravity });
  world.timestep = CONFIG.fixedTimeStep;
  return world;
}

// Grupos de colisão: cada collider diz a que grupo pertence e com que grupos colide.
// O jogador e os inimigos não se empurram fisicamente; o contacto entre eles
// é detetado pelo sensor do inimigo (ver Enemy.js).
const WORLD = 0b001;
const PLAYER = 0b010;
const ENEMY = 0b100;

function groups(member, collidesWith) {
  return (member << 16) | collidesWith;
}

export const GROUPS = {
  player: groups(PLAYER, WORLD | ENEMY), // corpo do jogador
  playerFeet: groups(PLAYER, WORLD), // sensor dos pés: só "vê" o cenário
  enemyBody: groups(ENEMY, WORLD), // corpo do inimigo: só colide com o cenário
  enemyTouch: groups(ENEMY, PLAYER), // sensor do inimigo: só deteta o jogador
};

// Cria um sensor (trigger) fixo no mundo, por exemplo para moedas e espinhos.
export function createSensor(world, colliderDesc, x, y) {
  return world.createCollider(colliderDesc.setTranslation(x, y).setSensor(true));
}
