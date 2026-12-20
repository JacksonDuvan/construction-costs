import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const bodyFont = Barlow({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const figuresFont = Barlow_Condensed({
  variable: "--font-figures",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Gastos de obra",
  description: "Lo que han puesto Jhon y Duvan en la obra.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1c1f1e",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${bodyFont.variable} ${figuresFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
