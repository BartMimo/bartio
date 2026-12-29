import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
  },
  // De boekhouding is een eigen Vercel-project (Apps/boekhouding) en staat hier onder /administratie.
  async rewrites() {
    const doel = "https://bartio-boekhouding.vercel.app/administratie";
    return [
      { source: "/administratie", destination: doel },
      { source: "/administratie/:pad*", destination: `${doel}/:pad*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
