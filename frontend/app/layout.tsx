import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Grammar AI — AI Grammar Checker Built for Developers",
  description:
    "Professional grammar checking powered by Groq's Llama 3.3 70B. Instant corrections, detailed explanations, and clear readability insights.",
  keywords: ["grammar checker", "AI writing", "Groq", "developer tools"],
  openGraph: {
    title: "Grammar AI",
    description: "AI-powered grammar checking for modern developers.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#050505] text-[#F0F4FF]">{children}</body>
    </html>
  );
}
