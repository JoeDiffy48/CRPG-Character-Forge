import type { Metadata } from "next";
import Link from "next/link";
import SetupBanner from "@/components/SetupBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Character Forge",
  description: "AI-assisted character creation for D&D 5e and Pathfinder 2e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-stone-700 bg-stone-900/80">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="font-serif text-2xl tracking-wide text-amber-300">
              Character Forge
            </Link>
            <Link
              href="/new"
              className="rounded-md bg-amber-600 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-500"
            >
              New character
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-6 py-8">
          <div className="print:hidden">
            <SetupBanner />
          </div>
          {children}
        </main>
      </body>
    </html>
  );
}
