import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Pwa from "@/components/Pwa";
import Njoftimet from "@/components/Njoftimet";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RideShare AAB",
  description: "RideShare AAB - aplikacioni për udhëtime",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="sq"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>
        <header className="app-header">
          <div className="app-header-inner">
            <Link href="/" className="app-brand">
              <span className="brand-icon">
                <svg
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m5 17-1 2" />
                  <path d="m19 17 1 2" />
                  <path d="M5 17h14a2 2 0 0 0 2-2v-3l-2-5a2 2 0 0 0-2-1H7a2 2 0 0 0-2 1l-2 5v3a2 2 0 0 0 2 2Z" />
                  <path d="M3 12h18" />
                  <path d="M7 14h.01" />
                  <path d="M17 14h.01" />
                </svg>
              </span>

              <span className="brand-text">
                <strong>RideShare</strong>
                <small>AAB · Student Mobility</small>
              </span>
            </Link>

            <nav
              className="app-navigation"
              aria-label="Navigimi kryesor"
            >
              <Link href="/">Udhëtimet</Link>

              <Link href="/panel">
                Paneli im
              </Link>

              <Njoftimet />
            </nav>
          </div>
        </header>

        <Pwa />

        {children}
      </body>
    </html>
  );
}