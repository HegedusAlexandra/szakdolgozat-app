import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A dev szerver csak localhostról enged JS/HMR kérést; a hálózati IP-ről
  // megnyitva különben a gombok és a gépelés nem működnek.
  allowedDevOrigins: ["172.30.202.6"],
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
