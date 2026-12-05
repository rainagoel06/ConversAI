import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ConversAI — Conversational AI, built for focus",
  description:
    "ConversAI is a conversational AI workspace for teams that need fast, accurate, context-aware answers without the noise.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-off-white text-charcoal">
        {children}
      </body>
    </html>
  );
}
