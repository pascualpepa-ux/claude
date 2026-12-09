import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Las fotos de los ejercicios pasan por un Server Action: permitimos hasta 6 MB.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
