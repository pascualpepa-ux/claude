import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Deberes entre amigos", template: "%s · Deberes entre amigos" },
  description: "Nos ayudamos con los deberes explicando cómo los resolvimos. Sin copiar: votamos la explicación más clara.",
};

export const viewport: Viewport = {
  themeColor: "#3b5bfd",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={nunito.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-4 pb-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
