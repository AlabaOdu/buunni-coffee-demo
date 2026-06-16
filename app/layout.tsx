import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/lib/session";
import { StoreProvider } from "@/lib/store";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Buunni Wholesale — Account Portal",
  description:
    "Wholesale ordering portal for Buunni Coffee accounts. Negotiated pricing, two-click reorders, standing orders, and net-terms billing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${hanken.variable} ${jetbrains.variable} h-full`}
    >
      <head>
        {/* Adobe Fonts (Typekit) for Adobe Jenson Pro display face.
            Replace the kit id below with Buunni's, then uncomment:
            <link rel="stylesheet" href="https://use.typekit.net/XXXXXXX.css" />
            Until then headings fall back to Fraunces (see globals.css). */}
        <link rel="preconnect" href="https://use.typekit.net" />
      </head>
      <body className="min-h-full">
        <SessionProvider>
          <StoreProvider>{children}</StoreProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
