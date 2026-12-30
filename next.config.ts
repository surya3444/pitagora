import type { NextConfig } from "next";

export default {
  poweredByHeader: false,
  experimental: { globalNotFound: true },
} satisfies NextConfig;
