import { mulberry32, type Rng } from "@/lib/math/rng";
import { readParam } from "@/lib/math/vec";
import { ScalarField } from "@/lib/spatial/field";
import type { SimulationEngine } from "@/lib/simulations/types";

const MAX = 2500;
const GRID = 150;

export class SlimeEngine implements SimulationEngine {
  readonly grid = GRID;
  x = new Float32Array(MAX);
  y = new Float32Array(MAX);
  private heading = new Float32Array(MAX);
  readonly field = new ScalarField(GRID, GRID);
  private rng: Rng = mulberry32(1);
  private seed = 1;
  private viewW = 1;
  private viewH = 1;
  population = 1400;
  private sensorAngle = 28;
  private sensorDistance = 10;
  private turnRate = 140;
  private deposit = 1.1;
  private decay = 0.12;
  private speed = 14;
  private trails = true;
  private down = false;
  private mode = "attractant";
  private pointerX = 0;
  private pointerY = 0;
  private scratch: HTMLCanvasElement | null = null;
  private image: ImageData | null = null;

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
    const next = Math.round(readParam(params, "population", prev, 200, MAX));
    this.sensorAngle = readParam(params, "sensorAngle", this.sensorAngle, 8, 90);
    this.sensorDistance = readParam(params, "sensorDistance", this.sensorDistance, 3, 22);
    this.turnRate = readParam(params, "turnRate", this.turnRate, 20, 280);
    this.deposit = readParam(params, "deposit", this.deposit, 0.2, 3);
    this.decay = readParam(params, "decay", this.decay, 0.02, 1);
    this.speed = readParam(params, "speed", this.speed, 4, 28);
    if (next !== prev) {
      this.population = next;
      this.spawn();
    }
  }

  setTrails(on: boolean) {
    this.trails = on;
  }

  pointer(x: number, y: number, down: boolean, mode: string) {
    this.pointerX = x;
    this.pointerY = y;
    this.down = down;
    this.mode = mode;
    if (down) this.applyPointer();
  }

  command(name: string) {
    if (name === "clear-trails") this.field.clear();
  }

  step(dt: number) {
    const n = this.population;
    const bounded = dt < 0 ? 0 : dt > 0.05 ? 0.05 : dt;
    const ang = (this.sensorAngle * Math.PI) / 180;
    const dist = this.sensorDistance;
    const turn = ((this.turnRate * Math.PI) / 180) * bounded;
    const field = this.field;

    for (let i = 0; i < n; i++) {
      const h = this.heading[i]!;
      const px = this.x[i]!;
      const py = this.y[i]!;
      const left = field.sample(px + Math.cos(h - ang) * dist, py + Math.sin(h - ang) * dist);
      const center = field.sample(px + Math.cos(h) * dist, py + Math.sin(h) * dist);
      const right = field.sample(px + Math.cos(h + ang) * dist, py + Math.sin(h + ang) * dist);
      let next = h;
      if (center >= left && center >= right) next += (this.rng() - 0.5) * turn * 0.2;
      else if (left > right) next -= turn;
      else if (right > left) next += turn;
      else next += (this.rng() < 0.5 ? -1 : 1) * turn;

      let nx = px + Math.cos(next) * this.speed * bounded;
      let ny = py + Math.sin(next) * this.speed * bounded;
      if (nx < 1.5) {
        nx = 1.5;
        next = Math.PI - next;
      } else if (nx > GRID - 2.5) {
        nx = GRID - 2.5;
        next = Math.PI - next;
      }
      if (ny < 1.5) {
        ny = 1.5;
        next = -next;
      } else if (ny > GRID - 2.5) {
        ny = GRID - 2.5;
        next = -next;
      }
      this.heading[i] = next;
      this.x[i] = nx;
      this.y[i] = ny;
      field.deposit(nx, ny, this.deposit * bounded * 4);
    }
    field.evaporateDiffuse(this.decay, 1.1, bounded);
  }

  render(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, this.viewW, this.viewH);
    if (this.trails && typeof document !== "undefined") this.paintField(ctx);
    if (!this.trails) {
      const sx = this.viewW / GRID;
      const sy = this.viewH / GRID;
      ctx.fillStyle = "#e6e0d4";
      ctx.beginPath();
      for (let i = 0; i < this.population; i++) {
        ctx.moveTo(this.x[i]! * sx + 1.2, this.y[i]! * sy);
        ctx.arc(this.x[i]! * sx, this.y[i]! * sy, 1.15, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  dispose() {
    this.scratch = null;
    this.image = null;
  }

  private spawn() {
    this.rng = mulberry32(this.seed);
    this.field.clear();
    const n = this.population;
    for (let i = 0; i < n; i++) {
      this.x[i] = 2 + this.rng() * (GRID - 4);
      this.y[i] = 2 + this.rng() * (GRID - 4);
      this.heading[i] = this.rng() * Math.PI * 2;
    }
  }

  private toGrid(px: number, py: number) {
    return { x: (px / this.viewW) * GRID, y: (py / this.viewH) * GRID };
  }

  private applyPointer() {
    const p = this.toGrid(this.pointerX, this.pointerY);
    if (this.mode === "clear") {
      this.field.erase(p.x, p.y, 8);
      return;
    }
    for (let y = -3; y <= 3; y++) {
      for (let x = -3; x <= 3; x++) {
        const d2 = x * x + y * y;
        if (d2 > 10) continue;
        this.field.deposit(p.x + x, p.y + y, 1.4 * (1 - d2 / 12));
      }
    }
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
    const cells = this.field.a;
    for (let i = 0; i < cells.length; i++) {
      const raw = Math.max(0, cells[i]!);
      const v = Math.min(1, Math.pow(raw / 3.4, 1.45));
      const p = i * 4;
      data[p] = v * 236;
      data[p + 1] = v * 226;
      data[p + 2] = v * 206;
      data[p + 3] = 255;
    }
    scratch.putImageData(this.image, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.scratch, 0, 0, this.viewW, this.viewH);
  }
}
