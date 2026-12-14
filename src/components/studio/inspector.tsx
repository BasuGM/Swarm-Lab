"use client";

import { useId, useState } from "react";
import { formatValue, SIMS, SPECIES } from "@/lib/presets/catalog";
import { sendCommand } from "@/lib/studio/commands";
import { useStudio } from "@/lib/studio/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function Inspector() {
  const sim = useStudio((state) => state.sim);
  const params = useStudio((state) => state.params);
  const matrix = useStudio((state) => state.matrix);
  const trails = useStudio((state) => state.trails);
  const pointerMode = useStudio((state) => state.pointerMode);
  const seed = useStudio((state) => state.seed);
  const setParam = useStudio((state) => state.setParam);
  const setMatrixCell = useStudio((state) => state.setMatrixCell);
  const randomizeMatrix = useStudio((state) => state.randomizeMatrix);
  const setSeed = useStudio((state) => state.setSeed);
  const setTrails = useStudio((state) => state.setTrails);
  const setPointerMode = useStudio((state) => state.setPointerMode);
  const meta = SIMS[sim];
  const trailsId = useId();

  return (
    <div className="px-4 py-4">
      <Tabs defaultValue="controls">
        <TabsList className="w-full">
          <TabsTrigger value="controls" className="flex-1">
            Controls
          </TabsTrigger>
          <TabsTrigger value="about" className="flex-1">
            About
          </TabsTrigger>
        </TabsList>
        <TabsContent value="controls" className="space-y-4 pt-4">
          {meta.params.map((param) => {
            const value = params[param.key] ?? param.min;
            return (
              <div key={param.key} className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Tooltip>
                    <TooltipTrigger
                      render={<button type="button" className="text-left text-sm text-foreground" />}
                    >
                      {param.label}
                    </TooltipTrigger>
                    <TooltipContent>{param.hint}</TooltipContent>
                  </Tooltip>
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatValue(value, param.step)}
                  </span>
                </div>
                <Slider
                  value={[value]}
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  aria-label={param.label}
                  onValueChange={(next) => {
                    const resolved = Array.isArray(next) ? next[0] : next;
                    if (typeof resolved === "number") setParam(param.key, resolved);
                  }}
                />
              </div>
            );
          })}
          <Separator />
          <div className="space-y-2">
            <p className="text-sm">Pointer</p>
            <Select
              value={pointerMode}
              onValueChange={(value) => {
                if (value) setPointerMode(value);
              }}
            >
              <SelectTrigger className="h-10 w-full rounded-2xl" aria-label="Pointer mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {meta.pointerModes.map((mode) => (
                  <SelectItem key={mode.id} value={mode.id}>
                    {mode.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={trailsId} className="text-sm">
              Trails
            </label>
            <Switch id={trailsId} checked={trails} onCheckedChange={setTrails} />
          </div>
          {(sim === "ants" || sim === "slime") && (
            <Button type="button" variant="outline" className="w-full" onClick={() => sendCommand("clear-trails")}>
              Clear trails
            </Button>
          )}
          {sim === "particles" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm">Species forces</p>
                <Button type="button" variant="outline" onClick={randomizeMatrix}>
                  Randomize
                </Button>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">
                Each row is how that species reacts. Positive attracts, negative repels.
              </p>
              {SPECIES.map((species, row) => (
                <div key={species.id} className="space-y-2">
                  <p className="flex items-center gap-2 text-xs">
                    <span className="size-2 rounded-full" style={{ background: species.color }} />
                    {species.label}
                  </p>
                  {SPECIES.map((other, column) => {
                    const index = row * 4 + column;
                    const value = matrix[index] ?? 0;
                    return (
                      <div key={other.id} className="grid grid-cols-[3.2rem_1fr_2rem] items-center gap-2">
                        <span className="text-[11px] text-muted-foreground">{other.label}</span>
                        <Slider
                          value={[value]}
                          min={-1}
                          max={1}
                          step={0.05}
                          aria-label={`${species.label} toward ${other.label}`}
                          onValueChange={(next) => {
                            const resolved = Array.isArray(next) ? next[0] : next;
                            if (typeof resolved === "number") setMatrixCell(index, resolved);
                          }}
                        />
                        <span className="text-right font-mono text-[11px] text-muted-foreground">
                          {value.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
          <Separator />
          <SeedField key={seed} seed={seed} onApply={setSeed} />
        </TabsContent>
        <TabsContent value="about" className="space-y-4 pt-4 text-sm leading-6 text-muted-foreground">
          <p className="text-foreground">{meta.rules}</p>
          <p>
            <span className="text-foreground">Try. </span>
            {meta.tryThis}
          </p>
          <p>
            <span className="text-foreground">Watch. </span>
            {meta.observe}
          </p>
          <p>
            <span className="text-foreground">Limits. </span>
            {meta.limits}
          </p>
          <p>{meta.boundary}</p>
          <p>Space plays or pauses while the canvas is focused.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SeedField({ seed, onApply }: { seed: number; onApply: (seed: number) => void }) {
  const [draft, setDraft] = useState(String(seed));
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm">
        Seed
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          inputMode="numeric"
          className="h-10 rounded-2xl font-mono"
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type="button" variant="outline" onClick={() => onApply(Number(draft))}>
          Apply
        </Button>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        The same seed restarts the same layout. Pointer drags are not part of the seed.
      </p>
    </div>
  );
}
