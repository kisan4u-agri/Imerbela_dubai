import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The floating dev button would cover the phone tab bar
  devIndicators: false,
  transpilePackages: ["@imerbela/db", "@imerbela/orders", "@imerbela/auth"],
  serverExternalPackages: ["@prisma/client", "nodemailer"],
  // Dealer applications carry two documents of up to 5 MB each
  experimental: { serverActions: { bodySizeLimit: "12mb" } },
};

export default nextConfig;
