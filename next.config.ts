import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The homepage is the single-file "laptop dive" hero in public/home.html.
  // The previous React portfolio lives at /classic.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/home.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
