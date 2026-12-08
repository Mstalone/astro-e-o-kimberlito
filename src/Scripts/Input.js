// Teclado e botões táteis -> ações do jogo ('left', 'right', 'jump'...).
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  Escape: 'pause', KeyP: 'pause',
  KeyM: 'mute',
};

export class Input {
  constructor() {
    this.held = new Set(); // ações premidas neste momento
    this.pressed = new Set(); // ações premidas desde a última vez que foram lidas

    window.addEventListener('keydown', (event) => {
      const action = KEYS[event.code];
      if (!action) return;
      // Evita que as setas/espaço façam scroll (exceto quando um botão de menu tem o foco)
      if (document.activeElement?.tagName !== 'BUTTON') event.preventDefault();
      this.press(action);
    });
    window.addEventListener('keyup', (event) => this.release(KEYS[event.code]));
    window.addEventListener('blur', () => this.reset());
  }

  press(action) {
    if (!this.held.has(action)) this.pressed.add(action);
    this.held.add(action);
  }

  release(action) {
    this.held.delete(action);
  }

  // A ação está premida neste momento?
  isDown(action) {
    return this.held.has(action);
  }

  // Devolve true uma única vez por cada vez que a ação é premida.
  consume(action) {
    return this.pressed.delete(action);
  }

  reset() {
    this.held.clear();
    this.pressed.clear();
  }

  // -1 (esquerda), 0 ou 1 (direita).
  get horizontal() {
    return (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0);
  }
}
