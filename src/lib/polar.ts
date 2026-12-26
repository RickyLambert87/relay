import { Polar } from "@polar-sh/sdk";

export const isBillingEnabled = Boolean(
  process.env.ENABLE_BILLING === "true" &&
    process.env.POLAR_ACCESS_TOKEN &&
    process.env.POLAR_PRODUCT_ID,
);

let cachedClient: Polar | null = null;

export function getPolarClient(): Polar | null {
  if (!isBillingEnabled) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new Polar({
      accessToken: process.env.POLAR_ACCESS_TOKEN,
      server:
        process.env.POLAR_SERVER === "production" ? "production" : "sandbox",
    });
  }
  return cachedClient;
}
