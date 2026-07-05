import type { Metadata } from "next";
import { Source_Serif_4 } from "next/font/google";
import localFont from "next/font/local";
import { ThemeScript } from "@/shared/components/ThemeScript";
import "./globals.css";

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-source-serif-4",
  display: "swap",
});

const helvetica = localFont({
  src: [
    {
      path: "../styles/font/helvetica-255/helvetica-light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../styles/font/helvetica-255/Helvetica.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../styles/font/helvetica-255/Helvetica-Oblique.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../styles/font/helvetica-255/Helvetica-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../styles/font/helvetica-255/Helvetica-BoldOblique.ttf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-helvetica",
});

const helveticaCompressed = localFont({
  src: "../styles/font/helvetica-255/helvetica-compressed.otf",
  variable: "--font-helvetica-compressed",
  weight: "400",
});

const helveticaRounded = localFont({
  src: "../styles/font/helvetica-255/helvetica-rounded-bold.otf",
  variable: "--font-helvetica-rounded",
  weight: "700",
});

export const metadata: Metadata = {
  title: "Hoffee — Good coffee. Great moments.",
  description: "Your personal coffee experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${helvetica.variable} ${helveticaCompressed.variable} ${helveticaRounded.variable} ${sourceSerif4.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
