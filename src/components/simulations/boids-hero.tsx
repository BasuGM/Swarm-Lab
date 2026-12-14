"use client";

import { useCallback, useState } from "react";
import { LiveCanvas, type LiveState } from "@/components/simulations/live-canvas";
import { Button } from "@/components/ui/button";
import { SIMS } from "@/lib/presets/catalog";

const previewParams = { ...SIMS.boids.presets[0]!.params, population: 180 };

export function BoidsHero() {
  const [started, setStarted] = useState(false);
  const getLive = useCallback(
    (): LiveState => ({
      playing: started,
      params: previewParams,
      matrix: [],
      trails: false,
      pointerMode: "repel",
    }),
    [started],
  );

  return (
    <div className="relative h-[min(70vw,520px)] min-h-[280px] overflow-hidden rounded-2xl border border-border bg-black">
      <LiveCanvas
        sim="boids"
        seed={7}
        resetKey={0}
        autoplay
        getLive={getLive}
        label="Live bird flocking preview"
      />
      {started ? null : (
        <div className="pointer-events-none absolute inset-0 hidden items-end justify-start p-4 motion-reduce:pointer-events-auto motion-reduce:flex">
          <Button type="button" onClick={() => setStarted(true)}>
            Play preview
          </Button>
        </div>
      )}
    </div>
  );
}
