import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: [
    "@aws-sdk/client-dynamodb",
    "@aws-sdk/lib-dynamodb",
    "@aws-sdk/client-sesv2",
  ],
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
  async headers() {
    const fresh = { key: "Cache-Control", value: "public, max-age=0, must-revalidate" };
    const reviewable = ["/privacy", "/terms", "/sms-consent", "/contact", "/sms-evidence"];
    return [
      { source: "/:path*", headers: securityHeaders },
      ...reviewable.map((source) => ({
        source,
        headers: [...securityHeaders, fresh],
      })),
    ];
  },
};

export default nextConfig;
