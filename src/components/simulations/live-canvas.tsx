"use client";

import { useEffect, useRef } from "react";
import { createEngine } from "@/lib/simulations/create";
import type { SimId } from "@/lib/presets/catalog";
import { bindCommands } from "@/lib/studio/commands";
import { setStatus } from "@/lib/studio/status";
import { useStudio } from "@/lib/studio/store";
import type { SimulationEngine } from "@/lib/simulations/types";

export type LiveState = {
  playing: boolean;
  params: Record<string, number>;
  matrix: number[];
  trails: boolean;
  pointerMode: string;
};

export function LiveCanvas({
  sim,
  seed,
  resetKey,
  getLive,
  interactive = false,
  autoplay = false,
  label,
}: {
  sim: SimId;
  seed: number;
  resetKey: number;
  getLive: () => LiveState;
  interactive?: boolean;
  autoplay?: boolean;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SimulationEngine | null>(null);
  const getLiveRef = useRef(getLive);

  useEffect(() => {
    getLiveRef.current = getLive;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const engine = createEngine(sim);
    engineRef.current = engine;
    const parent = canvas.parentElement;
    let raf = 0;
    let last = performance.now();
    let frames = 0;
    let acc = 0;
    let lastPublish = last;
    let visible = true;
    let ready = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const bw = Math.floor(rect.width * dpr);
      const bh = Math.floor(rect.height * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.resize(rect.width, rect.height);
      return true;
    };

    const boot = () => {
      ready = fit();
      if (!ready) return;
      engine.reset(seed);
      const live = getLiveRef.current();
      engine.configure(live.params, live.matrix);
      engine.setTrails(live.trails);
      ctx.setTransform(Math.min(2, window.devicePixelRatio || 1), 0, 0, Math.min(2, window.devicePixelRatio || 1), 0, 0);
      engine.render(ctx);
    };
    boot();

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(() => {
      const wasReady = ready;
      ready = fit();
      if (ready && !wasReady) {
        engine.reset(seed);
        const live = getLiveRef.current();
        engine.configure(live.params, live.matrix);
      }
    });
    if (parent) resizeObserver.observe(parent);
    if (interactive) bindCommands((name) => engine.command(name));

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!ready) {
        ready = fit();
        if (!ready) return;
        engine.reset(seed);
      }
      if (document.hidden || !visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const live = getLiveRef.current();
      engine.configure(live.params, live.matrix);
      engine.setTrails(live.trails);
      const running = live.playing || (autoplay && !reducedMotion);
      if (running) engine.step(dt);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.render(ctx);
      frames += 1;
      acc += dt;
      if (now - lastPublish > 500) {
        setStatus({
          fps: acc > 0 ? frames / acc : 0,
          agents: engine.agentCount,
          running,
        });
        frames = 0;
        acc = 0;
        lastPublish = now;
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      if (interactive) bindCommands(null);
      engine.dispose();
      engineRef.current = null;
    };
  }, [autoplay, sim, seed, resetKey, interactive]);

  const point = (event: React.PointerEvent<HTMLCanvasElement>, down: boolean) => {
    if (!interactive) return;
    const live = getLiveRef.current();
    engineRef.current?.pointer(event.nativeEvent.offsetX, event.nativeEvent.offsetY, down, live.pointerMode);
  };

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full touch-none bg-black"
      role="application"
      aria-label={label}
      aria-keyshortcuts={interactive ? "Space" : undefined}
      tabIndex={interactive ? 0 : -1}
      onPointerDown={(event) => {
        if (!interactive) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        point(event, true);
      }}
      onPointerMove={(event) => {
        if (!interactive || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        point(event, true);
      }}
      onPointerUp={(event) => point(event, false)}
      onPointerCancel={(event) => point(event, false)}
      onKeyDown={(event) => {
        if (!interactive || event.key !== " ") return;
        event.preventDefault();
        useStudio.getState().togglePlaying();
      }}
    />
  );
}
