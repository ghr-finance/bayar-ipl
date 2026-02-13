import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.scss";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Bayar IPL - Modern Complex Management",
  description: "Seamlessly pay and manage your complex maintenance fees (IPL) with ease and security.",
  keywords: ["Bayar IPL", "Iuran Pemeliharaan Lingkungan", "Management Complex", "Payment Gateway"],
  authors: [{ name: "Bayar IPL Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-theme="dark">
      <body className={outfit.className}>
        {children}
      </body>
    </html>
  );
}
