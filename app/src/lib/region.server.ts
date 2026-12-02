/**
 * Works out the visitor's COUNTRY from her internet address (server only). Used by GET /api/region.
 * No permission popup: this is the same location the hosting company already knows.
 *
 *   1. look up her IP address at country.is (free, no key). The address comes from ipFromHeaders,
 *      which only trusts what Hostinger's server adds, so it can't be faked.
 *   2. otherwise null -> the browser guesses from the device's time zone (src/lib/countries.ts)
 * (Hosting-provider country headers such as Netlify's x-nf-geo or Cloudflare's cf-ipcountry are not used:
 *  on Hostinger a visitor could send them herself.)
 */
import "server-only";
import { isCountryCode } from "./countries";
import { ipFromHeaders } from "./rate-limit.server";

export type CountryResult = { country: string | null; source: "ip-lookup" | "none" };

/** The visitor's IP address, the same un-fakeable way as the rate limits (ipFromHeaders). */
function clientIp(headers: Headers): string | null {
  const clean = ipFromHeaders(headers) === "unknown" ? "" : ipFromHeaders(headers);
  // Local addresses (localhost, home networks) can't be located
  if (!clean || clean === "::1" || clean.startsWith("127.") || clean.startsWith("10.") || clean.startsWith("192.168.")) return null;
  return clean;
}

async function countryFromIp(ip: string): Promise<string | null> {
  try {
    const res = await fetch(`https://api.country.is/${encodeURIComponent(ip)}`, { signal: AbortSignal.timeout(2500), cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { country?: string };
    return isCountryCode(data.country) ? data.country.toUpperCase() : null;
  } catch (error) {
    console.warn("[region] IP lookup failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function countryFromRequest(headers: Headers): Promise<CountryResult> {
  const ip = clientIp(headers);
  const fromIp = ip ? await countryFromIp(ip) : null;
  if (fromIp) return { country: fromIp, source: "ip-lookup" };
  return { country: null, source: "none" };
}
