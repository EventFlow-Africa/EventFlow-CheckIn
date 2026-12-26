import type { NextConfig } from "next";

/** Sent with every page and API response. */
const securityHeaders = [
  // Stops other sites from showing our pages inside a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Stops browsers guessing file types, which blocks a class of upload tricks.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Do not leak full page addresses (ticket and scan links carry secrets) to other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Always use HTTPS once a browser has visited.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Only our own pages may use the camera (QR scanning). Everything else sensitive is off.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false, // do not announce that this is a Next.js site
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;