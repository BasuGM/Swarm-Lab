import { describe, expect, it } from "vitest";
import { mulberry32 } from "@/lib/math/rng";
import { ScalarField } from "@/lib/spatial/field";
import { AntEngine } from "@/lib/simulations/ants";
import { BoidsEngine } from "@/lib/simulations/boids";
import { ParticleEngine } from "@/lib/simulations/particles";
import { SlimeEngine } from "@/lib/simulations/slime";

describe("seeded rng", () => {
  it("repeats the same sequence", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe("trail field", () => {
  it("evaporates a deposit", () => {
    const field = new ScalarField(8, 8);
    field.deposit(3.2, 3.4, 4);
    const before = field.sum();
    field.evaporateDiffuse(1, 0, 1);
    const after = field.sum();
    expect(before).toBeGreaterThan(1);
    expect(after).toBeLessThan(before * 0.5);
    expect(after).toBeGreaterThan(0);
  });
});

describe("boids", () => {
  it("restarts from the same seed", () => {
    const engine = new BoidsEngine();
    engine.resize(320, 240);
    engine.configure({
      population: 24,
      separation: 1,
      alignment: 1,
      cohesion: 1,
      perception: 50,
      maxSpeed: 80,
    });
    engine.reset(42);
    const first = Array.from(engine.px.slice(0, 24));
    engine.reset(42);
    expect(Array.from(engine.px.slice(0, 24))).toEqual(first);
  });

  it("separates a close pair and stays finite", () => {
    const engine = new BoidsEngine();
    engine.resize(400, 400);
    engine.reset(1);
    engine.configure({
      population: 2,
      separation: 3,
      alignment: 0,
      cohesion: 0,
      perception: 100,
      maxSpeed: 100,
    });
    engine.px[0] = 200;
    engine.py[0] = 200;
    engine.vx[0] = 0;
    engine.vy[0] = 0;
    engine.px[1] = 212;
    engine.py[1] = 200;
    engine.vx[1] = 0;
    engine.vy[1] = 0;
    for (let i = 0; i < 50; i++) engine.step(1 / 60);
    expect(Math.hypot(engine.px[0]! - engine.px[1]!, engine.py[0]! - engine.py[1]!)).toBeGreaterThan(12);

    engine.configure({ population: 40, separation: 1.2, alignment: 1, cohesion: 0.8, perception: 48, maxSpeed: 90 });
    for (let i = 0; i < 30; i++) engine.step(1 / 60);
    for (let i = 0; i < engine.population; i++) {
      expect(Number.isFinite(engine.px[i]!)).toBe(true);
      expect(Number.isFinite(engine.vy[i]!)).toBe(true);
    }
  });

  it("ignores a non-finite population", () => {
    const engine = new BoidsEngine();
    engine.resize(200, 200);
    engine.reset(3);
    const before = engine.population;
    engine.configure({ population: Number.NaN, separation: 99 });
    expect(engine.population).toBe(before);
  });
});

describe("ants and slime", () => {
  it("picks up food when an ant is standing on it", () => {
    const engine = new AntEngine();
    engine.resize(300, 300);
    engine.reset(2);
    engine.configure({
      population: 20,
      sensorDistance: 10,
      sensorAngle: 40,
      deposit: 1,
      evaporation: 0.2,
      diffusion: 0.2,
    });
    const food = engine.foods[0]!;
    engine.x[0] = food.x;
    engine.y[0] = food.y;
    engine.state[0] = 0;
    engine.step(0.05);
    expect(engine.state[0]).toBe(1);
  });

  it("deposits trail", () => {
    const engine = new SlimeEngine();
    engine.resize(200, 200);
    engine.reset(4);
    engine.configure({
      population: 30,
      sensorAngle: 20,
      sensorDistance: 8,
      turnRate: 40,
      deposit: 2,
      decay: 0,
      speed: 0,
    });
    engine.step(0.05);
    expect(engine.field.sum()).toBeGreaterThan(0);
  });
});

describe("particle life", () => {
  it("pulls an attracting pair closer without going non-finite", () => {
    const engine = new ParticleEngine();
    engine.resize(400, 400);
    engine.reset(1);
    const matrix = new Array<number>(16).fill(0);
    matrix[0] = 1;
    engine.configure({ population: 2, radius: 90, strength: 1.6, damping: 0.2 }, matrix);
    engine.species[0] = 0;
    engine.species[1] = 0;
    engine.px[0] = 180;
    engine.py[0] = 200;
    engine.vx[0] = 0;
    engine.vy[0] = 0;
    engine.px[1] = 230;
    engine.py[1] = 200;
    engine.vx[1] = 0;
    engine.vy[1] = 0;
    for (let i = 0; i < 90; i++) engine.step(1 / 60);
    expect(Math.hypot(engine.px[0]! - engine.px[1]!, engine.py[0]! - engine.py[1]!)).toBeLessThan(48);
    expect(Number.isFinite(engine.px[0]! + engine.vx[1]!)).toBe(true);
  });
});
