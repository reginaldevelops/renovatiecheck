import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { Header } from "@/components/layout/Header";
import "./globals.css";

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const display = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "RenovatieCheck — Badkamer ontwerper | Rotterdam",
  description:
    "Stel visueel je badkamer samen en krijg direct een realistische prijsindicatie op basis van lokale Rotterdamse marktdata.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="nl"
      className={`${body.variable} ${display.variable} h-full antialiased`}
    >
      <body className="flex h-full min-h-dvh flex-col overflow-hidden font-[family-name:var(--font-body)]">
        <Header />
        <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
      </body>
    </html>
  );
}
