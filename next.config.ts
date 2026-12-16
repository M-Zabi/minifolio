import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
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
  // Case studies became the project pages under /works.
  async redirects() {
    return [
      { source: "/case-studies", destination: "/works", permanent: true },
      { source: "/case-studies/:slug", destination: "/works", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/artifacts/:path*", headers: imageCacheHeader },
      { source: "/designer/:path*", headers: imageCacheHeader },
      { source: "/memes/:path*", headers: imageCacheHeader },
    ];
  },
};

export default nextConfig;
