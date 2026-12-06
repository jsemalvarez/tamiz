"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Seccion = "recursos" | "reels";

const ENLACES: { seccion: Seccion; href: string; texto: string }[] = [
  { seccion: "recursos", href: "/", texto: "Recursos" },
  { seccion: "reels", href: "/reels", texto: "Reels" },
];

function seccionDe(ruta: string): Seccion | null {
  if (ruta === "/" || ruta.startsWith("/recursos")) return "recursos";
  if (ruta.startsWith("/reels")) return "reels";
  return null;
}

/** Los enlaces, sin depender de la URL: sirve de fallback mientras se resuelve la ruta. */
export function EnlacesNavegacion({ activa }: { activa: Seccion | null }) {
  return (
    <nav aria-label="Secciones">
      <ul className="flex items-center gap-1 text-sm">
        {ENLACES.map(({ seccion, href, texto }) => (
          <li key={seccion}>
            <Link
              href={href}
              aria-current={activa === seccion ? "page" : undefined}
              className="rounded-md px-2.5 py-1.5 text-suave transition-colors hover:text-texto aria-[current=page]:bg-superficie-2 aria-[current=page]:font-medium aria-[current=page]:text-texto"
            >
              {texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Navegacion() {
  return <EnlacesNavegacion activa={seccionDe(usePathname())} />;
}
