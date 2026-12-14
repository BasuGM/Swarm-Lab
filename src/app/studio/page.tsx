import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioApp } from "@/components/studio/studio-app";

export const metadata: Metadata = {
  title: "Studio",
  description: "Run and adjust flocking, ant, slime mould, and particle-life models.",
};

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="h-[calc(100dvh-3.5rem)] bg-black" />}>
      <StudioApp />
    </Suspense>
  );
}
