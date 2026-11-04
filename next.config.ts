import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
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
  async rewrites() {
    return [
      {
        source: "/voorbeeldkamphorst",
        destination: "https://kamphorst-hovenier.vercel.app/voorbeeldkamphorst",
      },
      {
        source: "/voorbeeldkamphorst/:path*",
        destination: "https://kamphorst-hovenier.vercel.app/voorbeeldkamphorst/:path*",
      },
      {
        source: "/voorbeeldtomshoveniersprojecten",
        destination:
          "https://toms-hoveniersprojecten.vercel.app/voorbeeldtomshoveniersprojecten",
      },
      {
        source: "/voorbeeldtomshoveniersprojecten/:path*",
        destination:
          "https://toms-hoveniersprojecten.vercel.app/voorbeeldtomshoveniersprojecten/:path*",
      },
    ];
  },
};

export default nextConfig;
