"use client";

import { usePathname } from "next/navigation";

export function SiteFooter() {
  const path = usePathname();
  if (path.startsWith("/studio")) return null;
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-1 px-4 py-8 text-sm text-muted-foreground sm:px-6">
        <p>Local rules, shared space, no leader.</p>
        <p>Everything runs in the browser.</p>
      </div>
    </footer>
  );
}
