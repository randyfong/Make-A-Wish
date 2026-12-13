import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Make a Wish — Wish Copilot for Little Stars",
  description: "Wish copilot for little stars — grown-ups still hold the keys.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
