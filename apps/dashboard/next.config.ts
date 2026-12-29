import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The floating dev button would cover the phone tab bar
  devIndicators: false,
  transpilePackages: ["@imerbela/db", "@imerbela/orders", "@imerbela/auth"],
  serverExternalPackages: ["@prisma/client", "nodemailer"],
  // Product photos: up to 8 MB each, a few at a time
  experimental: { serverActions: { bodySizeLimit: "40mb" } },
};

export default nextConfig;
