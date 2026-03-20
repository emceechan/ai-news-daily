import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import TopicTabs from "@/components/TopicTabs";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI News Daily — Top 5 News Summaries",
  description:
    "AI-powered daily news summaries. Top 5 stories across global, local, technology, sports, business, science, entertainment, and health — in English and Traditional Chinese.",
  openGraph: {
    title: "AI News Daily",
    description: "AI-powered top 5 daily news summaries",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-card-border bg-card-bg/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">
                  AI News Daily
                </h1>
                <p className="text-xs text-muted">
                  Top 5 stories, AI-summarized
                </p>
              </div>
            </a>
          </div>
          <TopicTabs />
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-card-border mt-12">
          <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-muted">
            <p>
              Powered by AI. News sourced from BBC, CNN, Reuters, RTHK,
              TechCrunch, ESPN, and other trusted outlets.
            </p>
            <p className="mt-1">
              Summaries are AI-generated and may not reflect the full context of
              original articles.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
