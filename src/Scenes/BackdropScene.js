// Cenário animado por trás dos menus (menu, vitória e derrota).
import * as THREE from 'three';
import { CameraController } from '../Scripts/CameraController.js';
import { Background } from '../Prefabs/Background.js';
import { SpriteAnimator, fitToImage } from '../Animation/SpriteAnimator.js';
import { CONFIG } from '../Scripts/Config.js';

export class BackdropScene {
  constructor(game) {
    this.game = game;
  }
  createBackdrop(themeName, animation, speed) {
    this.speed = speed;
    const theme = this.game.art.themes[themeName];
    this.scene3d = new THREE.Scene();
    this.cameraController = new CameraController();
    this.camera = this.cameraController.camera;
    this.camera.position.y = 4.5;
    this.background = new Background(this.scene3d, theme);

    // Chão: uma faixa com a peça do topo e duas com a peça do meio do bloco de terreno
    this.ground = new THREE.Group();
    this.groundTextures = []; // cópias próprias desta cena (libertadas em exit)
    [[1, 0.5], [4, -0.5], [4, -1.5]].forEach(([piece, y]) => {
      const texture = theme.ground[piece].clone();
      texture.wrapS = THREE.RepeatWrapping;
      texture.repeat.x = 80; // 80 tiles quadrados numa faixa de 80x1
      texture.needsUpdate = true;
      this.groundTextures.push(texture);
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(80, 1), new THREE.MeshBasicMaterial({ map: texture }));
      strip.position.y = y;
      this.ground.add(strip);
    });
    this.scene3d.add(this.ground);

    // Astro
    const geometry = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); // origem nos pés
    this.astro = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ transparent: true }));
    this.astro.position.set(0, 1, 3); // pés em cima do chão (topo da faixa de cima)
    this.scene3d.add(this.astro);
    this.animator = new SpriteAnimator(this.astro, this.game.art.player);
    this.animator.play(animation);
  }

  // Liberta a memória da GPU usada pelas meshes e pelas texturas copiadas desta cena.
  exit() {
    this.scene3d.traverse((object) => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
    this.groundTextures.forEach((texture) => texture.dispose());
    this.background.dispose();
  }

  update(dt) {
    if (this.game.input.consume('mute')) this.game.audio.toggleMute();
    this.camera.position.x += this.speed * dt;
    const x = this.camera.position.x;
    this.ground.position.x = Math.floor(x); // alinhado aos tiles para a textura não "escorregar"
    this.astro.position.x = x - this.cameraController.viewWidth * 0.25;
    this.animator.update(dt);
    fitToImage(this.astro, CONFIG.player.pixelsPerUnit);
    this.background.update(this.camera);
  }

  render(renderer) {
    renderer.render(this.scene3d, this.camera);
  }

  resize(width, height) {
    this.cameraController.resize(width, height);
  }
}
