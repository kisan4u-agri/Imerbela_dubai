import type { Metadata, Viewport } from "next";
import { BackBar } from "@/components/BackBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LangProvider } from "@/components/I18n";
import { TabBar } from "@/components/TabBar";
import { getCartSummary } from "@/lib/cart";
import { getLang } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Imerbela UAE | Neem hair care and pain relief oils", template: "%s | Imerbela UAE" },
  description: "Neem seed kernel hair care, Red Heat pain relief oil and Nabuz. Cash on delivery across the UAE.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#12352a" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, { summary, buyer }] = await Promise.all([getLang(), getCartSummary()]);
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=El+Messiri:wght@500;600&family=Figtree:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <LangProvider lang={lang}>
          <Header />
          <BackBar />
          <main>{children}</main>
          <Footer />
          <TabBar count={summary.itemCount} dealer={buyer === "DEALER"} />
        </LangProvider>
      </body>
    </html>
  );
}
