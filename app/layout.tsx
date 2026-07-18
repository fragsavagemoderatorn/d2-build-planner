import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "D2 Build Planner",
  description: "Build and share loadouts for Tom Clancy's The Division 2.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-base-700 bg-base-950/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link href="/" className="font-display font-700 text-xl tracking-wide">
              <span className="text-signal">D2</span> BUILD PLANNER
            </Link>
            <nav className="flex gap-4 font-mono text-sm">
              <Link href="/" className="hover:text-signal">ITEMS</Link>
              <Link href="/build" className="hover:text-signal">BUILDER</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
        <footer className="max-w-6xl mx-auto px-4 py-8 text-xs text-base-600 font-mono">
          Fan-made project. Item data inspired by the community project
          faildruid/division-2-db. Tom Clancy&apos;s The Division 2 is a
          trademark of Ubisoft.
        </footer>
      </body>
    </html>
  );
}
