// Menu principal.
import { BackdropScene } from './BackdropScene.js';
import { showMainMenu } from '../UI/Menus.js';

export class MainMenuScene extends BackdropScene {
  enter() {
    this.createBackdrop('meadow', 'run', 3);
    this.menu = showMainMenu(this.game);
  }

  update(dt) {
    // Esc num sub-painel (ex.: créditos) volta ao painel principal
    if (this.game.input.consume('pause')) this.menu.showMain();
    super.update(dt);
  }
}
