import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Blog image uploads go through a Server Action and allow up to 5MB
      // (lib/storage/limits.ts); the extra 1MB covers multipart overhead.
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
