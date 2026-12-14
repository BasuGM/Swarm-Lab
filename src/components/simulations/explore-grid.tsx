"use client";

import Link from "next/link";
import { SIM_IDS, SIMS } from "@/lib/presets/catalog";
import { useSimStills } from "@/components/simulations/sim-stills";

export function ExploreGrid({ compact = false }: { compact?: boolean }) {
  const stills = useSimStills(SIM_IDS);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {SIM_IDS.map((id) => {
        const meta = SIMS[id];
        const preset = meta.presets[0]!;
        const href = `/studio?sim=${meta.id}&preset=${preset.id}&seed=${meta.thumbSeed}`;
        return (
          <article key={meta.id} className="overflow-hidden rounded-2xl border border-border bg-[#080808]">
            <div className="aspect-video bg-black">
              {stills[id] ? (
                // Engine-generated still, not a content image.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={stills[id]} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full bg-black" />
              )}
            </div>
            <div className="space-y-3 p-5">
              <h2 className="font-heading text-[28px] leading-none font-normal tracking-[-0.04em]">{meta.name}</h2>
              <p className="text-sm leading-6 text-muted-foreground">{meta.blurb}</p>
              {compact ? null : (
                <Link href={href} className="inline-flex text-sm font-medium text-foreground">
                  Open in studio
                </Link>
              )}
              {compact ? (
                <Link href={href} className="inline-flex text-sm font-medium text-foreground">
                  Open
                </Link>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
