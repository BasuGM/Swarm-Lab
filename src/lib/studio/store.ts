"use client";

import { create } from "zustand";
import { SIMS, type SimId } from "@/lib/presets/catalog";
import { resolveStudioQuery, type StudioConfig } from "@/lib/presets/parse";
import { mulberry32 } from "@/lib/math/rng";

const initial = resolveStudioQuery({});

type StudioState = StudioConfig & {
  playing: boolean;
  hydrated: boolean;
  resetNonce: number;
  applyQuery: (query: { sim?: string | null; preset?: string | null; seed?: string | null }) => void;
  setSim: (sim: SimId) => void;
  setPreset: (id: string) => void;
  setParam: (key: string, value: number) => void;
  setMatrixCell: (index: number, value: number) => void;
  randomizeMatrix: () => void;
  setSeed: (seed: number) => void;
  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setTrails: (trails: boolean) => void;
  setPointerMode: (mode: string) => void;
  reset: () => void;
};

function syncUrl(sim: string, presetId: string, seed: number) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  params.set("sim", sim);
  params.set("preset", presetId);
  params.set("seed", String(seed));
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, "", next);
}

export const useStudio = create<StudioState>((set, get) => ({
  ...initial,
  playing: true,
  hydrated: false,
  resetNonce: 0,
  applyQuery: (query) => {
    const next = resolveStudioQuery(query);
    const current = get();
    if (
      current.hydrated &&
      current.sim === next.sim &&
      current.presetId === next.presetId &&
      current.seed === next.seed
    ) {
      return;
    }
    set({
      ...next,
      hydrated: true,
      playing: current.hydrated ? current.playing : true,
      resetNonce: current.resetNonce + 1,
    });
    syncUrl(next.sim, next.presetId, next.seed);
  },
  setSim: (sim) => {
    const next = resolveStudioQuery({ sim, seed: String(get().seed) });
    set({ ...next, hydrated: true, playing: get().playing, resetNonce: get().resetNonce + 1 });
    syncUrl(next.sim, next.presetId, next.seed);
  },
  setPreset: (id) => {
    const current = get();
    const next = resolveStudioQuery({ sim: current.sim, preset: id, seed: String(current.seed) });
    set({ ...next, hydrated: true, playing: current.playing, resetNonce: current.resetNonce + 1 });
    syncUrl(next.sim, next.presetId, next.seed);
  },
  setParam: (key, value) => set((state) => ({ params: { ...state.params, [key]: value } })),
  setMatrixCell: (index, value) =>
    set((state) => {
      const matrix = state.matrix.slice();
      matrix[index] = value;
      return { matrix };
    }),
  randomizeMatrix: () => {
    const rand = mulberry32((Math.random() * 1_000_000_000) | 0);
    const matrix = Array.from({ length: 16 }, () => Math.round((rand() * 2 - 1) * 100) / 100);
    set({ matrix });
  },
  setSeed: (seed) => {
    const clamped = Math.max(1, Math.min(1_000_000_000, Math.round(seed) || 1));
    set({ seed: clamped, resetNonce: get().resetNonce + 1 });
    const state = get();
    syncUrl(state.sim, state.presetId, state.seed);
  },
  setPlaying: (playing) => set({ playing }),
  togglePlaying: () => set((state) => ({ playing: !state.playing })),
  setTrails: (trails) => set({ trails }),
  setPointerMode: (pointerMode) => set({ pointerMode }),
  reset: () => set((state) => ({ resetNonce: state.resetNonce + 1 })),
}));

export function simMeta(id: SimId = useStudio.getState().sim) {
  return SIMS[id];
}
