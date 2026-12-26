"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  CreditCardIcon,
  FolderOpenIcon,
  HistoryIcon,
  KeyIcon,
  LogOutIcon,
  StarIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useHasActiveSubscription } from "@/features/subscriptions/hooks/use-subscription";
import { authClient } from "@/lib/auth-client";

const menuItems = [
  {
    title: "Workspace",
    items: [
      {
        title: "Workflows",
        icon: FolderOpenIcon,
        url: "/workflows",
      },
      {
        title: "Credentials",
        icon: KeyIcon,
        url: "/credentials",
      },
      {
        title: "Executions",
        icon: HistoryIcon,
        url: "/executions",
      },
    ],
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

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="h-11 gap-x-3 px-3">
              <Link href="/workflows" prefetch>
                <Image
                  src="/logos/logo.svg"
                  alt="Relay"
                  width={28}
                  height={28}
                  className="shrink-0"
                />
                <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                  <div className="flex flex-col leading-tight">
                    <span className="text-sm font-bold tracking-tight">
                      Relay
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Signal Studio
                    </span>
                  </div>
                  {!billingEnabled && (
                    <span className="rounded-full border border-[var(--cat-local-ai)]/30 bg-[var(--cat-local-ai)]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--cat-local-ai)]">
                      LOCAL
                    </span>
                  )}
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {menuItems.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={pathname.startsWith(item.url)}
                      asChild
                      className="h-10 gap-x-3 px-3"
                    >
                      <Link href={item.url} prefetch>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          {billingEnabled && !hasActiveSubscription && !isLoading && (
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Upgrade to Pro"
                className="h-10 gap-x-3 px-3"
                onClick={handleCheckout}
              >
                <StarIcon className="size-4 text-primary" />
                <span>Upgrade to Pro</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          {billingEnabled && (
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Billing Portal"
                className="h-10 gap-x-3 px-3"
                onClick={handlePortal}
              >
                <CreditCardIcon className="size-4" />
                <span>Billing Portal</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sign out"
              className="h-10 gap-x-3 px-3"
              onClick={() =>
                authClient.signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      queryClient.clear();
                      router.push("/login");
                    },
                  },
                })
              }
            >
              <LogOutIcon className="size-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};
