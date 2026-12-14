export class ScalarField {
  readonly w: number;
  readonly h: number;
  a: Float32Array;
  b: Float32Array;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.a = new Float32Array(w * h);
    this.b = new Float32Array(w * h);
  }

  clear() {
    this.a.fill(0);
  }

  sum() {
    let total = 0;
    const data = this.a;
    for (let i = 0; i < data.length; i++) total += data[i]!;
    return total;
  }

  deposit(x: number, y: number, amount: number) {
    if (amount === 0) return;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const tx = x - x0;
    const ty = y - y0;
    this.add(x0, y0, amount * (1 - tx) * (1 - ty));
    this.add(x0 + 1, y0, amount * tx * (1 - ty));
    this.add(x0, y0 + 1, amount * (1 - tx) * ty);
    this.add(x0 + 1, y0 + 1, amount * tx * ty);
  }

  sample(x: number, y: number) {
    if (x < 0 || y < 0 || x > this.w - 1 || y > this.h - 1) return 0;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const tx = x - x0;
    const ty = y - y0;
    const x1 = Math.min(this.w - 1, x0 + 1);
    const y1 = Math.min(this.h - 1, y0 + 1);
    const w = this.w;
    const a = this.a;
    const v00 = a[x0 + y0 * w]!;
    const v10 = a[x1 + y0 * w]!;
    const v01 = a[x0 + y1 * w]!;
    const v11 = a[x1 + y1 * w]!;
    const vx0 = v00 + (v10 - v00) * tx;
    const vx1 = v01 + (v11 - v01) * tx;
    return vx0 + (vx1 - vx0) * ty;
  }

  evaporateDiffuse(decayPerSecond: number, diffuse: number, dt: number) {
    const src = this.a;
    const dst = this.b;
    const w = this.w;
    const h = this.h;
    const keep = Math.exp(-Math.max(0, decayPerSecond) * dt);
    const blend = 1 - Math.exp(-Math.max(0, diffuse) * dt * 4);
    const stay = 1 - blend;
    for (let y = 0; y < h; y++) {
      const up = (y > 0 ? y - 1 : y) * w;
      const down = (y + 1 < h ? y + 1 : y) * w;
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const left = x > 0 ? x - 1 : x;
        const right = x + 1 < w ? x + 1 : x;
        const self = src[row + x]!;
        const blur =
          (self + src[row + left]! + src[row + right]! + src[up + x]! + src[down + x]!) * 0.2;
        dst[row + x] = (self * stay + blur * blend) * keep;
      }
    }
    this.a = dst;
    this.b = src;
  }

  erase(x: number, y: number, radius: number) {
    const r2 = radius * radius;
    const x0 = Math.max(0, Math.floor(x - radius));
    const x1 = Math.min(this.w - 1, Math.ceil(x + radius));
    const y0 = Math.max(0, Math.floor(y - radius));
    const y1 = Math.min(this.h - 1, Math.ceil(y + radius));
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const dx = cx - x;
        const dy = cy - y;
        if (dx * dx + dy * dy <= r2) this.a[cx + cy * this.w] = 0;
      }
    }
  }

  private add(x: number, y: number, amount: number) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || amount <= 0) return;
    const i = x + y * this.w;
    const next = this.a[i]! + amount;
    this.a[i] = next > 8 ? 8 : next;
  }
}
