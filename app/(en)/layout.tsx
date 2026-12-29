import { Shell, siteMetadata, siteViewport } from "@/components/Shell";

export const metadata = siteMetadata;
export const viewport = siteViewport;

export default ({ children }: { children: React.ReactNode }) => <Shell lang="en">{children}</Shell>;
