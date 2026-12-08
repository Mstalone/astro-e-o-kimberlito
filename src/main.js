// Arranque do jogo.
import './UI/styles.css';
import { Game } from './Scripts/Game.js';

const game = new Game(document.getElementById('game'));
const loading = document.getElementById('loading');

game
  .init()
  .then(() => {
    loading.remove();
    game.start();
  })
  .catch((error) => {
    console.error('Erro ao iniciar o jogo:', error);
    loading.textContent = 'Não foi possível iniciar o jogo.';
  });
