import type React from "react";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ALSA LC UNSRAT - Asian Law Students Association",
  description:
    "ALSA LC UNSRAT official website. Connect and develop as future leaders in law.",
  icons: {
    icon: [
      {
        url: "/alsa-logo-merah.png",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/ALSA-logo-putih.png",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: [
      {
        url: "/alsa-logo-merah.png",
        type: "image/png",
      },
    ],
  },
};

export const viewport = {
  themeColor: "#1e3a5f",
  width: "device-width",
  initialScale: 1,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
