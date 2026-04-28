import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mapbox-gl uses browser-only APIs — transpile to avoid SSR errors
  transpilePackages: ['mapbox-gl'],
  // Empty turbopack config silences the webpack/turbopack conflict warning
  turbopack: {},
};

export default nextConfig;
