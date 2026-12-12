import type { Metadata, Viewport } from "next";
import { DemoViewportShell } from "@/components/DemoViewportShell";
import { LiquidBackdrop } from "@/components/ui/LiquidPrimitives";
import "./globals.css";

export const metadata: Metadata = {
  title: "SANGGIT — Baju 3D dan Cek Kain Batik Tulis Wukirsari",
  description:
    "SANGGIT membantu penjual dan pembeli batik tulis Giriloyo melihat kain sebagai baju 3D, mencoba try-on, membuat kit jualan, dan menghitung kebutuhan kain untuk penjahit desa.",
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
