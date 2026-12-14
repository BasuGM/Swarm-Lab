import { z } from "zod";
import { SIMS, type SimId } from "@/lib/presets/catalog";

export const simIdSchema = z.enum(["boids", "ants", "slime", "particles"]);

const seedSchema = z.coerce.number().int().min(1).max(1_000_000_000);

export type StudioConfig = {
  sim: SimId;
  presetId: string;
  seed: number;
  params: Record<string, number>;
  matrix: number[];
  pointerMode: string;
  trails: boolean;
};

export function parseSeed(value: string | null | undefined) {
  if (value == null || value.trim() === "") return 1;
  const parsed = seedSchema.safeParse(value);
  return parsed.success ? parsed.data : 1;
}

export function defaultMatrix() {
  return SIMS.particles.presets[0]!.matrix!.slice();
}

export function resolveStudioQuery(input: {
  sim?: string | null;
  preset?: string | null;
  seed?: string | null;
}): StudioConfig {
  const simParsed = simIdSchema.safeParse(input.sim);
  const sim: SimId = simParsed.success ? simParsed.data : "boids";
  const meta = SIMS[sim];
  const preset = meta.presets.find((item) => item.id === input.preset) ?? meta.presets[0]!;
  return {
    sim,
    presetId: preset.id,
    seed: parseSeed(input.seed),
    params: { ...preset.params },
    matrix: preset.matrix ? preset.matrix.slice() : defaultMatrix(),
    pointerMode: meta.defaultPointer,
    trails: meta.defaultTrails,
  };
}
