"use client";

import { useEffect, useState } from "react";
import { createEngine } from "@/lib/simulations/create";
import { SIMS, type SimId } from "@/lib/presets/catalog";

function renderStill(sim: SimId) {
  const meta = SIMS[sim];
  const preset = meta.presets[0]!;
  const engine = createEngine(sim);
  const width = 640;
  const height = 360;
  engine.resize(width, height);
  engine.reset(meta.thumbSeed);
  engine.configure({ ...preset.params, population: meta.thumbPopulation }, preset.matrix);
  engine.setTrails(meta.defaultTrails);
  const steps = sim === "ants" ? 240 : sim === "slime" ? 80 : sim === "particles" ? 140 : 50;
  for (let i = 0; i < steps; i++) engine.step(1 / 60);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    engine.dispose();
    return "";
  }
  engine.render(ctx);
  const url = canvas.toDataURL("image/png");
  engine.dispose();
  return url;
}

export function useSimStills(ids: readonly SimId[]) {
  const [urls, setUrls] = useState<Partial<Record<SimId, string>>>({});
  const key = ids.join(",");

  useEffect(() => {
    let cancel = false;
    const run = async () => {
      for (const id of ids) {
        if (cancel) return;
        const url = renderStill(id);
        if (cancel) return;
        setUrls((prev) => ({ ...prev, [id]: url }));
        await new Promise((resolve) => setTimeout(resolve, 16));
      }
    };
    void run();
    return () => {
      cancel = true;
    };
  }, [ids, key]);

  return urls;
}
