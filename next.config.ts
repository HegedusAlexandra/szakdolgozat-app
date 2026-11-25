import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A dev szerver csak localhostról enged JS/HMR kérést; a hálózati IP-ről
  // megnyitva különben a gombok és a gépelés nem működnek.
  // Ha a gép új IP-t kap (más wifi), azt is fel kell venni ide.
  allowedDevOrigins: ["172.30.202.6", "10.48.41.137"],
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
