// Painéis HTML: menu, créditos, pausa, fim de nível, vitória e derrota.
// Cada botão tem data-action com o nome da função que chama.
import { CREDITS } from './Credits.js';
import { LEVELS } from '../Scenes/Levels/index.js';

const uiRoot = document.getElementById('ui');

// Apaga toda a interface (ao mudar de cena).
export function clearUI() {
  uiRoot.innerHTML = '';
}

// Mostra um painel por cima do jogo.
function showPanel(html, actions = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `<div class="panel">${html}</div>`;

  for (const button of overlay.querySelectorAll('[data-action]')) {
    button.addEventListener('click', () => actions[button.dataset.action]());
  }

  uiRoot.appendChild(overlay);
  overlay.querySelector('button')?.focus(); // permite navegar com Tab/Enter
  return overlay;
}

// Formata segundos como m:ss.
export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Menu principal (com sub-painéis)
export function showMainMenu(game) {
  let current = null;
  const open = (html, actions) => {
    current?.remove();
    current = showPanel(html, { ...actions, back: showMain });
    current.classList.add('menu');
  };

  function showMain() {
    open(
      `<h1 class="title">Astro<span>e o Kimberlito</span></h1>
       <div class="menu-buttons">
         <button class="btn primary" data-action="play">Jogar</button>
         <button class="btn" data-action="levels">Escolher nível</button>
         <button class="btn" data-action="credits">Créditos</button>
       </div>`,
      { play: () => game.newGame(0), levels: showLevels, credits: showCredits },
    );
  }

  function showLevels() {
    const buttons = LEVELS.map((level, i) => `<button class="btn" data-action="level${i}">Nível ${i + 1} — ${level.name}</button>`);
    const actions = {};
    LEVELS.forEach((_, i) => (actions[`level${i}`] = () => game.newGame(i)));
    open(
      `<h2>Escolher nível</h2>
       <div class="menu-buttons">${buttons.join('')}<button class="btn secondary" data-action="back">Voltar</button></div>`,
      actions,
    );
  }

  function showCredits() {
    const c = CREDITS;
    const rows = [
      ['Trabalho', c.gameTitle],
      ['Nome do Aluno', c.studentName],
      ['Número de Aluno', c.studentNumber],
      ['Ano Curricular', c.year],
      ['Disciplina', c.subjectName],
      ['Professores', c.professors],
      ['Curso', c.courseName],
      ['Instituição', c.university],
      ['Imagem do cristal', c.crystalImage],
      ['Imagem do coração', c.heartImage],
    ];
    open(
      `<h2>Créditos</h2>
       <dl class="info">${rows.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join('')}</dl>
       <div class="menu-buttons"><button class="btn secondary" data-action="back">Voltar</button></div>`,
    );
  }

  showMain();
  return { showMain };
}

// Painéis do nível
export function showPauseMenu(actions) {
  return showPanel(
    `<h2>Pausa</h2>
     <div class="menu-buttons">
       <button class="btn primary" data-action="resume">Retomar</button>
       <button class="btn" data-action="restart">Reiniciar nível</button>
       <button class="btn" data-action="menu">Menu principal</button>
     </div>`,
    actions,
  );
}

export function showLevelComplete(game, summary, onContinue) {
  return showPanel(
    `<p class="eyebrow">Nível concluído!</p>
     <h2>${summary.name}</h2>
     <dl class="info">
       <dt>Tempo</dt><dd>${formatTime(summary.time)}</dd>
       <dt>Moedas</dt><dd>${summary.coins} / ${summary.totalCoins}</dd>
       <dt>Cristais</dt><dd>${summary.crystals} / ${summary.totalCrystals}</dd>
       <dt>Bónus de tempo</dt><dd>+${summary.timeBonus}</dd>
       <dt>Bónus de vida</dt><dd>+${summary.hpBonus}</dd>
       <dt>Pontuação</dt><dd class="big">${game.score}</dd>
     </dl>
     <div class="menu-buttons">
       <button class="btn primary" data-action="next">${summary.isLast ? 'Ver resultado final' : 'Próximo nível'}</button>
     </div>`,
    { next: onContinue },
  );
}

// Vitória e derrota
export function showVictory(game) {
  const rows = game.levelStats
    .map((s) => `<dt>${s.name}</dt><dd>${formatTime(s.time)} · ${s.coins}/${s.totalCoins} moedas · ${s.crystals} cristais</dd>`)
    .join('');
  const totalTime = game.levelStats.reduce((sum, s) => sum + s.time, 0);
  showPanel(
    `<p class="eyebrow">Vitória!</p>
     <h2>O Astro encontrou o Kimberlito!</h2>
     <dl class="info">${rows}
       <dt>Tempo total</dt><dd>${formatTime(totalTime)}</dd>
       <dt>Pontuação final</dt><dd class="big">${game.score}</dd>
     </dl>
     <div class="menu-buttons">
       <button class="btn primary" data-action="again">Jogar outra vez</button>
       <button class="btn" data-action="menu">Menu principal</button>
     </div>`,
    { again: () => game.newGame(0), menu: () => game.changeScene('menu') },
  );
}

export function showDefeat(game, levelIndex) {
  showPanel(
    `<p class="eyebrow">Derrota</p>
     <h2>Fim de jogo</h2>
     <dl class="info"><dt>Pontuação</dt><dd class="big">${game.score}</dd></dl>
     <div class="menu-buttons">
       <button class="btn primary" data-action="retry">Tentar de novo</button>
       <button class="btn" data-action="menu">Menu principal</button>
     </div>`,
    {
      retry: () => game.restartLevel(levelIndex),
      menu: () => game.changeScene('menu'),
    },
  );
}
