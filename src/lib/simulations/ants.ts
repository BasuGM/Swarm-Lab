import { mulberry32, type Rng } from "@/lib/math/rng";
import { blendAngle, readParam } from "@/lib/math/vec";
import { ScalarField } from "@/lib/spatial/field";
import type { SimulationEngine } from "@/lib/simulations/types";

const MAX = 800;
const GRID = 120;

type Source = { x: number; y: number; r: number };

export class AntEngine implements SimulationEngine {
  readonly grid = GRID;
  x = new Float32Array(MAX);
  y = new Float32Array(MAX);
  private heading = new Float32Array(MAX);
  state = new Uint8Array(MAX);
  private blocked = new Uint8Array(GRID * GRID);
  private home = new ScalarField(GRID, GRID);
  private food = new ScalarField(GRID, GRID);
  foods: Source[] = [];
  nest: Source = { x: GRID * 0.5, y: GRID * 0.5, r: 5 };
  private rng: Rng = mulberry32(1);
  private seed = 1;
  private viewW = 1;
  private viewH = 1;
  population = 380;
  private sensorDistance = 10;
  private sensorAngle = 40;
  private deposit = 1.4;
  private evaporation = 0.18;
  private diffusion = 0.25;
  private trails = true;
  private down = false;
  private mode = "food";
  private pointerX = 0;
  private pointerY = 0;
  private scratch: HTMLCanvasElement | null = null;
  private image: ImageData | null = null;
  private blockedCount = 0;

  get agentCount() {
    return this.population;
  }

  resize(width: number, height: number) {
    this.viewW = Math.max(1, width);
    this.viewH = Math.max(1, height);
  }

  reset(seed: number) {
    this.seed = seed >>> 0 || 1;
    this.spawn();
  }

  configure(params: Record<string, number>) {
    const prev = this.population;
    const next = Math.round(readParam(params, "population", prev, 40, MAX));
    this.sensorDistance = readParam(params, "sensorDistance", this.sensorDistance, 4, 24);
    this.sensorAngle = readParam(params, "sensorAngle", this.sensorAngle, 10, 80);
    this.deposit = readParam(params, "deposit", this.deposit, 0.2, 3);
    this.evaporation = readParam(params, "evaporation", this.evaporation, 0.02, 1.2);
    this.diffusion = readParam(params, "diffusion", this.diffusion, 0, 2);
    if (next !== prev) {
      this.population = next;
      this.spawn();
    }
  }

  setTrails(on: boolean) {
    this.trails = on;
  }

  pointer(x: number, y: number, down: boolean, mode: string) {
    const started = down && !this.down;
    this.down = down;
    this.mode = mode;
    this.pointerX = x;
    this.pointerY = y;
    if (down && (started || mode !== "food")) this.applyPointer();
  }

  command(name: string) {
    if (name === "clear-trails") {
      this.home.clear();
      this.food.clear();
    }
  }

  step(dt: number) {
    const n = this.population;
    const bounded = dt < 0 ? 0 : dt > 0.05 ? 0.05 : dt;
    const speed = 15;
    const sensor = this.sensorDistance;
    const turn = ((this.sensorAngle * Math.PI) / 180) * bounded * 3.2;
    const home = this.home;
    const food = this.food;

    for (let i = 0; i < n; i++) {
      if (this.state[i] === 0 && this.onFood(this.x[i]!, this.y[i]!)) this.state[i] = 1;
      else if (this.state[i] === 1 && this.onNest(this.x[i]!, this.y[i]!)) this.state[i] = 0;

      const seeking = this.state[i] === 0;
      const field = seeking ? food : home;
      const h = this.heading[i]!;
      const ang = (this.sensorAngle * Math.PI) / 180;
      const left = field.sample(
        this.x[i]! + Math.cos(h - ang) * sensor,
        this.y[i]! + Math.sin(h - ang) * sensor,
      );
      const center = field.sample(
        this.x[i]! + Math.cos(h) * sensor,
        this.y[i]! + Math.sin(h) * sensor,
      );
      const right = field.sample(
        this.x[i]! + Math.cos(h + ang) * sensor,
        this.y[i]! + Math.sin(h + ang) * sensor,
      );

      if (center >= left && center >= right) {
        this.heading[i] = h + (this.rng() - 0.5) * turn * 0.45;
      } else if (left > right) {
        this.heading[i] = h - turn;
      } else {
        this.heading[i] = h + turn;
      }

      if (seeking) {
        const target = this.nearestFood(this.x[i]!, this.y[i]!, sensor * 1.7);
        if (target) {
          this.heading[i] = blendAngle(
            this.heading[i]!,
            Math.atan2(target.y - this.y[i]!, target.x - this.x[i]!),
            0.4,
          );
        }
      } else if (left + center + right < 0.08) {
        this.heading[i] = blendAngle(
          this.heading[i]!,
          Math.atan2(this.nest.y - this.y[i]!, this.nest.x - this.x[i]!),
          0.3,
        );
      }

      const nh = this.heading[i]!;
      let nx = this.x[i]! + Math.cos(nh) * speed * bounded;
      let ny = this.y[i]! + Math.sin(nh) * speed * bounded;
      if (this.blockedAt(nx, ny)) {
        this.heading[i] = nh + (this.rng() < 0.5 ? -1 : 1) * (Math.PI / 2);
        nx = this.x[i]!;
        ny = this.y[i]!;
      }
      if (nx < 1.5) {
        nx = 1.5;
        this.heading[i] = Math.PI - this.heading[i]!;
      } else if (nx > GRID - 2.5) {
        nx = GRID - 2.5;
        this.heading[i] = Math.PI - this.heading[i]!;
      }
      if (ny < 1.5) {
        ny = 1.5;
        this.heading[i] = -this.heading[i]!;
      } else if (ny > GRID - 2.5) {
        ny = GRID - 2.5;
        this.heading[i] = -this.heading[i]!;
      }
      this.x[i] = nx;
      this.y[i] = ny;
      const amount = this.deposit * bounded * 6;
      if (seeking) home.deposit(nx, ny, amount);
      else food.deposit(nx, ny, amount);
    }

    home.evaporateDiffuse(this.evaporation, this.diffusion, bounded);
    food.evaporateDiffuse(this.evaporation, this.diffusion, bounded);
  }

  render(ctx: CanvasRenderingContext2D) {
    const w = this.viewW;
    const h = this.viewH;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);
    if (this.trails && typeof document !== "undefined") this.paintField(ctx);
    const sx = w / GRID;
    const sy = h / GRID;
    if (this.blockedCount > 0) {
      ctx.fillStyle = "#141414";
      for (let i = 0; i < this.blocked.length; i++) {
        if (!this.blocked[i]) continue;
        const cx = i % GRID;
        const cy = (i / GRID) | 0;
        ctx.fillRect(cx * sx, cy * sy, sx + 0.5, sy + 0.5);
      }
    }
    ctx.fillStyle = "#d7c4a1";
    for (const source of this.foods) {
      ctx.beginPath();
      ctx.arc(source.x * sx, source.y * sy, source.r * sx * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#f0f0f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(this.nest.x * sx, this.nest.y * sy, this.nest.r * sx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#f4f1ea";
    ctx.beginPath();
    const n = this.population;
    for (let i = 0; i < n; i++) {
      ctx.moveTo(this.x[i]! * sx + 1.4, this.y[i]! * sy);
      ctx.arc(this.x[i]! * sx, this.y[i]! * sy, 1.35, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  dispose() {
    this.scratch = null;
    this.image = null;
  }

  private spawn() {
    this.rng = mulberry32(this.seed);
    this.home.clear();
    this.food.clear();
    this.blocked.fill(0);
    this.blockedCount = 0;
    this.nest = { x: GRID * 0.5, y: GRID * 0.5, r: 5.5 };
    this.foods = [
      [0.78, 0.28],
      [0.22, 0.74],
      [0.8, 0.78],
    ].map(([fx, fy]) => ({
      x: GRID * fx! + (this.rng() - 0.5) * 4,
      y: GRID * fy! + (this.rng() - 0.5) * 4,
      r: 4.6,
    }));
    const n = this.population;
    for (let i = 0; i < n; i++) {
      const ang = this.rng() * Math.PI * 2;
      const dist = this.rng() * 3;
      this.x[i] = this.nest.x + Math.cos(ang) * dist;
      this.y[i] = this.nest.y + Math.sin(ang) * dist;
      this.heading[i] = ang;
      this.state[i] = 0;
    }
  }

  private onFood(x: number, y: number) {
    for (const source of this.foods) {
      const dx = source.x - x;
      const dy = source.y - y;
      if (dx * dx + dy * dy <= source.r * source.r) return true;
    }
    return false;
  }

  private onNest(x: number, y: number) {
    const dx = this.nest.x - x;
    const dy = this.nest.y - y;
    return dx * dx + dy * dy <= this.nest.r * this.nest.r;
  }

  private nearestFood(x: number, y: number, maxDist: number) {
    let best: Source | null = null;
    let bestD = maxDist;
    for (const source of this.foods) {
      const d = Math.hypot(source.x - x, source.y - y);
      if (d < bestD) {
        bestD = d;
        best = source;
      }
    }
    return best;
  }

  private blockedAt(x: number, y: number) {
    const cx = x | 0;
    const cy = y | 0;
    if (cx < 0 || cy < 0 || cx >= GRID || cy >= GRID) return true;
    return this.blocked[cx + cy * GRID] === 1;
  }

  private toGrid(px: number, py: number) {
    return {
      x: (px / this.viewW) * GRID,
      y: (py / this.viewH) * GRID,
    };
  }

  private applyPointer() {
    const p = this.toGrid(this.pointerX, this.pointerY);
    if (this.mode === "obstacle") {
      const r = 3;
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          if (x * x + y * y > r * r) continue;
          const cx = Math.floor(p.x + x);
          const cy = Math.floor(p.y + y);
          if (cx < 0 || cy < 0 || cx >= GRID || cy >= GRID) continue;
          if (this.onNest(cx, cy) || this.onFood(cx, cy)) continue;
          const i = cx + cy * GRID;
          if (this.blocked[i] === 0) this.blockedCount += 1;
          this.blocked[i] = 1;
        }
      }
      return;
    }
    if (this.foods.length >= 6) this.foods.shift();
    this.foods.push({ x: p.x, y: p.y, r: 4.4 });
  }

  private paintField(ctx: CanvasRenderingContext2D) {
    if (!this.scratch) {
      this.scratch = document.createElement("canvas");
      this.scratch.width = GRID;
      this.scratch.height = GRID;
    }
    const scratch = this.scratch.getContext("2d", { willReadFrequently: true });
    if (!scratch) return;
    if (!this.image) this.image = scratch.createImageData(GRID, GRID);
    const data = this.image.data;
    const home = this.home.a;
    const food = this.food.a;
    for (let i = 0; i < home.length; i++) {
      const f = Math.min(1, food[i]! / 2.2);
      const h = Math.min(1, home[i]! / 2.2);
      const p = i * 4;
      data[p] = 8 + 190 * f + 24 * h;
      data[p + 1] = 8 + 150 * f + 36 * h;
      data[p + 2] = 10 + 28 * f + 160 * h;
      data[p + 3] = 255;
    }
    scratch.putImageData(this.image, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.scratch, 0, 0, this.viewW, this.viewH);
  }
}
