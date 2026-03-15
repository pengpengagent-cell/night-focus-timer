import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Night Focus Timer — 深夜集中ポモドーロ",
  description: "夜22:00-02:00のAI開発者向け集中タイマー。ポモドーロ法でセッション管理、AIによる集中パターン分析。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
