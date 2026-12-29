import type { Metadata, Viewport } from "next";
import { fonts } from "@/lib/fonts";
import type { Lang } from "@/lib/format";
import { BackBar } from "./BackBar";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { LangProvider } from "./I18n";
import { TabBar } from "./TabBar";
import "@/app/globals.css";

export const siteMetadata: Metadata = {
  title: { default: "Imerbela UAE | Neem hair care and pain relief oils", template: "%s | Imerbela UAE" },
  description: "Neem seed kernel hair care, Red Heat pain relief oil and Nabuz. Available in the UAE on Amazon and Noon.",
};
export const siteViewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#12352a" };

/** The frame around every page. English and Arabic are separate documents, so each gets its own language and direction. */
export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={fonts}>
      <body>
        <LangProvider lang={lang}>
          <Header />
          <BackBar />
          <main>{children}</main>
          <Footer />
          <TabBar />
        </LangProvider>
      </body>
    </html>
  );
}
