// Objetos do nível: moeda, cristal, coração, espinhos, checkpoint,
// linha de chegada e caixa.
import { RAPIER, createSensor } from '../Scripts/Physics.js';
import { CONFIG } from '../Scripts/Config.js';
import { Entity, LAYER } from './Entity.js';

// Moeda, cristal ou coração: flutua e desaparece quando o jogador lhe toca.
export class Collectible extends Entity {
  constructor(scene, x, y, type) {
    super(scene);
    this.type = type; // 'coin', 'crystal' ou 'heart'
    this.y = y;
    this.time = Math.random() * 6; // para não flutuarem todos ao mesmo tempo
    this.collectedTime = -1;

    const texture = scene.art[type];
    const width = type === 'crystal' ? 0.9 : 0.8;
    const height = width * (texture.image.height / texture.image.width);
    this.addCollider(createSensor(this.world, RAPIER.ColliderDesc.ball(width * 0.45), x, y));
    this.mesh = this.addSprite(width, height, texture, LAYER.item);
    this.mesh.position.x = x;
  }

  onPlayerTouch(player) {
    this.removePhysics();
    this.collectedTime = 0;

    if (this.type === 'coin') {
      this.scene.collectCoin();
    } else if (this.type === 'crystal') {
      this.scene.collectCrystal();
    } else {
      player.heal();
      this.scene.audio.play('coin');
      this.scene.hud.message('+1 vida!');
    }
  }

  update(dt) {
    this.time += dt;
    if (this.collectedTime < 0) {
      this.mesh.position.y = this.y + Math.sin(this.time * 3) * 0.08;
      return;
    }
    // Depois de apanhado sobe, cresce e desaparece
    this.collectedTime += dt;
    const t = Math.min(this.collectedTime / 0.25, 1);
    this.mesh.position.y = this.y + t * 0.6;
    this.mesh.scale.setScalar(1 + t * 0.6);
    this.mesh.material.opacity = 1 - t;
    if (t === 1) this.destroy();
  }
}

// Põe uma imagem assente no chão do tile, sem a esticar.
function addGroundSprite(entity, texture, width, x, y, z) {
  const height = width * (texture.image.height / texture.image.width);
  const mesh = entity.addSprite(width, height, texture, z);
  mesh.position.set(x, y - 0.5 + height / 2, z);
  return mesh;
}

export class Spikes extends Entity {
  constructor(scene, x, y) {
    super(scene);
    this.x = x;
    // O sensor ocupa só a metade de baixo do tile (onde estão as pontas)
    this.addCollider(createSensor(this.world, RAPIER.ColliderDesc.cuboid(0.4, 0.2), x, y - 0.3));
    addGroundSprite(this, scene.art.spike, 1, x, y, LAYER.decor);
  }

  onPlayerTouch(player) {
    player.damage(this.x);
  }
}

export class Checkpoint extends Entity {
  constructor(scene, x, y) {
    super(scene);
    this.x = x;
    this.y = y;
    this.addCollider(createSensor(this.world, RAPIER.ColliderDesc.cuboid(0.4, 1), x, y));
    addGroundSprite(this, scene.art.checkpoint, 1.1, x, y, LAYER.decor);
  }

  onPlayerTouch() {
    this.removePhysics(); // só ativa uma vez
    this.scene.setCheckpoint(this.x, this.y);
  }
}

export class FinishLine extends Entity {
  constructor(scene, x, y) {
    super(scene);
    this.messageCooldown = 0;
    // Sensor alto: apanha o jogador mesmo que passe a saltar
    this.addCollider(createSensor(this.world, RAPIER.ColliderDesc.cuboid(0.4, 3), x, y + 2.5));
    addGroundSprite(this, scene.art.finish, 1.1, x, y, LAYER.decor);
  }

  onPlayerTouch() {
    if (this.scene.objectivesDone()) {
      this.scene.completeLevel();
    } else if (this.messageCooldown <= 0) {
      this.messageCooldown = 2; // não repetir a mensagem em todos os frames
      this.scene.hud.message(`Ainda não: ${this.scene.objectiveText()}`);
    }
  }

  update(dt) {
    this.messageCooldown -= dt;
  }
}

export class Crate extends Entity {
  constructor(scene, x, y) {
    super(scene);
    this.startX = x;
    this.startY = y;
    this.body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y).lockRotations());
    this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.48, 0.48).setFriction(0.6), this.body);
    this.mesh = this.addSprite(0.96, 0.96, scene.art.crate, LAYER.item);
  }

  fixedUpdate() {
    // Se cair num buraco, volta ao sítio inicial
    if (this.body.translation().y < CONFIG.fallDeathY) {
      this.body.setTranslation({ x: this.startX, y: this.startY }, true);
      this.body.setLinvel({ x: 0, y: 0 }, true);
    }
  }

  update() {
    const p = this.body.translation();
    this.mesh.position.set(p.x, p.y, LAYER.item);
  }
}
