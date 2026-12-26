import type { NextConfig } from "next";

export default {
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  // Italian is the default language and has no prefix.
  rewrites: async () => ({
    beforeFiles: ["", "/privacy", "/cookie"].map((p) => ({ source: p || "/", destination: `/it${p}` })),
    afterFiles: [],
    fallback: [],
  }),
  redirects: async () =>
    ["", "/privacy", "/cookie"].map((p) => ({ source: `/it${p}`, destination: p || "/", permanent: true })),
} satisfies NextConfig;
