import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@libsql/isomorphic-ws",
  ],

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "files.useyapi.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.useyapi.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "dzunuwrcimytbgvhqrot.supabase.co",
        pathname: "/**",
      }
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
