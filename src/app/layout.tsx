import type { Metadata } from "next";
import { Jost, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const cormorant = Cormorant_Garamond({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-heading" });

export const metadata: Metadata = {
  title: "WardrobeAi — Your AI-Powered Digital Closet",
  description: "Digitize your wardrobe, style outfits with AI, and discover what to wear — all in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jost.variable} ${cormorant.variable}`} style={{ fontFamily: "var(--font-jost)" }}>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
