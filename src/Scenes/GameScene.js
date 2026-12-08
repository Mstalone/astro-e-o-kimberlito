// Cena do jogo: cria o nível, corre a física e aplica as regras.
// Estados: 'playing', 'paused' e 'ended'.
import * as THREE from 'three';
import { CONFIG } from '../Scripts/Config.js';
import { createWorld } from '../Scripts/Physics.js';
import { LevelMap } from '../Scripts/LevelBuilder.js';
import { CameraController } from '../Scripts/CameraController.js';
import { LEVELS } from './Levels/index.js';
import { Background } from '../Prefabs/Background.js';
import { TileMap } from '../Prefabs/TileMap.js';
import { Player } from '../Prefabs/Player.js';
import { Enemy } from '../Prefabs/Enemy.js';
import { MovingPlatform } from '../Prefabs/MovingPlatform.js';
import { Collectible, Spikes, Checkpoint, FinishLine, Crate } from '../Prefabs/Items.js';
import { HUD } from '../UI/HUD.js';
import { showPauseMenu, showLevelComplete } from '../UI/Menus.js';

export class GameScene {
  constructor(game) {
    this.game = game;
    this.art = game.art;
    this.audio = game.audio;
    this.input = game.input;
  }

  enter({ levelIndex }) {
    this.levelIndex = levelIndex;
    this.level = LEVELS[levelIndex];
    this.theme = this.art.themes[this.level.theme];
    this.game.levelStartScore = this.game.score;

    // Three.js: cena, câmara e fundo
    this.scene3d = new THREE.Scene();
    this.cameraController = new CameraController();
    this.camera = this.cameraController.camera;
    this.background = new Background(this.scene3d, this.theme);

    // Rapier: mundo de física e "dono" de cada collider (handle -> entidade)
    this.world = createWorld();
    this.owners = new Map();

    // Estado do nível
    this.map = new LevelMap(this.level);
    this.entities = [];
    this.coins = 0;
    this.crystals = 0;
    this.timeLeft = this.level.timeLimit;
    this.elapsed = 0;
    this.accumulator = 0;
    this.timeScale = 1; // 1 = tempo normal, 0 = pausa (tudo o que é gameplay congela)
    this.state = 'playing'; // começa logo a jogar, sem ecrã de introdução
    this.createEntities();

    this.cameraController.levelWidth = this.map.width;
    this.cameraController.levelHeight = this.map.height;

    // Interface
    this.hud = new HUD(this);
    this.audio.playMusic(); // música de fundo durante o nível
  }

  // Cria uma entidade para cada caractere do mapa.
  createEntities() {
    this.entities.push(new TileMap(this, this.map));
    const speed = this.level.enemySpeed;
    let platformCount = 0;
    this.totalCoins = 0;
    this.totalCrystals = 0;

    for (const { char, x, y } of this.map.spawns()) {
      switch (char) {
        case 'P': this.spawnPoint = { x, y }; break;
        case 'o': this.entities.push(new Collectible(this, x, y, 'coin')); this.totalCoins++; break;
        case 'K': this.entities.push(new Collectible(this, x, y, 'crystal')); this.totalCrystals++; break;
        case 'H': this.entities.push(new Collectible(this, x, y, 'heart')); break;
        case '^': this.entities.push(new Spikes(this, x, y)); break;
        case 'E': this.entities.push(new Enemy(this, x, y, speed)); break;
        // Plataformas seguidas ficam desfasadas meia volta (uma vai, a outra vem)
        case '-': this.entities.push(new MovingPlatform(this, x, y, 'x', platformCount++ * Math.PI)); break;
        case '|': this.entities.push(new MovingPlatform(this, x, y, 'y', platformCount++ * Math.PI)); break;
        case 'R': this.entities.push(new Crate(this, x, y)); break;
        case 'C': this.entities.push(new Checkpoint(this, x, y)); break;
        case 'X': this.entities.push(new FinishLine(this, x, y)); break;
        default:
          console.warn(`Caractere desconhecido no nível: "${char}"`);
      }
    }

    this.checkpoint = this.spawnPoint;
    this.player = new Player(this, this.spawnPoint.x, this.spawnPoint.y);
  }

  exit() {
    this.world.free(); // liberta a memória do Rapier (WASM)
    this.audio.stopMusic();
    this.scene3d.traverse((object) => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
    this.background.dispose();
    // As texturas partilhadas (game.art) não se libertam: todas as cenas as usam.
  }

  // Ciclo de jogo
  update(dt) {
    if (this.input.consume('mute')) this.hud.toggleMute();
    if (this.input.consume('pause')) {
      if (this.state === 'playing') this.pause();
      else if (this.state === 'paused') this.resume();
    }

    // Tempo de jogo: em pausa vale 0, por isso animações, física e temporizadores param
    const gameDt = dt * this.timeScale;

    if (this.state === 'playing') {
      // Passo fixo: a física avança sempre em pedaços de 1/60 s,
      // independentemente da velocidade do ecrã
      this.accumulator += gameDt;
      while (this.accumulator >= CONFIG.fixedTimeStep && this.state === 'playing') {
        this.fixedUpdate(CONFIG.fixedTimeStep);
        this.accumulator -= CONFIG.fixedTimeStep;
      }
    }

    // Animações (SpriteAnimator) e efeitos visuais: com gameDt = 0 ficam no frame atual
    for (const entity of this.entities) entity.update(gameDt);
    this.player.update(gameDt);
    this.entities = this.entities.filter((entity) => entity.alive);

    const p = this.player.position;
    this.cameraController.follow(p.x + this.player.facing * 1.5, p.y + 1);
    this.background.update(this.camera);
    this.hud.update(dt);
  }

  fixedUpdate(dt) {
    // 1. Velocidades
    this.player.fixedUpdate(dt, this.input);
    for (const entity of this.entities) entity.fixedUpdate(dt);

    // 2. Física
    this.world.step();
    this.player.checkGround();

    // 3. Triggers em que o jogador está a tocar
    //    (primeiro recolhemos, depois reagimos: não se removem colliders durante a consulta)
    const touched = new Set();
    this.world.intersectionPairsWith(this.player.collider, (other) => {
      const owner = this.owners.get(other.handle);
      if (owner) touched.add(owner);
    });
    for (const owner of touched) owner.onPlayerTouch(this.player);

    // 4. Regras
    if (this.state !== 'playing') return; // ex.: passou a linha de chegada e concluiu o nível
    if (this.player.position.y < CONFIG.fallDeathY) {
      this.player.hp -= 1;
      this.audio.play('hurt');
      this.player.respawn(this.checkpoint.x, this.checkpoint.y);
      this.hud.message('Caíste! −1 vida');
    }
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.player.hp <= 0) this.lose('hp');
    else if (this.timeLeft <= 0) this.lose('time');
  }

  render(renderer) {
    renderer.render(this.scene3d, this.camera);
  }

  resize(width, height) {
    this.cameraController.resize(width, height);
    const p = this.player.position;
    this.cameraController.follow(p.x, p.y + 1, 1);
  }

  // Mudanças de estado
  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.audio.pauseMusic();
    this.timeScale = 0;
    this.pausePanel = showPauseMenu({
      resume: () => this.resume(),
      restart: () => this.game.restartLevel(this.levelIndex),
      menu: () => this.game.changeScene('menu'),
    });
  }

  resume() {
    if (this.state !== 'paused') return;
    this.pausePanel.remove();
    this.input.reset();
    this.accumulator = 0;
    this.timeScale = 1;
    this.audio.playMusic();
    this.state = 'playing';
  }

  // Perdeu: mostra o Astro magoado durante 1 segundo e passa à cena de derrota.
  lose(reason) {
    this.state = 'ended';
    this.player.hp = Math.max(this.player.hp, 0);
    this.player.frozen = true;
    this.audio.stopMusic();
    this.hud.message(reason === 'time' ? 'O tempo acabou!' : 'Ficaste sem vida!');
    setTimeout(() => this.game.changeScene('defeat', { levelIndex: this.levelIndex }), 1000);
  }

  // Chamado pela linha de chegada quando os objetivos estão cumpridos.
  completeLevel() {
    this.state = 'ended';
    this.player.frozen = true;
    this.audio.stopMusic();

    const timeBonus = Math.floor(this.timeLeft) * CONFIG.score.timeBonusPerSecond;
    const hpBonus = this.player.hp * CONFIG.score.hpBonus;
    this.game.score += timeBonus + hpBonus;
    const summary = {
      name: this.level.name,
      time: this.elapsed,
      coins: this.coins,
      totalCoins: this.totalCoins,
      crystals: this.crystals,
      totalCrystals: this.totalCrystals,
      timeBonus,
      hpBonus,
      isLast: this.levelIndex === LEVELS.length - 1,
    };
    this.game.levelStats.push(summary);

    showLevelComplete(this.game, summary, () => {
      if (summary.isLast) this.game.changeScene('victory');
      else this.game.changeScene('game', { levelIndex: this.levelIndex + 1 });
    });
  }

  // Métodos usados pelos prefabs
  addScore(points) {
    this.game.score += points;
  }

  collectCoin() {
    this.coins++;
    this.addScore(CONFIG.score.coin);
    this.audio.play('coin');
    if (this.coins === this.coinsRequired) this.announceObjectives();
  }

  // Um cristal foi apanhado (é preciso apanhar todos).
  collectCrystal() {
    this.crystals++;
    this.addScore(CONFIG.score.crystal);
    this.audio.play('coin');
    if (this.crystals === this.totalCrystals) this.announceObjectives();
    else this.hud.message(`Cristal ${this.crystals}/${this.totalCrystals}!`);
  }

  // Mensagem quando o último objetivo fica cumprido.
  announceObjectives() {
    if (this.objectivesDone()) this.hud.message('Objetivos cumpridos: vai até ao fim do nível!');
  }

  setCheckpoint(x, y) {
    this.checkpoint = { x, y };
    this.hud.message('Checkpoint guardado!');
  }

  get coinsRequired() {
    return Math.min(this.level.objectives.coins, this.totalCoins);
  }

  // Objetivos do nível: moedas suficientes e todos os cristais.
  objectivesDone() {
    return this.coins >= this.coinsRequired && this.crystals >= this.totalCrystals;
  }

  // Texto com o que falta, por exemplo "faltam 5 moedas e 1 cristal".
  objectiveText() {
    const coins = this.coinsRequired - this.coins;
    const crystals = this.totalCrystals - this.crystals;
    const parts = [];
    if (coins > 0) parts.push(`${coins} ${coins === 1 ? 'moeda' : 'moedas'}`);
    if (crystals > 0) parts.push(`${crystals} ${crystals === 1 ? 'cristal' : 'cristais'}`);
    return `faltam ${parts.join(' e ')}`;
  }
}
