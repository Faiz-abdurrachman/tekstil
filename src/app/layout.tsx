import type { Metadata, Viewport } from "next";
import { DemoViewportShell } from "@/components/DemoViewportShell";
import { LiquidBackdrop } from "@/components/ui/LiquidPrimitives";
import "./globals.css";

export const metadata: Metadata = {
  title: "SANGGIT — Atelier 3D & Ukur Potong Batik Tulis Wukirsari",
  description:
    "SANGGIT mengubah 1 foto kain batik tulis lembaran menjadi pratinjau baju 3D 360° akurat motif, Try-On badan, Kit Jualan, dan kalkulator kecukupan kain untuk penjahit lokal Desa Wukirsari.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF6F0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="relative min-h-screen text-[#1D1612] antialiased">
        <LiquidBackdrop />
        <DemoViewportShell>{children}</DemoViewportShell>
      </body>
    </html>
  );
}
