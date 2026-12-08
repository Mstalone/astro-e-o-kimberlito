// Carrega todas as imagens do jogo (pasta public/assets/images).
// As texturas são carregadas uma vez e usadas por todas as cenas.
import * as THREE from 'three';
import { sliceSpriteSheet } from './SpriteAnimator.js';

const IMAGES = './assets/images/';
const BLOCKS = IMAGES + 'kenney-blocks/';
const NINJA = IMAGES + 'ninja/';
const SLIME = IMAGES + 'slime/';
const DESERT = IMAGES + 'desert/';
const ITEMS = IMAGES + 'items/';
const loader = new THREE.TextureLoader();

// pixelArt = true usa NearestFilter para os pixels ficarem nítidos.
async function loadTexture(url, pixelArt = true) {
  const texture = await loader.loadAsync(url);
  if (pixelArt) {
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
  }
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Ninja: uma imagem por frame. O idle vai de 0 a 5 e volta a 1.
async function loadPlayerClips() {
  const load = (name) => loadTexture(`${NINJA}${name}.png`, false);
  const idle = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => load(`Idle__00${i}`)));
  const run = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => load(`Run__00${i}`)));
  return {
    idle: { fps: 10, frames: [...idle, idle[4], idle[3], idle[2], idle[1]] },
    run: { fps: 15, frames: run },
    jump: { fps: 1, frames: [await load('Jump__002')] },
    fall: { fps: 1, frames: [await load('Jump__008')] },
    hurt: { fps: 8, frames: [await load('Dead__000'), await load('Dead__001')] },
    dead: { fps: 1, frames: [await load('Dead__009')] }, // ecrã de derrota
  };
}

// Terreno: 9 peças (cantos, lados e meio). O TileMap escolhe a peça pelos vizinhos.
function loadGround(material) {
  const ids = [54, 55, 56, 63, 64, 65, 72, 73, 74];
  return Promise.all(ids.map((id) => loadTexture(`${BLOCKS}${material}/tile_00${id}.png`)));
}

// Tile da plataforma móvel (repete-se ao comprido).
async function loadPlatform(material) {
  const texture = await loadTexture(`${BLOCKS}${material}/tile_0005.png`);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// Gosma: sprite sheets em tira com frames de 96x32 px.
async function loadSlimeClips() {
  const walk = await loadTexture(SLIME + 'green-idle.png');
  const die = await loadTexture(SLIME + 'green-death.png');
  return {
    walk: { fps: 10, frames: sliceSpriteSheet(walk, 7) },
    die: { fps: 20, frames: sliceSpriteSheet(die, 14) },
  };
}

// Um tema por nível
const THEMES = {
  meadow: { ground: 'sand', brick: 'stone', platform: 'stone', backgroundTint: 0xffffff },
  cave: { ground: 'rock', brick: 'marble', platform: 'marble', backgroundTint: 0x5a4d7a }, // fundo escurecido (mina)
};

async function themeTextures(t, background) {
  return {
    ground: await loadGround(t.ground),
    brick: await loadTexture(`${BLOCKS}${t.brick}/tile_0025.png`),
    platform: await loadPlatform(t.platform),
    background,
    backgroundTint: t.backgroundTint,
  };
}

// Chamado uma vez no arranque.
export async function createArt() {
  const background = await loadTexture(DESERT + 'BG.png', false);
  background.wrapS = THREE.RepeatWrapping; // repete-se na horizontal (parallax)
  return {
    player: await loadPlayerClips(),
    slime: await loadSlimeClips(),
    // objetos (não são pixel art)
    coin: await loadTexture(DESERT + 'Coin.png', false),
    spike: await loadTexture(DESERT + 'Spike.png', false),
    checkpoint: await loadTexture(DESERT + 'SignArrow.png', false),
    finish: await loadTexture(DESERT + 'Sign.png', false),
    crystal: await loadTexture(ITEMS + 'Crystal.png', false),
    heart: await loadTexture(ITEMS + 'Heart.png', false),
    crate: await loadTexture(`${BLOCKS}stone/tile_0000.png`),
    themes: {
      meadow: await themeTextures(THEMES.meadow, background),
      cave: await themeTextures(THEMES.cave, background),
    },
  };
}
