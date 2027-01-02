import type { Metadata } from "next";
import { Sora } from "next/font/google";
import { Header } from "./_components/header";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Cinedex",
    template: "%s | Cinedex",
  },
  description: "Search for movies and see their details.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sora.variable} antialiased`}>
      <body>
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">{children}</main>
      </body>
    </html>
  );
}
