import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Poppins } from "next/font/google";
import "./globals.css";

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Diwine code — Make your business run technology-driven",
  description:
    "Diwine code is a software studio designing and engineering web, mobile, AI and real-time platforms.",
};

export const viewport: Viewport = {
  themeColor: "#030a1a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${mono.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
