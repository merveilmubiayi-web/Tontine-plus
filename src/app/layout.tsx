import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AppIntro } from "../components/branding/AppIntro";
import { PwaRegister } from "../components/pwa/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "TONTINE+ | Épargne collaborative en RDC",
  description: "Gérez vos tontines, cotisations et tours de bénéficiaires avec TONTINE+.",
  applicationName: "TONTINE+",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "TONTINE+" },
  icons: {
    icon: [{ url: "https://github.com/user-attachments/assets/12f940ab-0571-463b-8ad9-d25117157334", type: "image/jpeg" }],
    apple: [{ url: "https://github.com/user-attachments/assets/12f940ab-0571-463b-8ad9-d25117157334", type: "image/jpeg" }],
  },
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
        <AppIntro />
        {children}
        <PwaRegister />
        <Script src="https://unpkg.com/lucide@latest" strategy="lazyOnload" />
      </body>
    </html>
  );
}
