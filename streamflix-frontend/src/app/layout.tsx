import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import { Header } from "@/components/Header";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "StreamFlix — stories worth staying in for",
  description: "Discover your next favorite film and series on StreamFlix.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AuthProvider>
          <Suspense fallback={<header className="topbar"><Link href="/" className="brand">STREAM<span>FLIX</span></Link></header>}>
            <Header />
          </Suspense>
          {children}
          <footer className="site-footer"><span className="brand">STREAM<span>FLIX</span></span><span>Stories worth staying in for.</span><span>© 2026 StreamFlix</span></footer>
        </AuthProvider>
      </body>
    </html>
  );
}
