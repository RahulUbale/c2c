import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PrototypeBadge } from "@/components/ui/PrototypeBadge";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Connect2Care Prevent",
  description:
    "Prototype: closing the gap between an elevated A1C screening result and diabetes-prevention support. Synthetic data only.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#142740",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <PrototypeBadge />
      </body>
    </html>
  );
}
