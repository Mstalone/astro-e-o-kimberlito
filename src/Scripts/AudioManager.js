// Efeitos sonoros e música de fundo.
const SOUNDS = './assets/sounds/';

// Nome do efeito no jogo -> ficheiro
const SOUND_FILES = {
  jump: 'JumpSound_01.wav',
  coin: 'TreasurePickup.mp3',
  hurt: 'Auch.mp3',
  stomp: 'Collide.mp3',
};

// Música de fundo (toca em loop durante os níveis)
const MUSIC_FILE = 'astrothunder-loop.mp3';

export class AudioManager {
  constructor() {
    this.muted = localStorage.getItem('astro-muted') === '1';

    this.sounds = {};
    for (const [name, file] of Object.entries(SOUND_FILES)) {
      this.sounds[name] = new Audio(SOUNDS + file);
      this.sounds[name].volume = 0.6;
    }

    this.music = new Audio(SOUNDS + MUSIC_FILE);
    this.music.loop = true;
    this.music.volume = 0.3;
    this.musicOn = false; // a cena de jogo quer música a tocar?
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('astro-muted', this.muted ? '1' : '0');
    this.updateMusic();
  }

  playMusic() {
    this.musicOn = true;
    this.updateMusic();
  }

  pauseMusic() {
    this.musicOn = false;
    this.updateMusic();
  }

  // Pára e volta ao início (fim do nível ou saída da cena).
  stopMusic() {
    this.pauseMusic();
    this.music.currentTime = 0;
  }

  // Toca a música só se a cena a pediu e o som não estiver desligado.
  updateMusic() {
    if (this.musicOn && !this.muted) this.music.play().catch(() => {}); // o browser pode bloquear antes de um clique
    else this.music.pause();
  }

  play(name) {
    if (this.muted || !this.sounds[name]) return;
    // cloneNode: permite o mesmo som várias vezes ao mesmo tempo (ex.: moedas seguidas)
    const sound = this.sounds[name].cloneNode();
    sound.volume = this.sounds[name].volume;
    sound.play().catch(() => {});
  }
}
