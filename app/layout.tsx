import Navbar from "@/components/navbar";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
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
  title: "indian invoice generator",
  description: "Create beautiful GST invoices for free — fast and easy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-[radial-gradient(60%_50%_at_50%_0%,_rgba(99,102,241,0.15),_transparent_60%),_linear-gradient(to_bottom,_rgba(0,0,0,0.04),_transparent)]`}
      >
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-08DHZMG6WG"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-08DHZMG6WG');
          `}
        </Script>
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8 py-6">
          <Navbar />
          {children}
        </div>
      </body>
    </html>
  );
}
