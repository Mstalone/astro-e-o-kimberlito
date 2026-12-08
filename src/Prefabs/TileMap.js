// Terreno do nível: colliders para a física e um quadrado com textura por tile.
import * as THREE from 'three';
import { RAPIER } from '../Scripts/Physics.js';
import { Entity, LAYER } from './Entity.js';

export class TileMap extends Entity {
  constructor(scene, map) {
    super(scene);

    // Um collider por cada sequência de tiles sólidos na mesma linha
    // (assim o jogador não prende nas junções entre tiles)
    for (const run of map.solidRuns()) {
      const centerX = run.col + run.length / 2;
      const centerY = map.height - run.row - 0.5;
      this.world.createCollider(RAPIER.ColliderDesc.cuboid(run.length / 2, 0.5).setTranslation(centerX, centerY));
    }
    // Paredes invisíveis nas pontas do nível
    this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 50).setTranslation(-0.5, 0));
    this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 50).setTranslation(map.width + 0.5, 0));

    // Um material por textura (9 peças de terreno + tijolo), partilhados por todos os tiles
    const geometry = new THREE.PlaneGeometry(1, 1);
    const groundMaterials = scene.theme.ground.map((texture) => new THREE.MeshBasicMaterial({ map: texture }));
    const brickMaterial = new THREE.MeshBasicMaterial({ map: scene.theme.brick });

    for (let row = 0; row < map.height; row++) {
      for (let col = 0; col < map.width; col++) {
        const char = map.charAt(col, row);
        let material = null;

        if (char === 'B') {
          material = brickMaterial;
        } else if (char === '#') {
          // Escolhe a peça (canto, lado ou meio) conforme haja ar à volta
          const airUp = !map.isSolid(col, row - 1);
          const airDown = !map.isSolid(col, row + 1);
          const airLeft = !map.isSolid(col - 1, row);
          const airRight = !map.isSolid(col + 1, row);
          const pieceRow = airUp ? 0 : airDown ? 2 : 1;
          const pieceCol = airLeft ? 0 : airRight ? 2 : 1;
          material = groundMaterials[pieceRow * 3 + pieceCol];
        }

        if (material) {
          const tile = new THREE.Mesh(geometry, material);
          const { x, y } = map.toWorld(col, row);
          tile.position.set(x, y, LAYER.terrain);
          scene.scene3d.add(tile);
        }
      }
    }
  }
}
