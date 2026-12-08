// Classe base dos objetos do nível.
// fixedUpdate = física, update = visual, onPlayerTouch = o jogador tocou no trigger.
import * as THREE from 'three';

// Profundidade (eixo Z) de cada tipo de objeto: maior = mais à frente
export const LAYER = { terrain: 0, decor: 0.5, item: 1, platform: 1.2, enemy: 2, player: 3 };

export class Entity {
  constructor(scene) {
    this.scene = scene; // a GameScene
    this.world = scene.world;
    this.alive = true;
    this.body = null;
    this.colliders = [];
    this.meshes = [];
  }

  // Cria um retângulo com textura (sprite) e junta-o à cena 3D.
  addSprite(width, height, texture, z) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
    );
    mesh.position.z = z;
    this.scene.scene3d.add(mesh);
    this.meshes.push(mesh);
    return mesh;
  }

  // Regista um collider desta entidade para que a GameScene saiba a quem pertence.
  addCollider(collider) {
    this.colliders.push(collider);
    this.scene.owners.set(collider.handle, this);
    return collider;
  }

  // Tira a entidade do mundo de física (continua visível).
  removePhysics() {
    for (const collider of this.colliders) {
      this.scene.owners.delete(collider.handle);
      if (!this.body) this.world.removeCollider(collider, false);
    }
    if (this.body) this.world.removeRigidBody(this.body); // remove também os colliders do corpo
    this.body = null;
    this.colliders = [];
  }

  // Remove a entidade por completo (física + visual).
  destroy() {
    this.removePhysics();
    for (const mesh of this.meshes) {
      this.scene.scene3d.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.alive = false;
  }

  fixedUpdate() {}
  update() {}
  onPlayerTouch() {}
}
