import type { Metadata } from "next";
import { ExploreGrid } from "@/components/simulations/explore-grid";

export const metadata: Metadata = {
  title: "Explore",
  description: "Four swarm models: bird flocking, an ant colony, slime mould, and particle life.",
};

export default function ExplorePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl space-y-4">
        <h1 className="font-heading text-[clamp(32px,5vw,56px)] leading-[1.05] font-normal tracking-[-0.05em]">
          Explore
        </h1>
        <p className="text-[18px] leading-[1.5] text-muted-foreground">
          Four educational models. Each still is drawn by the same engine you open in the studio.
        </p>
      </div>
      <ExploreGrid />
    </main>
  );
}
