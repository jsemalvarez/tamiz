import Link from "next/link";
import type { ReactNode } from "react";
import { IconoFlechaIzquierda } from "./iconos";

export function Volver({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm text-suave underline-offset-4 hover:text-texto hover:underline"
    >
      <IconoFlechaIzquierda className="size-4" />
      {children}
    </Link>
  );
}
