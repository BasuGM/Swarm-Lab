"use client";

import { useSyncExternalStore } from "react";
import { SIMS } from "@/lib/presets/catalog";
import { getStatus, subscribeStatus } from "@/lib/studio/status";
import { useStudio } from "@/lib/studio/store";

export function StatusBar() {
  const status = useSyncExternalStore(subscribeStatus, getStatus, getStatus);
  const sim = useStudio((state) => state.sim);
  const playing = useStudio((state) => state.playing);
  const pointerMode = useStudio((state) => state.pointerMode);
  const meta = SIMS[sim];
  const mode = meta.pointerModes.find((item) => item.id === pointerMode)?.label ?? pointerMode;
  const running = playing && status.running;
  const summary = `${running ? "Running" : "Paused"} ${meta.name.toLowerCase()} with ${status.agents || "…"} agents. Pointer: ${mode}. ${meta.boundary}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-3 py-2">
      <p className="font-mono text-xs text-muted-foreground">
        {status.agents} agents · {running ? "running" : "paused"} · {Math.round(status.fps)} fps
      </p>
      <p className="sr-only" aria-live="polite">
        {summary}
      </p>
    </div>
  );
}
