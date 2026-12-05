import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "TONTINE+ | Épargne collaborative en RDC",
  description: "Gérez vos tontines, cotisations et tours de bénéficiaires avec TONTINE+.",
  applicationName: "TONTINE+",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#022c22",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="font-sans text-slate-800 antialiased min-h-screen bg-slate-100">
        {children}
        <Script src="https://unpkg.com/lucide@latest" strategy="beforeInteractive" />
      </body>
    </html>
  );
}
