// Jogador (Astro). Corpo dinâmico do Rapier sem rotação.
// Tem um sensor nos pés para saber se está no chão (só salta no chão).
import { CONFIG } from '../Scripts/Config.js';
import { RAPIER, GROUPS } from '../Scripts/Physics.js';
import { SpriteAnimator, fitToImage } from '../Animation/SpriteAnimator.js';
import { Entity, LAYER } from './Entity.js';

export class Player extends Entity {
  constructor(scene, x, y) {
    super(scene);
    const { halfWidth, halfHeight } = CONFIG.player;
    this.halfHeight = halfHeight;

    // Corpo dinâmico que não roda
    this.body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y).lockRotations());

    // Collider do corpo: cantos ligeiramente arredondados para não prender nas arestas,
    // e atrito 0 para não ficar "colado" às paredes quando salta contra elas
    this.collider = this.world.createCollider(
      RAPIER.ColliderDesc.roundCuboid(halfWidth - 0.05, halfHeight - 0.05, 0.05)
        .setFriction(0)
        .setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min)
        .setCollisionGroups(GROUPS.player),
      this.body,
    );

    // Sensor dos pés (mais estreito que o corpo para não detetar paredes)
    this.feet = this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(halfWidth * 0.8, 0.08)
        .setTranslation(0, -halfHeight)
        .setSensor(true)
        .setCollisionGroups(GROUPS.playerFeet),
      this.body,
    );

    this.hp = CONFIG.player.startHP;
    this.facing = 1; // 1 = direita, -1 = esquerda
    this.onGround = false;
    this.platform = null; // plataforma móvel onde está de pé (se houver)
    this.hurtTimer = 0; // tempo em que não controla o movimento (empurrão)
    this.invulnerableTimer = 0;
    this.frozen = false; // true no fim do nível (ganhou ou perdeu)

    this.mesh = this.addSprite(1, 1, scene.art.player.idle.frames[0], LAYER.player);
    this.mesh.geometry.translate(0, 0.5, 0); // origem do plano nos pés
    this.animator = new SpriteAnimator(this.mesh, scene.art.player);
    this.animator.play('idle');
  }

  get position() {
    return this.body.translation();
  }

  get velocity() {
    return this.body.linvel();
  }

  get bottom() {
    return this.position.y - this.halfHeight;
  }

  // Movimento e salto (antes do world.step).
  fixedUpdate(dt, input) {
    this.hurtTimer = Math.max(0, this.hurtTimer - dt);
    this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    if (this.hurtTimer > 0) return; // durante o empurrão a física decide o movimento

    const velocity = this.velocity;
    const direction = this.frozen ? 0 : input.horizontal;
    if (direction !== 0) this.facing = direction;

    let vx = direction * CONFIG.player.moveSpeed;
    if (this.platform) vx += this.platform.velocity.x; // acompanha a plataforma móvel

    let vy = velocity.y;
    if (!this.frozen && input.consume('jump') && this.onGround) {
      vy = CONFIG.player.jumpVelocity;
      this.scene.audio.play('jump');
    }

    this.body.setLinvel({ x: vx, y: vy }, true);
  }

  // Depois do world.step: o sensor dos pés está a tocar em algo sólido?
  checkGround() {
    this.onGround = false;
    this.platform = null;
    this.world.intersectionPairsWith(this.feet, (other) => {
      if (other.isSensor()) return; // moedas, espinhos, etc. não contam como chão
      this.onGround = true;
      const owner = this.scene.owners.get(other.handle);
      if (owner?.isMovingPlatform) this.platform = owner;
    });
  }

  // Sofre dano vindo da posição x = fromX (empurrão para o lado oposto).
  damage(fromX) {
    if (this.invulnerableTimer > 0 || this.hp <= 0 || this.frozen) return;
    const { knockback, invulnerableTime } = CONFIG.player;
    this.hp -= 1;
    this.invulnerableTimer = invulnerableTime;
    this.hurtTimer = knockback.time;
    const away = this.position.x < fromX ? -1 : 1;
    this.body.setLinvel({ x: away * knockback.x, y: knockback.y }, true);
    this.scene.audio.play('hurt');
  }

  // Recupera 1 de vida (sem passar do máximo).
  heal() {
    this.hp = Math.min(this.hp + 1, CONFIG.player.maxHP);
  }

  // Ressalto depois de saltar em cima de um inimigo.
  bounce() {
    this.body.setLinvel({ x: this.velocity.x, y: CONFIG.player.stompBounce }, true);
  }

  // Volta a aparecer noutro sítio (ex.: checkpoint depois de cair).
  respawn(x, y) {
    this.body.setTranslation({ x, y }, true);
    this.body.setLinvel({ x: 0, y: 0 }, true);
    this.invulnerableTimer = CONFIG.player.invulnerableTime;
  }

  // Visual: posição do sprite, direção, piscar e animação.
  update(dt) {
    const p = this.position;
    this.mesh.position.x = p.x;
    this.mesh.position.y = p.y - this.halfHeight; // pés do sprite no fundo do collider
    this.mesh.visible = this.invulnerableTimer === 0 || Math.floor(this.invulnerableTimer * 12) % 2 === 0;

    // Escolha da animação a partir do estado físico
    const v = this.velocity;
    const ownSpeed = Math.abs(v.x - (this.platform?.velocity.x ?? 0));
    if (this.hurtTimer > 0 || this.hp <= 0) this.animator.play('hurt');
    else if (!this.onGround) this.animator.play(v.y > 0 ? 'jump' : 'fall');
    else this.animator.play(ownSpeed > 0.5 ? 'run' : 'idle');
    this.animator.update(dt);
    fitToImage(this.mesh, CONFIG.player.pixelsPerUnit, this.facing);
  }
}
