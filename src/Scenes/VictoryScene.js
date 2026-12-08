// Ecrã de vitória (o Astro salta).
import { BackdropScene } from './BackdropScene.js';
import { showVictory } from '../UI/Menus.js';

export class VictoryScene extends BackdropScene {
  enter() {
    this.createBackdrop('meadow', 'jump', 1.5);
    this.time = 0;
    showVictory(this.game);
  }

  update(dt) {
    this.time += dt;
    this.astro.position.y = 1 + Math.abs(Math.sin(this.time * 4)) * 1.2;
    super.update(dt);
  }
}
