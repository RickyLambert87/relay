"use client";

import { useQueryClient } from "@tanstack/react-query";
import { CreditCardIcon, LogOutIcon, StarIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useHasActiveSubscription } from "@/features/subscriptions/hooks/use-subscription";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const dockChannels = [
  {
    title: "Flows",
    url: "/workflows",
  },
  {
    title: "Vault",
    url: "/credentials",
  },
  {
    title: "VU Log",
    url: "/executions",
  },
];

export const AppSidebar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { billingEnabled, hasActiveSubscription, isLoading } =
    useHasActiveSubscription();

  const handleCheckout = () => {
    const client = authClient as unknown as {
      checkout?: (opts: { slug: string }) => void;
    };
    client.checkout?.({ slug: "pro" });
  };

  const handlePortal = () => {
    const client = authClient as unknown as {
      customer?: { portal: () => void };
    };
    client.customer?.portal();
  };

  const handleSignOut = () => {
    authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          queryClient.clear();
          router.push("/login");
        },
      },
    });
  };

  return (
    <aside
      aria-label="Broadcast channel dock"
      className="sticky top-0 z-40 flex flex-row items-center justify-between gap-2 border-b border-border bg-[var(--console-walnut)] px-3 py-2 md:h-svh md:flex-col md:justify-start md:border-r md:border-b-0 md:px-2 md:py-3.5"
    >
      <Link
        href="/workflows"
        prefetch
        aria-label="Relay Nocturne Console home"
        className="flex shrink-0 items-center justify-center rounded-full p-1 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-primary md:mb-2"
      >
        <Image src="/logos/logo.svg" alt="Relay" width={36} height={36} />
      </Link>

      <nav
        aria-label="Console channels"
        className="flex flex-1 items-center justify-center gap-1.5 md:w-full md:flex-initial md:flex-col md:gap-2"
      >
        {dockChannels.map((item) => {
          const isActive = pathname.startsWith(item.url);
          return (
            <Link
              key={item.url}
              href={item.url}
              prefetch
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-[44px] min-w-[58px] flex-col items-center justify-center gap-1 rounded-md border px-2 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider transition-colors md:min-h-[54px] md:w-[62px]",
                isActive
                  ? "border-primary bg-card text-primary"
                  : "border-transparent text-muted-foreground hover:bg-card hover:text-foreground",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full transition-shadow",
                  isActive
                    ? "bg-primary shadow-[0_0_8px_#e09132]"
                    : "bg-[var(--console-umber)]",
                )}
              />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-1.5 md:mt-auto md:flex-col md:gap-2.5">
        {!billingEnabled && (
          <span
            title="Self-hosted local loopback mode"
            className="hidden rounded border border-[var(--cat-local-ai)]/35 bg-[var(--cat-local-ai)]/15 px-1.5 py-2 font-mono text-[9px] font-semibold tracking-widest text-[var(--cat-local-ai)] md:inline-block md:[writing-mode:vertical-rl] md:rotate-180"
          >
            127.0.0.1 LOCAL
          </span>
        )}

        {billingEnabled && !hasActiveSubscription && !isLoading && (
          <button
            type="button"
            onClick={handleCheckout}
            title="Upgrade to Pro"
            className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-md border border-transparent px-2 text-primary transition-colors hover:bg-card md:w-[62px]"
          >
            <StarIcon className="size-4" />
            <span className="font-mono text-[9px] uppercase">Pro</span>
          </button>
        )}

        {billingEnabled && (
          <button
            type="button"
            onClick={handlePortal}
            title="Billing Portal"
            className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-md border border-transparent px-2 text-muted-foreground transition-colors hover:bg-card hover:text-foreground md:w-[62px]"
          >
            <CreditCardIcon className="size-4" />
            <span className="font-mono text-[9px] uppercase">Bill</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          title="Sign out"
          aria-label="Sign out"
          className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-md border border-transparent px-2 text-muted-foreground transition-colors hover:border-[var(--console-umber)] hover:bg-card hover:text-foreground md:min-h-[50px] md:w-[62px]"
        >
          <LogOutIcon className="size-3.5" />
          <span className="font-mono text-[9px] uppercase">Exit</span>
        </button>
      </div>
    </aside>
  );
};
