import type { Metadata } from "next";
import Link from "next/link";
import { SIM_LIST } from "@/lib/presets/catalog";

export const metadata: Metadata = {
  title: "Learn",
  description: "What the local rules are, what to look for, and what these models leave out.",
};

export default function LearnPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl space-y-4">
        <h1 className="font-heading text-[clamp(32px,5vw,56px)] leading-[1.05] font-normal tracking-[-0.05em]">
          Learn
        </h1>
        <p className="text-[18px] leading-[1.5] text-muted-foreground">
          The interesting part is not stored in any one agent. It shows up between them. These notes stay with the simplified models in the studio.
        </p>
      </div>
      <div className="flex max-w-2xl flex-col gap-16">
        {SIM_LIST.map((meta) => (
          <section key={meta.id} id={meta.id} className="space-y-4">
            <h2 className="font-heading text-[clamp(28px,4vw,40px)] leading-none font-normal tracking-[-0.04em]">
              {meta.name}
            </h2>
            <p className="text-[18px] leading-[1.5] text-foreground">{meta.rules}</p>
            <p className="text-[16px] leading-7 text-muted-foreground">
              <span className="text-foreground">Try. </span>
              {meta.tryThis}
            </p>
            <p className="text-[16px] leading-7 text-muted-foreground">
              <span className="text-foreground">Watch. </span>
              {meta.observe}
            </p>
            <p className="text-[16px] leading-7 text-muted-foreground">
              <span className="text-foreground">Limits. </span>
              {meta.limits}
            </p>
            <p className="text-[16px] leading-7 text-muted-foreground">{meta.boundary}</p>
            <Link
              href={`/studio?sim=${meta.id}&preset=${meta.presets[0]!.id}&seed=1`}
              className="inline-flex text-sm font-medium text-foreground"
            >
              Open {meta.name.toLowerCase()} in the studio
            </Link>
          </section>
        ))}
      </div>
    </main>
  );
}
