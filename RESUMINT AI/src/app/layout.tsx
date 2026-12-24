import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RESUMINT AI — Less Noise. More Impact.",
    template: "%s | RESUMINT AI",
  },
  description:
    "AI-powered resume refinement and professionalization platform. Upload an existing PDF resume to remove noise, improve clarity, and export polished, company-ready documents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-[#F5F7FA] text-[#182230] antialiased selection:bg-[#356AE6]/15 selection:text-[#14243A]">
        {children}
      </body>
    </html>
  );
}
