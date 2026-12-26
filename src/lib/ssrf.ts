import "server-only";
import dns from "node:dns/promises";
import net from "node:net";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata.goog",
]);

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map((segment) => Number.parseInt(segment, 10));
  if (
    parts.length !== 4 ||
    parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)
  ) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmark range
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isPrivateIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized === "::") return true;
  // IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (normalized.startsWith("::ffff:")) {
    const mapped = normalized.slice(7);
    if (net.isIP(mapped) === 4) {
      return isPrivateIPv4(mapped);
    }
    return true;
  }
  // Unique local fc00::/7 (fc.. or fd..) and link-local fe80::/10 (fe8..feb..)
  if (/^(fc|fd|fe[89ab])/.test(normalized)) return true;
  if (normalized.startsWith("ff")) return true; // multicast
  return false;
}

function isPrivateIp(address: string): boolean {
  const version = net.isIP(address);
  if (version === 4) return isPrivateIPv4(address);
  if (version === 6) return isPrivateIPv6(address);
  return true;
}

export interface SafeUrlOptions {
  allowedHostnames?: string[];
  requiredPathPrefix?: string;
}

/**
 * Validates that a URL points strictly to a public external HTTP(S) host,
 * blocking loopback, private LAN ranges, link-local cloud metadata, and DNS rebinding.
 */
export async function assertSafeExternalUrl(
  rawUrl: string,
  options: SafeUrlOptions = {},
): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("Invalid URL format");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Unsupported URL protocol: ${parsed.protocol}`);
  }

  if (parsed.username || parsed.password) {
    throw new Error("URLs with embedded credentials are not allowed");
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".localhost")
  ) {
    throw new Error(`Blocked internal hostname: ${hostname}`);
  }

  if (options.allowedHostnames && options.allowedHostnames.length > 0) {
    const allowed = options.allowedHostnames.some(
      (h) => hostname === h || hostname.endsWith(`.${h}`),
    );
    if (!allowed) {
      throw new Error(
        `Host "${hostname}" is not in the allowed list for this node`,
      );
    }
  }

  if (
    options.requiredPathPrefix &&
    !parsed.pathname.startsWith(options.requiredPathPrefix)
  ) {
    throw new Error(`URL path must start with ${options.requiredPathPrefix}`);
  }

  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error(`Blocked private or loopback IP address: ${hostname}`);
    }
    return parsed;
  }

  let addresses: Array<{ address: string }>;
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error(`Could not resolve hostname: ${hostname}`);
  }

  if (!addresses.length) {
    throw new Error(`Hostname resolved to no IP addresses: ${hostname}`);
  }

  for (const record of addresses) {
    if (isPrivateIp(record.address)) {
      throw new Error(
        `Blocked target: "${hostname}" resolved to private IP ${record.address}`,
      );
    }
  }

  return parsed;
}

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);

/**
 * Validates that a Local Mac AI base URL (Ollama / LM Studio / MLX) is strictly
 * bound to local loopback so workflow nodes cannot probe arbitrary LAN hosts.
 */
export function assertLoopbackUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("Invalid local AI endpoint URL");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Unsupported protocol for Local AI: ${parsed.protocol}`);
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!LOOPBACK_HOSTS.has(hostname)) {
    throw new Error(
      `Local AI endpoints must use loopback (127.0.0.1 or localhost); received "${hostname}"`,
    );
  }

  return parsed;
}
