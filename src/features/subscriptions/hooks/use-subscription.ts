import { useQuery } from "@tanstack/react-query";
import { authClient, isClientBillingEnabled } from "@/lib/auth-client";

export const useSubscription = () => {
  return useQuery({
    queryKey: ["subscription"],
    enabled: isClientBillingEnabled,
    queryFn: async () => {
      if (!isClientBillingEnabled) {
        return null;
      }
      const client = authClient as unknown as {
        customer?: {
          state: () => Promise<{
            data: { activeSubscriptions?: unknown[] } | null;
          }>;
        };
      };
      if (!client.customer) {
        return null;
      }
      const { data } = await client.customer.state();
      return data;
    },
  });
};

export const useHasActiveSubscription = () => {
  const { data: customerState, isLoading, ...rest } = useSubscription();

  if (!isClientBillingEnabled) {
    return {
      billingEnabled: false,
      hasActiveSubscription: true,
      subscription: undefined,
      isLoading: false,
      ...rest,
    };
  }

  const hasActiveSubscription = Boolean(
    customerState?.activeSubscriptions &&
      customerState.activeSubscriptions.length > 0,
  );

  return {
    billingEnabled: true,
    hasActiveSubscription,
    subscription: customerState?.activeSubscriptions?.[0],
    isLoading,
    ...rest,
  };
};
