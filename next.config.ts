import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  experimental: {
    turbo: {
      enabled: false, // Stays off
    },
  },

  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        browser: false,
        stream: false,
        util: false,
      };

      // Alias for the failing lib (replace 'problematic-lib' with actual name from stack trace)
      config.resolve.alias = {
        ...config.resolve.alias,
        "problematic-lib": false, // Or path to browser build
      };
    }
    return config;
  },
};

export default nextConfig;
