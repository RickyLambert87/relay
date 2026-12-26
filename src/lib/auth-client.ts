import { polarClient } from "@polar-sh/better-auth";
import { createAuthClient } from "better-auth/react";

export const isClientBillingEnabled =
  process.env.NEXT_PUBLIC_ENABLE_BILLING === "true";

export const authClient = createAuthClient({
  plugins: isClientBillingEnabled ? [polarClient()] : [],
});
