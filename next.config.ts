import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A stray parent lockfile (outside this project) makes Next infer the wrong
  // workspace root. Pin it to this project directory.
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
