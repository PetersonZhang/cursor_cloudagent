import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "DayPilot - 你的日常执行 AI Agent",
  description: "帮你把今天最重要的事做完",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased min-h-screen">
        <nav className="border-b border-[var(--border)] px-4 py-3">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-[var(--primary)]">
              🧭 DayPilot
            </Link>
            <div className="flex gap-4 text-sm">
              <Link href="/" className="hover:text-[var(--primary)]">首页</Link>
              <Link href="/review" className="hover:text-[var(--primary)]">复盘</Link>
              <Link href="/admin" className="hover:text-[var(--primary)]">后台</Link>
            </div>
          </div>
        </nav>
        <main className="max-w-2xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
