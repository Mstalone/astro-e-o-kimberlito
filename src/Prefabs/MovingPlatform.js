// Plataforma que se move para os lados ('x') ou para cima e baixo ('y').
// Guarda a velocidade para o jogador andar com ela.
import { CONFIG } from '../Scripts/Config.js';
import { RAPIER } from '../Scripts/Physics.js';
import { Entity, LAYER } from './Entity.js';

export class MovingPlatform extends Entity {
  constructor(scene, x, y, axis, phase) {
    super(scene);
    const { width, thickness } = CONFIG.movingPlatform;
    this.isMovingPlatform = true;
    this.axis = axis;
    this.time = phase; // desfasamento para não andarem todas juntas
    this.originX = x;
    this.originY = y + 0.5 - thickness / 2; // o topo coincide com o topo do tile
    this.velocity = { x: 0, y: 0 };

    const start = this.positionAt(this.time);
    this.body = this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(start.x, start.y));
    this.addCollider(this.world.createCollider(RAPIER.ColliderDesc.cuboid(width / 2, thickness / 2), this.body));
    // A textura é um tile quadrado: repete-se (largura / espessura) vezes para não esticar
    scene.theme.platform.repeat.set(width / thickness, 1);
    this.mesh = this.addSprite(width, thickness, scene.theme.platform, LAYER.platform);
  }

  positionAt(time) {
    const offset = Math.sin(time) * CONFIG.movingPlatform.amplitude;
    return this.axis === 'x' ? { x: this.originX + offset, y: this.originY } : { x: this.originX, y: this.originY + offset };
  }

  fixedUpdate(dt) {
    const current = this.body.translation();
    this.time += dt * CONFIG.movingPlatform.speed;
    const next = this.positionAt(this.time);
    this.velocity = { x: (next.x - current.x) / dt, y: (next.y - current.y) / dt };
    this.body.setNextKinematicTranslation(next);
  }

  update() {
    const p = this.body.translation();
    this.mesh.position.set(p.x, p.y, LAYER.platform);
  }
}
