import type { NextConfig } from "next";
import { isHiddenLesson } from "./src/lessons/hidden";
import { RENAMED_LESSONS } from "./src/lib/renamed-lessons";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Old lesson URLs may already be shared; send them to the renamed lessons
  // (except lessons hidden in production, whose old URLs should 404 too).
  redirects() {
    const lessons = Object.entries(RENAMED_LESSONS)
      .filter(([, to]) => !isHiddenLesson(to))
      .map(([from, to]) => ({
        source: `/lessons/${from}`,
        destination: `/lessons/${to}`,
        permanent: true,
      }));
    return [...lessons, { source: "/readiness", destination: "/learn#intermediate", permanent: false }];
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
