function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export class SpatialHash {
  private heads = new Int32Array(1);
  private next: Int32Array;
  private stamp: Uint32Array;
  private gen = 1;
  cols = 1;
  rows = 1;
  cellSize = 32;

  constructor(maxAgents: number) {
    this.next = new Int32Array(maxAgents);
    this.stamp = new Uint32Array(maxAgents);
    this.heads.fill(-1);
  }

  rebuild(
    xs: Float32Array,
    ys: Float32Array,
    count: number,
    width: number,
    height: number,
    cellSize: number,
  ) {
    if (width < 1 || height < 1 || count < 1) {
      this.cols = 1;
      this.rows = 1;
      return;
    }
    this.cellSize = Math.max(8, cellSize);
    const cols = Math.max(1, Math.ceil(width / this.cellSize));
    const rows = Math.max(1, Math.ceil(height / this.cellSize));
    const cells = cols * rows;
    if (this.heads.length < cells) this.heads = new Int32Array(cells);
    this.heads.fill(-1, 0, cells);
    this.cols = cols;
    this.rows = rows;
    const heads = this.heads;
    const next = this.next;
    for (let i = 0; i < count; i++) {
      let cx = Math.floor(xs[i]! / this.cellSize);
      let cy = Math.floor(ys[i]! / this.cellSize);
      if (cx < 0) cx = 0;
      if (cy < 0) cy = 0;
      if (cx >= cols) cx = cols - 1;
      if (cy >= rows) cy = rows - 1;
      const cell = cx + cy * cols;
      next[i] = heads[cell]!;
      heads[cell] = i;
    }
  }

  forEachNearWrapped(
    x: number,
    y: number,
    radius: number,
    fn: (index: number) => void,
  ) {
    const cols = this.cols;
    const rows = this.rows;
    const reach = Math.max(1, Math.ceil(radius / this.cellSize));
    this.gen += 1;
    if (this.gen === 0xffffffff) {
      this.stamp.fill(0);
      this.gen = 1;
    }
    const gen = this.gen;
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    for (let oy = -reach; oy <= reach; oy++) {
      const yy = mod(cy + oy, rows);
      for (let ox = -reach; ox <= reach; ox++) {
        const xx = mod(cx + ox, cols);
        let i = this.heads[xx + yy * cols] ?? -1;
        while (i !== -1) {
          if (this.stamp[i] !== gen) {
            this.stamp[i] = gen;
            fn(i);
          }
          i = this.next[i] ?? -1;
        }
      }
    }
  }
}
