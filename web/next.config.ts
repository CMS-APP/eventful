import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/about/privacy", destination: "/privacy", permanent: true },
      {
        source: "/about/privacy-headerless",
        destination: "/privacy-headerless",
        permanent: true
      }
    ];
  },
  async headers() {
    return [
      {
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }]
      }
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: "/v0/b/eventful-23690.firebasestorage.app/**"
      }
    ]
  }
};

export default nextConfig;
