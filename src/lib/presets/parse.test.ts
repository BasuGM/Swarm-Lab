import { describe, expect, it } from "vitest";
import { parseSeed, resolveStudioQuery } from "@/lib/presets/parse";

describe("studio query", () => {
  it("falls back when the query is malformed", () => {
    const config = resolveStudioQuery({ sim: "nope", preset: "nope", seed: "abc" });
    expect(config.sim).toBe("boids");
    expect(config.presetId).toBe("classic");
    expect(config.seed).toBe(1);
    expect(config.params.population).toBeGreaterThan(0);
  });

  it("accepts a known preset and seed", () => {
    const config = resolveStudioQuery({ sim: "slime", preset: "branching", seed: "42" });
    expect(config.sim).toBe("slime");
    expect(config.presetId).toBe("branching");
    expect(config.seed).toBe(42);
    expect(config.params.sensorAngle).toBe(58);
  });

  it("rejects seeds outside the allowed range", () => {
    expect(parseSeed("0")).toBe(1);
    expect(parseSeed("-4")).toBe(1);
    expect(parseSeed("4.2")).toBe(1);
    expect(parseSeed(null)).toBe(1);
    expect(parseSeed("18")).toBe(18);
  });
});
