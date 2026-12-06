import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { BotonTema } from "@/components/boton-tema";
import { LogoTamiz } from "@/components/iconos";
import { EnlacesNavegacion, Navegacion } from "@/components/navegacion";
import { SCRIPT_TEMA } from "@/lib/tema";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Tamiz — Recursos de diseño filtrados",
    template: "%s · Tamiz",
  },
  description:
    "Recursos de diseño que aparecen en reels de Instagram, pasados por un filtro: cada uno con un veredicto y el motivo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-fondo font-sans text-texto antialiased">
        <a
          href="#contenido"
          className="sr-only rounded-md bg-texto px-3 py-2 text-sm text-fondo focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-20"
        >
          Saltar al contenido
        </a>

        <header className="border-b border-borde">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:gap-6 sm:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <LogoTamiz className="size-5" />
              Tamiz
            </Link>
            <Suspense fallback={<EnlacesNavegacion activa={null} />}>
              <Navegacion />
            </Suspense>
            <div className="ml-auto">
              <BotonTema />
            </div>
          </div>
        </header>

        <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>

        <footer className="border-t border-borde">
          <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-tenue sm:px-6">
            Tamiz · recursos de diseño filtrados, para diseñar mejor.
          </p>
        </footer>
      </body>
    </html>
  );
}
