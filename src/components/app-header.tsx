"use client";

import { usePathname } from "next/navigation";

const ROUTE_TITLES: Array<{ prefix: string; label: string }> = [
  { prefix: "/workflows", label: "SIGNAL CHANNELS" },
  { prefix: "/credentials", label: "ENCRYPTED VAULT" },
  { prefix: "/executions", label: "VU EXECUTION LOG" },
];

export const AppHeader = () => {
  const pathname = usePathname();
  const activeSection =
    ROUTE_TITLES.find((item) => pathname.startsWith(item.prefix))?.label ||
    "CONSOLE DECK";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-[var(--console-walnut)] px-5">
      <div className="flex items-center gap-3">
        <span className="font-display text-sm font-extrabold tracking-[0.14em] text-primary uppercase">
          RELAY
        </span>
        <span className="text-[var(--console-umber)]" aria-hidden="true">
          /
        </span>
        <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
          {activeSection}
        </span>
      </div>
      <span className="hidden rounded-full border border-[var(--cat-local-ai)]/35 bg-[var(--cat-local-ai)]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--cat-local-ai)] sm:inline-flex">
        NOCTURNE CONSOLE
      </span>
    </header>
  );
};
