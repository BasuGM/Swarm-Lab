import { mulberry32, type Rng } from "@/lib/math/rng";
import { clamp, readParam, wrapDelta } from "@/lib/math/vec";
import { SpatialHash } from "@/lib/spatial/hash";
import type { SimulationEngine } from "@/lib/simulations/types";

const MAX = 600;

function steer(
  dx: number,
  dy: number,
  vx: number,
  vy: number,
  maxSpeed: number,
  maxForce: number,
) {
  const mag = Math.hypot(dx, dy);
  if (mag < 1e-6) return [0, 0] as const;
  let sx = (dx / mag) * maxSpeed - vx;
  let sy = (dy / mag) * maxSpeed - vy;
  const sm = Math.hypot(sx, sy);
  if (sm > maxForce) {
    sx = (sx / sm) * maxForce;
    sy = (sy / sm) * maxForce;
  }
  return [sx, sy] as const;
}

export class BoidsEngine implements SimulationEngine {
  readonly maxAgents = MAX;
  px = new Float32Array(MAX);
  py = new Float32Array(MAX);
  vx = new Float32Array(MAX);
  vy = new Float32Array(MAX);
  private fx = new Float32Array(MAX);
  private fy = new Float32Array(MAX);
  private heading = new Float32Array(MAX);
  private hash = new SpatialHash(MAX);
  private rng: Rng = mulberry32(1);
  private seed = 1;
  private w = 0;
  private h = 0;
  population = 260;
  private separation = 1.5;
  private alignment = 1.1;
  private cohesion = 0.85;
  private perception = 64;
  private maxSpeed = 120;
  private trails = false;
  private faded = false;
  private down = false;
  private mode = "repel";
  private pointerX = 0;
  private pointerY = 0;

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

  configure(params: Record<string, number>) {
    const prev = this.population;
    const next = Math.round(readParam(params, "population", prev, 40, MAX));
    this.separation = readParam(params, "separation", this.separation, 0, 3);
    this.alignment = readParam(params, "alignment", this.alignment, 0, 3);
    this.cohesion = readParam(params, "cohesion", this.cohesion, 0, 3);
    this.perception = readParam(params, "perception", this.perception, 20, 140);
    this.maxSpeed = readParam(params, "maxSpeed", this.maxSpeed, 40, 200);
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
    const bounded = clamp(dt, 0, 0.05);
    const perception = this.perception;
    const r2 = perception * perception;
    const sepDist = Math.max(10, perception * 0.42);
    const sep2 = sepDist * sepDist;
    const maxSpeed = this.maxSpeed;
    const maxForce = maxSpeed * 2.4;
    this.hash.rebuild(this.px, this.py, n, w, h, perception);

    for (let i = 0; i < n; i++) {
      let sx = 0;
      let sy = 0;
      let sc = 0;
      let ax = 0;
      let ay = 0;
      let cx = 0;
      let cy = 0;
      let nc = 0;
      const pix = this.px[i]!;
      const piy = this.py[i]!;
      this.hash.forEachNearWrapped(pix, piy, perception, (j) => {
        if (j === i) return;
        const dx = wrapDelta(this.px[j]! - pix, w);
        const dy = wrapDelta(this.py[j]! - piy, h);
        const d2 = dx * dx + dy * dy;
        if (d2 === 0 || d2 > r2) return;
        nc += 1;
        ax += this.vx[j]!;
        ay += this.vy[j]!;
        cx += dx;
        cy += dy;
        if (d2 < sep2) {
          const d = Math.sqrt(d2);
          sx -= dx / d / d;
          sy -= dy / d / d;
          sc += 1;
        }
      });

      let fx = 0;
      let fy = 0;
      const ivx = this.vx[i]!;
      const ivy = this.vy[i]!;
      if (sc > 0) {
        const [stx, sty] = steer(sx, sy, ivx, ivy, maxSpeed, maxForce);
        fx += stx * this.separation;
        fy += sty * this.separation;
      }
      if (nc > 0) {
        const [atx, aty] = steer(ax / nc, ay / nc, ivx, ivy, maxSpeed, maxForce);
        fx += atx * this.alignment;
        fy += aty * this.alignment;
        const [ctx, cty] = steer(cx / nc, cy / nc, ivx, ivy, maxSpeed, maxForce);
        fx += ctx * this.cohesion;
        fy += cty * this.cohesion;
      }
      if (this.down) {
        const dx = this.pointerX - pix;
        const dy = this.pointerY - piy;
        const d = Math.hypot(dx, dy);
        if (d > 1 && d < 200) {
          const sign = this.mode === "attract" ? 1 : -1;
          const falloff = (1 - d / 200) * maxForce * 4 * sign;
          fx += (dx / d) * falloff;
          fy += (dy / d) * falloff;
        }
      }
      this.fx[i] = fx;
      this.fy[i] = fy;
    }

    for (let i = 0; i < n; i++) {
      this.vx[i] = this.vx[i]! + this.fx[i]! * bounded;
      this.vy[i] = this.vy[i]! + this.fy[i]! * bounded;
      let sp = Math.hypot(this.vx[i]!, this.vy[i]!);
      if (sp > maxSpeed) {
        this.vx[i] = (this.vx[i]! / sp) * maxSpeed;
        this.vy[i] = (this.vy[i]! / sp) * maxSpeed;
        sp = maxSpeed;
      } else if (sp < maxSpeed * 0.25) {
        const ang = sp > 2 ? Math.atan2(this.vy[i]!, this.vx[i]!) : this.heading[i]!;
        const cruise = maxSpeed * 0.45;
        this.vx[i] = Math.cos(ang) * cruise;
        this.vy[i] = Math.sin(ang) * cruise;
      }
      let x = this.px[i]! + this.vx[i]! * bounded;
      let y = this.py[i]! + this.vy[i]! * bounded;
      if (x < 0) x += w;
      else if (x >= w) x -= w;
      if (y < 0) y += h;
      else if (y >= h) y -= h;
      this.px[i] = x;
      this.py[i] = y;
    }
  }

  render(ctx: CanvasRenderingContext2D) {
    if (!this.trails || !this.faded) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, this.w, this.h);
      this.faded = true;
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, this.w, this.h);
    }
    ctx.fillStyle = "#e6e0d4";
    const n = this.population;
    for (let i = 0; i < n; i++) {
      const ang = Math.atan2(this.vy[i]!, this.vx[i]!);
      ctx.save();
      ctx.translate(this.px[i]!, this.py[i]!);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-5, 3.2);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-5, -3.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  dispose() {}

  private spawn() {
    this.rng = mulberry32(this.seed);
    const n = this.population;
    const w = Math.max(this.w, 2);
    const h = Math.max(this.h, 2);
    for (let i = 0; i < n; i++) {
      const ang = this.rng() * Math.PI * 2;
      this.heading[i] = ang;
      this.px[i] = this.rng() * w;
      this.py[i] = this.rng() * h;
      const speed = this.maxSpeed * (0.4 + this.rng() * 0.4);
      this.vx[i] = Math.cos(ang) * speed;
      this.vy[i] = Math.sin(ang) * speed;
    }
  }
}
