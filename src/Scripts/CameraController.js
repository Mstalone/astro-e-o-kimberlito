// Câmara 2D que segue o jogador sem sair do nível.
import * as THREE from 'three';
import { CONFIG } from './Config.js';

export class CameraController {
  constructor() {
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    this.camera.position.z = 50;
    this.viewHeight = CONFIG.viewHeight;
    this.viewWidth = this.viewHeight;
    this.levelWidth = Infinity;
    this.levelHeight = Infinity;
  }

  // Ajusta a área visível à proporção do ecrã.
  resize(width, height) {
    this.viewWidth = this.viewHeight * (width / height);
    this.camera.left = -this.viewWidth / 2;
    this.camera.right = this.viewWidth / 2;
    this.camera.top = this.viewHeight / 2;
    this.camera.bottom = -this.viewHeight / 2;
    this.camera.updateProjectionMatrix();
  }

  // Move a câmara em direção a (x, y). smooth = 1 coloca-a lá de imediato.
  follow(x, y, smooth = 0.1) {
    const halfW = this.viewWidth / 2;
    const halfH = this.viewHeight / 2;
    const targetX = THREE.MathUtils.clamp(x, halfW, Math.max(halfW, this.levelWidth - halfW));
    const targetY = THREE.MathUtils.clamp(y, halfH, Math.max(halfH, this.levelHeight - halfH));
    this.camera.position.x += (targetX - this.camera.position.x) * smooth;
    this.camera.position.y += (targetY - this.camera.position.y) * smooth;
  }
}
