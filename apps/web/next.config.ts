import type { NextConfig } from "next";
import path from "node:path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(path.resolve(process.cwd(), "../.."));
loadEnvConfig(process.cwd());

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  transpilePackages: ["@gbam/core", "@gbam/client", "@gbam/theme"],
  allowedDevOrigins: [
    "**.run.app",
    "*.run.app",
    "**.localhost",
    "localhost",
    "127.0.0.1",
  ],
};

export default nextConfig;
