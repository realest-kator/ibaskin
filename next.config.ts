import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure Turbopack uses this project as the root (silences multi-lockfile warning)
  // @ts-ignore - `turbopack` may not be in the NextConfig type yet
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    // Security upgrade flag
    agentUpgrade: "security",
  },
  reactStrictMode: true,
  // Security: suppress server header leakage
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "res.cloudinary.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "*.cloudinary.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "*.supabase.co", port: "", pathname: "/**" },
      { protocol: "https", hostname: "framerusercontent.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "*.framerusercontent.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "heyzine.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "lh3.googleusercontent.com", port: "", pathname: "/**" },
    ],
  },
};

export default nextConfig;
