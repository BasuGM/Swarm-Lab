"use client";

import { useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { LiveCanvas, type LiveState } from "@/components/simulations/live-canvas";
import { Inspector } from "@/components/studio/inspector";
import { StatusBar } from "@/components/studio/status-bar";
import { Toolbar } from "@/components/studio/toolbar";
import { SIMS } from "@/lib/presets/catalog";
import { useStudio } from "@/lib/studio/store";

function CanvasPane() {
  const sim = useStudio((state) => state.sim);
  const seed = useStudio((state) => state.seed);
  const resetKey = useStudio((state) => state.resetNonce);
  const hydrated = useStudio((state) => state.hydrated);
  const getLive = useCallback((): LiveState => {
    const state = useStudio.getState();
    return {
      playing: state.playing,
      params: state.params,
      matrix: state.matrix,
      trails: state.trails,
      pointerMode: state.pointerMode,
    };
  }, []);

  if (!hydrated) return <div className="min-h-[240px] flex-1 bg-black" />;

  return (
    <div className="relative min-h-[240px] min-w-0 flex-1 bg-black">
      <LiveCanvas
        sim={sim}
        seed={seed}
        resetKey={resetKey}
        getLive={getLive}
        interactive
        label={SIMS[sim].canvasLabel}
      />
    </div>
  );
}

export function StudioApp() {
  const params = useSearchParams();
  const applyQuery = useStudio((state) => state.applyQuery);
  const ready = useRef(false);

  useEffect(() => {
    applyQuery({
      sim: params.get("sim"),
      preset: params.get("preset"),
      seed: params.get("seed"),
    });
    if (!ready.current) {
      ready.current = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        useStudio.getState().setPlaying(false);
      }
    }
  }, [applyQuery, params]);

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="order-1 flex min-h-0 flex-1 md:order-2">
          <CanvasPane />
          <aside className="hidden w-[300px] shrink-0 overflow-y-auto border-l border-border md:block">
            <Inspector />
          </aside>
        </div>
        <div className="order-2 md:order-1">
          <Toolbar />
        </div>
      </div>
      <StatusBar />
    </div>
  );
}
