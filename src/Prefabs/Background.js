// Fundo com parallax: a imagem anda mais devagar que a câmara.
// No nível 2 fica mais escura (backgroundTint).
import * as THREE from 'three';

const WIDTH = 80; // largura do plano (cobre ecrãs muito largos)
const HEIGHT = 14; // um pouco mais alto do que a vista da câmara (12)
const REPEAT_EVERY = HEIGHT * (1280 / 960); // a imagem tem 1280x960: mantém a proporção
const SPEED = 0.2; // 0 = parado, 1 = igual ao primeiro plano

export class Background {
  constructor(scene3d, theme) {
    this.map = theme.background.clone(); // cópia: esta cena tem o seu próprio deslocamento
    this.map.repeat.x = WIDTH / REPEAT_EVERY;
    this.map.needsUpdate = true;
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(WIDTH, HEIGHT),
      new THREE.MeshBasicMaterial({ map: this.map, color: theme.backgroundTint }),
    );
    this.mesh.position.z = -30;
    scene3d.add(this.mesh);
  }

  // Coloca o fundo atrás da câmara e desliza a textura.
  update(camera) {
    this.mesh.position.x = camera.position.x;
    this.mesh.position.y = camera.position.y;
    this.map.offset.x = (camera.position.x * SPEED) / REPEAT_EVERY;
  }

  // Liberta a cópia da textura (a mesh é libertada pela cena).
  dispose() {
    this.map.dispose();
  }
}
