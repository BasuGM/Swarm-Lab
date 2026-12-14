import Link from "next/link";
import { BoidsHero } from "@/components/simulations/boids-hero";
import { ExploreGrid } from "@/components/simulations/explore-grid";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16 lg:gap-24">
      <section className="grid items-end gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        <div className="max-w-xl space-y-6">
          <p className="text-sm font-medium text-muted-foreground">Simple rules. Infinite complexity.</p>
          <h1 className="font-display text-[clamp(48px,8vw,96px)] leading-none font-normal tracking-[-0.02em] text-balance">
            Intelligence without a leader.
          </h1>
          <p className="max-w-md text-[18px] leading-[1.5] text-muted-foreground">
            SwarmLab is a small laboratory for emergence. Change a rule, watch the group, and see behaviour that none of the agents was given.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/studio" className={buttonVariants()}>
              Enter the studio
            </Link>
            <Link href="/explore" className={buttonVariants({ variant: "outline" })}>
              Explore simulations
            </Link>
          </div>
        </div>
        <BoidsHero />
      </section>

      <section className="space-y-8">
        <div className="max-w-2xl space-y-4">
          <h2 className="font-heading text-[clamp(32px,5vw,56px)] leading-[1.05] font-normal tracking-[-0.05em]">
            Emergence
          </h2>
          <p className="text-[18px] leading-[1.5] text-muted-foreground">
            Each agent follows a local rule: avoid crowding, match a neighbour, or walk up a fading trail. No agent sees the flock, the path, or the network. Those shapes appear because many local choices overlap.
          </p>
        </div>
        <ExploreGrid compact />
      </section>
    </main>
  );
}
