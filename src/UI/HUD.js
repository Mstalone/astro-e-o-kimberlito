// HUD: vidas, moedas, cristais, pontos, tempo, botões e mensagens.
import { CONFIG } from '../Scripts/Config.js';
import { formatTime } from './Menus.js';

export class HUD {
  constructor(scene) {
    this.scene = scene;
    this.messageTimer = 0;

    this.root = document.createElement('div');
    this.root.className = 'hud';
    this.root.innerHTML = `
      <div class="hud-bar">
        <div class="hud-hearts"></div>
        <div class="hud-center">
          <div class="hud-level">Nível ${scene.levelIndex + 1} — ${scene.level.name}</div>
        </div>
        <div class="hud-right">
          <span><img class="hud-icon" src="./assets/images/desert/Coin.png" alt="Moedas"> <b class="hud-coins"></b></span>
          <span><img class="hud-icon" src="./assets/images/items/Crystal.png" alt="Cristais"> <b class="hud-crystals"></b></span>
          <span>Pontos <b class="hud-score"></b></span>
          <span class="hud-timer">⏱ <b class="hud-time"></b></span>
          <button class="hud-btn hud-mute" title="Som (M)"></button>
          <button class="hud-btn hud-pause" title="Pausa (Esc)">II</button>
        </div>
      </div>
      <div class="hud-message"></div>
      <div class="touch-controls">
        <div>
          <button class="touch-btn" data-action="left">◀</button>
          <button class="touch-btn" data-action="right">▶</button>
        </div>
        <button class="touch-btn touch-jump" data-action="jump">⤒</button>
      </div>`;
    document.getElementById('ui').appendChild(this.root);

    // Elementos que vão mudando
    this.hearts = this.root.querySelector('.hud-hearts');
    this.coins = this.root.querySelector('.hud-coins');
    this.crystals = this.root.querySelector('.hud-crystals');
    this.score = this.root.querySelector('.hud-score');
    this.time = this.root.querySelector('.hud-time');
    this.timer = this.root.querySelector('.hud-timer');
    this.messageBox = this.root.querySelector('.hud-message');
    this.muteButton = this.root.querySelector('.hud-mute');

    this.muteButton.addEventListener('click', () => this.toggleMute());
    this.root.querySelector('.hud-pause').addEventListener('click', () => scene.pause());
    this.createHearts();
    this.setupTouchButtons();
    this.showMuted();
  }

  // Uma imagem de coração por vida; as vidas perdidas ficam esbatidas.
  createHearts() {
    this.heartImages = [];
    for (let i = 0; i < CONFIG.player.maxHP; i++) {
      const img = document.createElement('img');
      img.className = 'hud-heart';
      img.src = './assets/images/items/Heart.png';
      img.alt = 'Vida';
      this.hearts.appendChild(img);
      this.heartImages.push(img);
    }
  }

  // Botões táteis: carregar = premir a ação, largar = soltar.
  setupTouchButtons() {
    const input = this.scene.input;
    for (const button of this.root.querySelectorAll('.touch-btn')) {
      const action = button.dataset.action;
      button.addEventListener('pointerdown', () => input.press(action));
      button.addEventListener('pointerup', () => input.release(action));
      button.addEventListener('pointerleave', () => input.release(action));
    }
  }

  toggleMute() {
    this.scene.audio.toggleMute();
    this.showMuted();
  }

  showMuted() {
    this.muteButton.textContent = this.scene.audio.muted ? '🔇' : '🔊';
  }

  // Mostra uma mensagem curta no centro do ecrã.
  message(text) {
    this.messageBox.textContent = text;
    this.messageBox.classList.add('visible');
    this.messageTimer = 2.5;
  }

  update(dt) {
    const s = this.scene;
    this.heartImages.forEach((img, i) => img.classList.toggle('lost', i >= s.player.hp));
    this.coins.textContent = `${s.coins}/${s.coinsRequired}`;
    this.crystals.textContent = `${s.crystals}/${s.totalCrystals}`;
    this.score.textContent = s.game.score;
    this.time.textContent = formatTime(s.timeLeft);
    this.timer.classList.toggle('warning', s.timeLeft < 30);

    this.messageTimer -= dt;
    if (this.messageTimer <= 0) this.messageBox.classList.remove('visible');
  }
}
