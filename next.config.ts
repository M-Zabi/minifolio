import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

/** The films' own address, once they move out of /public (see lib/reels.ts). */
const films = process.env.NEXT_PUBLIC_REELS_URL?.startsWith("https://") ? ` ${new URL(process.env.NEXT_PUBLIC_REELS_URL).origin}` : "";

/**
 * Where the page may load things from. Everything is first-party except three services: TinyAnalytics,
 * which counts visits (lib/consent.ts says what else it may do, and when); Cloudflare's Web Analytics,
 * which Cloudflare adds to pages by itself while it's on in the dashboard, and which keeps nothing in
 * the browser; and Spotify's player, loaded only when asked for, whose loader on open.spotify.com
 * fetches the player script from embed-cdn.spotifycdn.com.
 * Scripts keep 'unsafe-inline' because Next.js streams its page data in inline scripts, and nonces
 * would force every page to render per request instead of from the static cache.
 *
 * Spotify's player script evaluates strings, so the home page, the only page with the player,
 * allows eval; every other page doesn't. The two policies never overlap: browsers enforce every
 * CSP header they get, so a second, looser one could only ever make things stricter.
 */
const csp = ({ evalAllowed }: { evalAllowed: boolean }) =>
  [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev || evalAllowed ? " 'unsafe-eval'" : ""} https://dash.tinyanalytics.io https://static.cloudflareinsights.com https://open.spotify.com https://embed-cdn.spotifycdn.com`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${films}`,
    "font-src 'self' data:",
    `connect-src 'self' https://dash.tinyanalytics.io wss://dash.tinyanalytics.io https://cloudflareinsights.com${films}${dev ? " ws: http://localhost:*" : ""}`,
    "frame-src https://open.spotify.com",
    // blob: is how the player feeds a film to the browser piece by piece.
    `media-src 'self' blob:${films}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
];

const imageCacheHeader = [
  { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    minimumCacheTTL: 2678400,
  },
  // Case studies became the project pages under /works, and a few projects have left it.
  async redirects() {
    return [
      { source: "/case-studies", destination: "/works", permanent: true },
      { source: "/case-studies/:slug", destination: "/works", permanent: true },
      { source: "/works/minutecrm", destination: "/works/nandeska", permanent: true },
      { source: "/works/:slug(progzon|raya|naaksh)", destination: "/works", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/", headers: [{ key: "Content-Security-Policy", value: csp({ evalAllowed: true }) }] },
      { source: "/:path+", headers: [{ key: "Content-Security-Policy", value: csp({ evalAllowed: false }) }] },
      { source: "/films/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/artifacts/:path*", headers: imageCacheHeader },
      { source: "/designer/:path*", headers: imageCacheHeader },
      { source: "/images/:path*", headers: imageCacheHeader },
      { source: "/memes/:path*", headers: imageCacheHeader },
    ];
  },
};

export default nextConfig;
