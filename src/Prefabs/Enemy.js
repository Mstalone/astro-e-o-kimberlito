// Gosma: anda no chão e vira-se nas paredes e nas beiras.
// Se o jogador cair em cima morre, se tocar de lado o jogador perde 1 vida.
import { CONFIG } from '../Scripts/Config.js';
import { RAPIER, GROUPS } from '../Scripts/Physics.js';
import { SpriteAnimator } from '../Animation/SpriteAnimator.js';
import { Entity, LAYER } from './Entity.js';

// Frames de 96x32 px a 40 px por unidade -> plano de 2,4 x 0,8
// (a gosma ocupa só o centro do frame, ~0,9 x 0,55 unidades)
const SPRITE_WIDTH = 96 / 40;
const SPRITE_HEIGHT = 32 / 40;

export class Enemy extends Entity {
  constructor(scene, x, y, speed) {
    super(scene);
    this.x = x;
    this.y = y - 0.2; // nasce assente no fundo do tile
    this.speed = speed;
    this.direction = -1;
    this.deathTimer = -1; // >= 0 enquanto a animação de morte toca

    this.body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(this.x, this.y).lockRotations());
    // Corpo sólido: colide com o cenário, mas não com o jogador
    this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(0.4, 0.3).setFriction(0).setCollisionGroups(GROUPS.enemyBody),
      this.body,
    );
    // Sensor um pouco maior que o corpo: deteta o jogador
    this.addCollider(
      this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(0.42, 0.35).setSensor(true).setCollisionGroups(GROUPS.enemyTouch),
        this.body,
      ),
    );

    this.mesh = this.addSprite(SPRITE_WIDTH, SPRITE_HEIGHT, scene.art.slime.walk.frames[0], LAYER.enemy);
    this.animator = new SpriteAnimator(this.mesh, scene.art.slime);
    this.animator.play('walk');
  }

  onPlayerTouch(player) {
    const landedOnTop = player.velocity.y < 0 && player.bottom > this.y;
    if (landedOnTop) {
      this.removePhysics();
      this.deathTimer = 0;
      this.animator.play('die');
      player.bounce();
      this.scene.addScore(CONFIG.score.stomp);
      this.scene.audio.play('stomp');
    } else {
      player.damage(this.x);
    }
  }

  // Copia a posição do corpo físico (enquanto ainda existe).
  readPosition() {
    if (!this.body) return;
    const p = this.body.translation();
    this.x = p.x;
    this.y = p.y;
  }

  fixedUpdate() {
    if (!this.body) return;
    this.readPosition();
    // Olha para o tile à frente: se for parede ou se não houver chão, vira-se
    const map = this.scene.map;
    const frontX = this.x + this.direction * 0.5;
    const ahead = map.toTile(frontX, this.y);
    const below = map.toTile(frontX, this.y - 0.5);
    if (map.isSolid(ahead.col, ahead.row) || !map.isSolid(below.col, below.row)) {
      this.direction *= -1;
    }
    this.body.setLinvel({ x: this.direction * this.speed, y: this.body.linvel().y }, true);
  }

  update(dt) {
    this.readPosition();
    // A base do frame fica no fundo do corpo (centro - 0,3). O sprite não é espelhado: a gosma é simétrica.
    this.mesh.position.set(this.x, this.y - 0.3 + SPRITE_HEIGHT / 2, LAYER.enemy);
    this.animator.update(dt);

    if (this.deathTimer < 0) return;
    // Desaparece quando a animação de morte chega ao fim
    this.deathTimer += dt;
    const die = this.animator.clips.die;
    if (this.deathTimer >= die.frames.length / die.fps) this.destroy();
  }
}
