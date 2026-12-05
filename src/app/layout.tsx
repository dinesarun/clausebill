import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ClauseBill",
  description: "Turn a signed contract into Stripe billing. AI proposes, human approves, Stripe records.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-50">
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" className="text-base font-bold tracking-tight text-zinc-900">
              Clause<span className="text-indigo-600">Bill</span>
            </Link>
            <nav className="flex gap-5 text-sm text-zinc-600">
              <Link href="/samples" className="hover:text-zinc-900">Try samples</Link>
              <Link href="/upload" className="hover:text-zinc-900">Upload</Link>
              <Link href="/done/sample" className="hover:text-zinc-900">Sample result</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t border-zinc-200 bg-white">
          <p className="mx-auto max-w-[1440px] px-4 py-4 text-xs text-zinc-400 sm:px-6">
            AI proposes · human approves · Stripe records. Hackathon demo running in a Stripe test sandbox — all
            customers, contracts and charges are simulated.
          </p>
        </footer>
      </body>
    </html>
  );
}
