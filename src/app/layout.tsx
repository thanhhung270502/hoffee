import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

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

// Inline script to set data-theme before first paint — prevents flash
const themeScript = `
(function(){
  try {
    var t = localStorage.getItem('hoffee-theme');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch(e){}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${helvetica.variable} ${helveticaCompressed.variable} ${helveticaRounded.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
