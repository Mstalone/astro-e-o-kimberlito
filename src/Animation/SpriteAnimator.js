// Anima um sprite trocando a textura a cada frame.
// Um clip é { frames: [...], fps }.
export class SpriteAnimator {
  constructor(mesh, clips) {
    this.mesh = mesh;
    this.clips = clips;
    this.current = null;
    this.frame = 0;
    this.time = 0;
  }

  // Muda de animação (não faz nada se já estiver a tocar essa).
  play(name) {
    if (this.current === name) return;
    this.current = name;
    this.frame = 0;
    this.time = 0;
    this.mesh.material.map = this.clips[name].frames[0];
  }

  // Avança a animação; repete em ciclo quando chega ao fim.
  update(dt) {
    const clip = this.clips[this.current];
    this.time += dt;
    if (this.time >= 1 / clip.fps) {
      this.time = 0;
      this.frame = (this.frame + 1) % clip.frames.length;
      this.mesh.material.map = clip.frames[this.frame];
    }
  }
}

// Dá ao plano do sprite o tamanho da imagem atual (em unidades do mundo).
// Útil quando os frames têm tamanhos diferentes (ex.: o ninja), para não ficarem esticados.
// O plano deve ter 1x1 e a origem nos pés (geometry.translate(0, 0.5, 0)).
export function fitToImage(mesh, pixelsPerUnit, facing = 1) {
  const { width, height } = mesh.material.map.image;
  mesh.scale.set((width / pixelsPerUnit) * facing, height / pixelsPerUnit, 1);
}

// Corta uma sprite sheet em tira (frames lado a lado, do mesmo tamanho)
// numa lista de texturas. Cada frame é uma cópia que mostra só um pedaço da imagem.
export function sliceSpriteSheet(texture, count) {
  const frames = [];
  for (let i = 0; i < count; i++) {
    const frame = texture.clone();
    frame.repeat.set(1 / count, 1);
    frame.offset.set(i / count, 0);
    frame.needsUpdate = true;
    frames.push(frame);
  }
  return frames;
}
