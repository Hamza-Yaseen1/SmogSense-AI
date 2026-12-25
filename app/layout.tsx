import type { Metadata } from "next";
import { Inter, Manrope, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { AppProvider } from "../components/providers/AppProvider";
import { AppShell } from "../components/layout/AppShell";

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

const notoUrdu = Noto_Naskh_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urdu",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SmogSense AI — Atmospheric Climate Intelligence",
  description:
    "Weather-responsive next-day PM2.5 forecast, explainability, planning guidance, and shareable smog alert cards for Lahore and Islamabad (illustrative prototype).",
};

export const viewport = {
  themeColor: "#0E3B43",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${manrope.variable} ${notoUrdu.variable} font-body antialiased`}
      >
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
