// Ecrã de derrota.
import { BackdropScene } from './BackdropScene.js';
import { showDefeat } from '../UI/Menus.js';

export class DefeatScene extends BackdropScene {
  enter({ levelIndex }) {
    this.createBackdrop('cave', 'dead', 0); // ninja caído, cenário parado
    showDefeat(this.game, levelIndex);
  }
}
