import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoPost AI — Автоматизация контента",
  description: "SaaS-платформа для автоматической генерации и публикации контента через AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark scroll-smooth">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
