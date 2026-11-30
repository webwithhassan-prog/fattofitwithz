import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

/**
 * Old Shopify URLs -> new URLs (permanent 301 redirects).
 * Keeps links shared on Instagram/WhatsApp working and passes search ranking to the new pages.
 * Full list and reasoning: docs/08-seo-a11y-performance.md section 2.
 */
const SHOPIFY_REDIRECTS: [string, string][] = [
  ["/pages/about-us", "/about"],
  ["/pages/programs", "/programs"],
  ["/pages/how-it-works", "/how-it-works"],
  ["/pages/transformations", "/testimonials"],
  ["/pages/faq", "/faq"],
  ["/pages/contact", "/contact"],
  ["/pages/privacy-policy", "/privacy-policy"],
  ["/policies/privacy-policy", "/privacy-policy"],
  ["/pages/refund-cancellation-freeze-policy", "/refund-policy"],
  ["/pages/terms-services", "/terms"],
  ["/pages/member-dashboard", "/dashboard"],
  ["/pages/desi-weight-loss-recipes", "/programs/total-transformation"],
  ["/pages/data-sharing-opt-out", "/privacy-policy"],
  ["/products/fat-to-fit-basic-plan", "/programs/kickstart"],
  ["/products/fat-to-fit-standard-plan", "/programs/fat-loss"],
  ["/products/fat-to-fit-premium-plan", "/programs/diabetes-control"],
  ["/products/health-concerns-programs", "/programs/health-concerns"],
  ["/products/total-transformation-program", "/programs/total-transformation"],
  ["/products/premium-signature-transformation", "/programs/premium-signature"],
  ["/collections/:path*", "/programs"],
  ["/cart", "/programs"],
  ["/blogs/:path*", "/"],
  ["/account/:path*", "/dashboard"],
  ["/account", "/dashboard"],
];

const nextConfig: NextConfig = {
  poweredByHeader: false, // don't tell visitors (or attackers) which software runs the site

  async redirects() {
    return [
      // www.fattofitwithz.com -> fattofitwithz.com (one address for visitors and Google)
      { source: "/:path*", has: [{ type: "host" as const, value: "www.fattofitwithz.com" }], destination: "https://fattofitwithz.com/:path*", permanent: true },
      ...SHOPIFY_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },

  // Security headers for every response.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Browsers always use https for this site (Netlify used to add this; Hostinger doesn't).
          // No includeSubDomains: the email subdomains are not ours to force onto https.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          // Only the parts of a content policy that can't break the site: no embedding in other sites,
          // no plugins, no <base> tricks. (HTTPS itself is enforced by the Strict-Transport-Security header above.)
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
        ],
      },
    ];
  },

  images: {
    // Thumbnails of the recorded workout videos come from YouTube.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
    // Local images: our own files in public/images and photos uploaded in the admin panel.
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/api/media/file/**" }],
  },

  // Build settings for small servers (Hostinger shared hosting stopped a normal build after 16 min for lack of
  // memory): types are already checked on the developer PC before every push (npx tsc), so the server skips it.
  typescript: { ignoreBuildErrors: true },

  experimental: {
    // Lower memory use during the build (package.json builds with webpack: "next build --webpack").
    webpackMemoryOptimizations: true,
    cpus: 1, // prepare pages one at a time instead of many in parallel
    // "Replace photo" in admin > Site photos sends the picture through a server action (default limit 1 MB).
    // Photos are shrunk in the browser first.
    serverActions: { bodySizeLimit: "5mb" },
    // The site has two root layouts (website + admin panel), so unknown URLs use
    // src/app/global-not-found.tsx instead of a layout-based 404.
    globalNotFound: true,
  },
};

// withPayload adds what the admin panel needs to build inside this Next.js app.
export default withPayload(nextConfig);
