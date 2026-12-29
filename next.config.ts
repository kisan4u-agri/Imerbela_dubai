import type { NextConfig } from "next";

/** `pnpm build` writes plain HTML, CSS and pictures to out/. Any web host can serve that folder: no server, no database. */
const nextConfig: NextConfig = { output: "export", trailingSlash: true, devIndicators: false, experimental: { globalNotFound: true } };

export default nextConfig;
