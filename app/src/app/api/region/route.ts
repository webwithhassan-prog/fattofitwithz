/**
 * GET /api/region -> { "country": "PK", "source": "ip-lookup" }
 * The browser calls this once on a visitor's first visit, to show prices in her currency
 * (see components/pricing/RegionProvider.tsx). The answer is then saved in a cookie.
 * "source" says how the country was found (handy when debugging on the live site).
 */
import { countryFromRequest } from "@/lib/region.server";
import { ipFromHeaders, LIMITS, rateLimit } from "@/lib/rate-limit.server";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  // An outside IP lookup: limit how often one address can trigger it.
  // Over the limit -> "unknown" (the browser then guesses from the time zone).
  const limited = await rateLimit(LIMITS.regionLookup, ipFromHeaders(request.headers));
  if (!limited.ok) return Response.json({ country: null, source: "none" }, { headers: NO_STORE });
  return Response.json(await countryFromRequest(request.headers), { headers: NO_STORE });
}
