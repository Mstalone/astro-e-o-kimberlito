// Junta os chunks de um nível num mapa.
// Legenda:
//   . vazio   # terreno   B bloco   ^ espinhos   o moeda   K cristal   H coração
//   E gosma   - plataforma horizontal   | plataforma vertical   R caixa
//   C checkpoint   P início   X fim do nível
// A linha 0 é a de cima e cada tile mede 1x1.
const SOLID = ['#', 'B'];

export class LevelMap {
  constructor(levelDef) {
    // Cola os chunks lado a lado, linha a linha
    this.height = levelDef.chunks[0].length;
    this.rows = Array(this.height).fill('');
    for (const chunk of levelDef.chunks) {
      const width = Math.max(...chunk.map((line) => line.length));
      chunk.forEach((line, r) => (this.rows[r] += line.padEnd(width, '.')));
    }
    this.width = this.rows[0].length;
  }

  charAt(col, row) {
    if (row < 0 || row >= this.height) return '.';
    if (col < 0 || col >= this.width) return '#'; // as bordas laterais contam como parede
    return this.rows[row][col];
  }

  isSolid(col, row) {
    return SOLID.includes(this.charAt(col, row));
  }

  // Centro do tile (col, row) em coordenadas do mundo.
  toWorld(col, row) {
    return { x: col + 0.5, y: this.height - row - 0.5 };
  }

  // Tile que contém o ponto (x, y) do mundo.
  toTile(x, y) {
    return { col: Math.floor(x), row: this.height - 1 - Math.floor(y) };
  }

  // Lista de entidades a criar: tudo o que não é vazio nem terreno.
  spawns() {
    const list = [];
    for (let row = 0; row < this.height; row++) {
      for (let col = 0; col < this.width; col++) {
        const char = this.rows[row][col];
        if (char === '.' || SOLID.includes(char)) continue;
        list.push({ char, ...this.toWorld(col, row) });
      }
    }
    return list;
  }

  // Junta tiles sólidos seguidos na mesma linha num único retângulo,
  // para criar menos colliders e evitar "degraus invisíveis" entre tiles.
  solidRuns() {
    const runs = [];
    for (let row = 0; row < this.height; row++) {
      let col = 0;
      while (col < this.width) {
        if (!this.isSolid(col, row)) {
          col++;
          continue;
        }
        const start = col;
        while (this.isSolid(col, row) && col < this.width) col++;
        runs.push({ col: start, row, length: col - start });
      }
    }
    return runs;
  }
}
