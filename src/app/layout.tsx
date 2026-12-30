import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import AccountNav from "./account-nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OAuth Launchpad",
  description: "Researched, sourced setup guides for creating an OAuth app with any service.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-6 px-5 pt-6 text-sm sm:px-8">
          <Link
            href="/"
            className="shrink-0 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            OAuth Launchpad
          </Link>
          <Suspense>
            <AccountNav />
          </Suspense>
        </header>
        {children}
        <footer className="mx-auto w-full max-w-4xl px-5 pb-8 text-sm sm:px-8">
          <Link
            href="/privacy"
            className="text-muted underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Privacy policy
          </Link>
        </footer>
      </body>
    </html>
  );
}
