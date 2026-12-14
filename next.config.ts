import type { NextConfig } from "next";
import { RENAMED_LESSONS } from "./src/lib/renamed-lessons";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Old lesson URLs may already be shared; send them to the renamed lessons.
  redirects() {
    return Object.entries(RENAMED_LESSONS).map(([from, to]) => ({
      source: `/lessons/${from}`,
      destination: `/lessons/${to}`,
      permanent: true,
    }));
  },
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
