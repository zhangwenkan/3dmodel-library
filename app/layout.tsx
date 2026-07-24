import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "3D 资源库 · Cozy Island Packs",
  description:
    "可复用的 Three.js / R3F 3D 资源包：地形、天空、海洋、草地、树木与场景预设",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
