import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // optional: when node_modules is a link to a folder outside the project (TURBOPACK_ROOT = a common parent folder)
  ...(process.env.TURBOPACK_ROOT ? { turbopack: { root: process.env.TURBOPACK_ROOT } } : {}),
};

export default nextConfig;
