import { AntEngine } from "@/lib/simulations/ants";
import { BoidsEngine } from "@/lib/simulations/boids";
import { ParticleEngine } from "@/lib/simulations/particles";
import { SlimeEngine } from "@/lib/simulations/slime";
import type { SimulationEngine } from "@/lib/simulations/types";
import type { SimId } from "@/lib/presets/catalog";

export function createEngine(id: SimId): SimulationEngine {
  switch (id) {
    case "boids":
      return new BoidsEngine();
    case "ants":
      return new AntEngine();
    case "slime":
      return new SlimeEngine();
    case "particles":
      return new ParticleEngine();
  }
}
