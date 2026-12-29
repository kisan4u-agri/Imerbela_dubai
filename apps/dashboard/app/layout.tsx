import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: { default: "Imerbela Admin", template: "%s · Imerbela Admin" }, robots: { index: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
