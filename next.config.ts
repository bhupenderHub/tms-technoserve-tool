import type { NextConfig } from "next";
import { getSearchSettings, isPreviewRuntime } from "./src/lib/search-settings";

const browserHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

const policy = [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  // Static App Router output needs inline bootstrapping. Meshopt needs permission to compile WebAssembly.
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  async headers() {
    const { origin, indexable } = getSearchSettings();
    const headers = [...browserHeaders];
    if (process.env.NODE_ENV === "production") headers.push({ key: "Content-Security-Policy", value: policy });
    if (origin && !isPreviewRuntime()) headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
    const noindex = { key: "X-Robots-Tag", value: "noindex, nofollow" };
    const paths = indexable ? ["/preview/:path*", "/api/:path*", "/admin/:path*", "/login", "/request-quote"] : ["/:path*"];
    return [
      { source: "/:path*", headers },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      ...paths.map(source => ({ source, headers: [noindex] })),
    ];
  },
  experimental: { agentUpgrade: false },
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
