// Classe principal: renderer, ciclo do jogo e troca de cenas.
import * as THREE from 'three';
import { RAPIER } from './Physics.js';
import { Input } from './Input.js';
import { AudioManager } from './AudioManager.js';
import { createArt } from '../Animation/Art.js';
import { clearUI } from '../UI/Menus.js';
import { MainMenuScene } from '../Scenes/MainMenuScene.js';
import { GameScene } from '../Scenes/GameScene.js';
import { VictoryScene } from '../Scenes/VictoryScene.js';
import { DefeatScene } from '../Scenes/DefeatScene.js';

const SCENES = {
  menu: MainMenuScene,
  game: GameScene,
  victory: VictoryScene,
  defeat: DefeatScene,
};

export class Game {
  constructor(container) {
    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.input = new Input();
    this.audio = new AudioManager();

    // Estado da sessão de jogo (entre níveis)
    this.score = 0;
    this.levelStartScore = 0; // para reiniciar um nível com a pontuação que tinha
    this.levelStats = []; // resumo de cada nível concluído

    this.scene = null; // cena atual
    this.nextScene = null; // mudança de cena pedida

    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  // Carrega o WASM do Rapier e a arte, e abre o menu.
  async init() {
    await RAPIER.init(); // o Rapier é WASM e tem de carregar primeiro
    this.art = await createArt(); // espera pelo carregamento das imagens
    this.changeScene('menu');
  }

  start() {
    let lastTime = performance.now();
    const loop = (time) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1); // limita saltos grandes (separador escondido)
      lastTime = time;

      this.applySceneChange();
      this.scene.update(dt);
      this.scene.render(this.renderer);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // Pede uma mudança de cena. Só é aplicada no início do próximo frame,
  // para nunca destruirmos uma cena a meio do seu próprio update.
  changeScene(name, data = {}) {
    this.nextScene = { name, data };
  }

  applySceneChange() {
    if (!this.nextScene) return;
    const { name, data } = this.nextScene;
    this.nextScene = null;

    this.scene?.exit();
    this.input.reset();
    clearUI();

    this.scene = new SCENES[name](this);
    this.scene.enter(data);
    this.scene.resize(this.width, this.height);
  }

  // Repete um nível com a pontuação que se tinha ao começá-lo.
  restartLevel(levelIndex) {
    this.score = this.levelStartScore;
    this.changeScene('game', { levelIndex });
  }

  // Começa um jogo novo a partir de um nível.
  newGame(levelIndex = 0) {
    this.score = 0;
    this.levelStats = [];
    this.changeScene('game', { levelIndex });
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.renderer.setSize(this.width, this.height);
    this.scene?.resize(this.width, this.height);
  }
}
