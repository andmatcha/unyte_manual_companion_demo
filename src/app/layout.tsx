import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "社内マニュアル運用ワークスペース",
  description: "人事向けの社内マニュアル作成・更新・問い合わせ対応デモ"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
