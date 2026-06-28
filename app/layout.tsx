import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ClientProviders } from "./providers";

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "trashmy.tech",
  description: "Paste a URL. Get a site audit in about a minute.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${mono.variable} antialiased min-h-screen bg-[var(--bg-base)] text-black`}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
