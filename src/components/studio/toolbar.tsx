"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { SIM_LIST, SIMS } from "@/lib/presets/catalog";
import { useStudio } from "@/lib/studio/store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Inspector } from "@/components/studio/inspector";

export function Toolbar() {
  const sim = useStudio((state) => state.sim);
  const presetId = useStudio((state) => state.presetId);
  const playing = useStudio((state) => state.playing);
  const pointerMode = useStudio((state) => state.pointerMode);
  const setSim = useStudio((state) => state.setSim);
  const setPreset = useStudio((state) => state.setPreset);
  const togglePlaying = useStudio((state) => state.togglePlaying);
  const reset = useStudio((state) => state.reset);
  const meta = SIMS[sim];
  const mode = meta.pointerModes.find((item) => item.id === pointerMode) ?? meta.pointerModes[0]!;

  return (
    <div className="border-b border-border">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" className="min-w-36 justify-between" />}>
            {meta.name}
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {SIM_LIST.map((item) => (
              <DropdownMenuItem key={item.id} onClick={() => setSim(item.id)}>
                {item.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button type="button" variant="outline" aria-pressed={playing} onClick={togglePlaying}>
          {playing ? <Pause /> : <Play />}
          {playing ? "Pause" : "Play"}
        </Button>
        <Button type="button" variant="outline" onClick={reset} aria-label="Reset simulation">
          <RotateCcw />
          Reset
        </Button>
        <Select
          value={presetId}
          onValueChange={(value) => {
            if (value) setPreset(value);
          }}
        >
          <SelectTrigger className="h-10 w-[10.5rem] rounded-2xl" aria-label="Preset">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {meta.presets.map((preset) => (
              <SelectItem key={preset.id} value={preset.id}>
                {preset.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Sheet>
          <SheetTrigger className="md:hidden" render={<Button variant="outline" className="md:hidden" />}>
            Parameters
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[78dvh] overflow-y-auto rounded-t-2xl">
            <SheetHeader>
              <SheetTitle>Parameters</SheetTitle>
              <SheetDescription>{meta.name}</SheetDescription>
            </SheetHeader>
            <Inspector />
          </SheetContent>
        </Sheet>
      </div>
      <p className="px-3 pb-2 text-xs leading-5 text-muted-foreground">{mode.hint}</p>
    </div>
  );
}
