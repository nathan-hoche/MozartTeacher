import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Nav } from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Mozart Teacher — learn piano from zero",
  description:
    "Eight short lessons, a microphone-based note reader, and play-along pieces. Learn to read music and play it on your own piano.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrument.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-10 sm:px-8">{children}</main>
        <footer className="border-t border-line/60">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>Audio is analysed in your browser. Nothing is recorded, stored, or uploaded.</p>
            <p className="flex items-center gap-4">
              <a href="/setup" className="hover:text-ivory">
                Audio setup
              </a>
              <span className="text-line-strong">·</span>
              <span>Made for practising at your own keys</span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
