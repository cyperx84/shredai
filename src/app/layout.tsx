import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShredAI — AI Snowboard Coaching",
  description: "Upload your snowboard footage. Get instant AI-powered coaching feedback on technique, form, and progression.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
