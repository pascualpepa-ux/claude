import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav, Disclaimer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Invertómetro — ¿En qué invertir hoy?",
  description: "Puntuá acciones y ETFs de 0 a 100 según tu horizonte, con datos de mercado y análisis con IA.",
};
export const viewport: Viewport = { themeColor: "#07080c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap"
        />
      </head>
      <body className="min-h-screen font-sans">
        <Nav />
        <main className="mx-auto max-w-6xl px-4">{children}</main>
        <Disclaimer />
      </body>
    </html>
  );
}
