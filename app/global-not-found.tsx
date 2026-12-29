import { Missing } from "@/components/pages";
import { Shell, siteMetadata } from "@/components/Shell";

export const metadata = { ...siteMetadata, title: "Page not found | Imerbela UAE" };

export default () => <Shell lang="en"><Missing /></Shell>;
