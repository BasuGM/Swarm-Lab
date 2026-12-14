import { mulberry32, type Rng } from "@/lib/math/rng";
import { readParam, wrapCoord, wrapDelta } from "@/lib/math/vec";
import { SpatialHash } from "@/lib/spatial/hash";
import type { SimulationEngine } from "@/lib/simulations/types";

const MAX = 700;
const SPECIES = 4;
const COLORS = ["#d8c7a6", "#8fb9ae", "#c49a96", "#93a8c4"];

function interact(rNorm: number, attr: number) {
  const beta = 0.3;
  if (rNorm < beta) return rNorm / beta - 1;
  if (rNorm < 1) return attr * (1 - Math.abs(2 * rNorm - 1 - beta) / (1 - beta));
  return 0;
}

export class ParticleEngine implements SimulationEngine {
  px = new Float32Array(MAX);
  py = new Float32Array(MAX);
  vx = new Float32Array(MAX);
  vy = new Float32Array(MAX);
  species = new Uint8Array(MAX);
  matrix = new Float32Array(SPECIES * SPECIES);
  private fx = new Float32Array(MAX);
  private fy = new Float32Array(MAX);
  private hash = new SpatialHash(MAX);
  private rng: Rng = mulberry32(1);
  private seed = 1;
  private w = 0;
  private h = 0;
  population = 360;
  private radius = 70;
  private strength = 1;
  private damping = 1.6;
  private trails = true;
  private faded = false;
  private down = false;
  private mode = "push";
  private pointerX = 0;
  private pointerY = 0;

  constructor() {
    const clusters = [
      0.7, -0.2, -0.2, -0.2, -0.2, 0.7, -0.2, -0.2, -0.2, -0.2, 0.7, -0.2, -0.2, -0.2, -0.2, 0.7,
    ];
    this.matrix.set(clusters);
  }

  get agentCount() {
    return this.population;
  }

  resize(width: number, height: number) {
    this.w = width;
    this.h = height;
  }

  reset(seed: number) {
    this.seed = seed >>> 0 || 1;
    this.faded = false;
    this.spawn();
  }

  configure(params: Record<string, number>, matrix?: ArrayLike<number>) {
    const prev = this.population;
    const next = Math.round(readParam(params, "population", prev, 80, MAX));
    this.radius = readParam(params, "radius", this.radius, 24, 140);
    this.strength = readParam(params, "strength", this.strength, 0.2, 2);
    this.damping = readParam(params, "damping", this.damping, 0, 4);
    if (matrix && matrix.length >= 16) {
      for (let i = 0; i < 16; i++) {
        const value = Number(matrix[i]);
        this.matrix[i] = Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
      }
    }
    if (next !== prev) {
      this.population = next;
      this.spawn();
    }
  }

  setTrails(on: boolean) {
    if (on !== this.trails) this.faded = false;
    this.trails = on;
  }

  pointer(x: number, y: number, down: boolean, mode: string) {
    this.pointerX = x;
    this.pointerY = y;
    this.down = down;
    this.mode = mode;
  }

  command() {}

  step(dt: number) {
    const n = this.population;
    const w = this.w;
    const h = this.h;
    if (n < 1 || w < 2 || h < 2) return;
    const bounded = dt < 0 ? 0 : dt > 0.05 ? 0.05 : dt;
    const span = Math.min(w, h);
    const radius = this.radius * Math.max(1, Math.min(2.2, span / 420));
    this.hash.rebuild(this.px, this.py, n, w, h, radius);
    this.fx.fill(0, 0, n);
    this.fy.fill(0, 0, n);

    for (let i = 0; i < n; i++) {
      const pix = this.px[i]!;
      const piy = this.py[i]!;
      const si = this.species[i]!;
      this.hash.forEachNearWrapped(pix, piy, radius, (j) => {
        if (j === i) return;
        const dx = wrapDelta(this.px[j]! - pix, w);
        const dy = wrapDelta(this.py[j]! - piy, h);
        const dist = Math.hypot(dx, dy);
        if (dist < 0.001 || dist > radius) return;
        const attr = this.matrix[si * SPECIES + this.species[j]!]!;
        const force = interact(dist / radius, attr);
        const scale = (force / dist) * this.strength * 90;
        this.fx[i] = this.fx[i]! + dx * scale;
        this.fy[i] = this.fy[i]! + dy * scale;
      });
      if (this.down) {
        const dx = pix - this.pointerX;
        const dy = piy - this.pointerY;
        const dist = Math.hypot(dx, dy);
        const reach = radius * 1.5;
        if (dist > 0.001 && dist < reach) {
          const sign = this.mode === "pull" ? -1 : 1;
          const falloff = (1 - dist / reach) * 280 * sign;
          this.fx[i] = this.fx[i]! + (dx / dist) * falloff;
          this.fy[i] = this.fy[i]! + (dy / dist) * falloff;
        }
      }
    }

    const damp = Math.exp(-this.damping * bounded);
    const maxV = 150;
    for (let i = 0; i < n; i++) {
      let vx = (this.vx[i]! + this.fx[i]! * bounded) * damp;
      let vy = (this.vy[i]! + this.fy[i]! * bounded) * damp;
      const sp = Math.hypot(vx, vy);
      if (sp > maxV) {
        vx = (vx / sp) * maxV;
        vy = (vy / sp) * maxV;
      }
      this.vx[i] = vx;
      this.vy[i] = vy;
      this.px[i] = wrapCoord(this.px[i]! + vx * bounded, w);
      this.py[i] = wrapCoord(this.py[i]! + vy * bounded, h);
    }
  }

  render(ctx: CanvasRenderingContext2D) {
    if (!this.trails || !this.faded) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, this.w, this.h);
      this.faded = true;
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(0, 0, this.w, this.h);
    }
    const n = this.population;
    for (let s = 0; s < SPECIES; s++) {
      ctx.fillStyle = COLORS[s]!;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        if (this.species[i] !== s) continue;
        ctx.moveTo(this.px[i]! + 2.2, this.py[i]!);
        ctx.arc(this.px[i]!, this.py[i]!, 2.2, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  dispose() {}

  private spawn() {
    this.rng = mulberry32(this.seed);
    const n = this.population;
    const w = Math.max(this.w, 2);
    const h = Math.max(this.h, 2);
    for (let i = 0; i < n; i++) {
      this.species[i] = i % SPECIES;
      this.px[i] = this.rng() * w;
      this.py[i] = this.rng() * h;
      const ang = this.rng() * Math.PI * 2;
      const speed = this.rng() * 12;
      this.vx[i] = Math.cos(ang) * speed;
      this.vy[i] = Math.sin(ang) * speed;
    }
  }
}
