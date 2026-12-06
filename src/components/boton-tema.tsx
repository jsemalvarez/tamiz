"use client";

import { useLayoutEffect } from "react";
import { CLAVE_TEMA, CONSULTA_OSCURO, type Tema } from "@/lib/tema";
import { IconoLuna, IconoSol } from "./iconos";

function temaGuardado(): Tema | null {
  try {
    const tema = localStorage.getItem(CLAVE_TEMA);
    return tema === "claro" || tema === "oscuro" ? tema : null;
  } catch {
    return null;
  }
}

function temaDelSistema(): Tema {
  return matchMedia(CONSULTA_OSCURO).matches ? "oscuro" : "claro";
}

function aplicar(tema: Tema) {
  document.documentElement.setAttribute("data-tema", tema);
}

export function BotonTema() {
  useLayoutEffect(() => {
    // En desarrollo, React vuelve a montar <html> y borra el atributo que puso el script.
    aplicar(temaGuardado() ?? temaDelSistema());

    // Si nunca eligió un tema, seguimos al sistema aunque cambie con la página abierta.
    const consulta = matchMedia(CONSULTA_OSCURO);
    const alCambiar = () => {
      if (!temaGuardado()) aplicar(temaDelSistema());
    };
    consulta.addEventListener("change", alCambiar);
    return () => consulta.removeEventListener("change", alCambiar);
  }, []);

  function alternar() {
    const siguiente: Tema =
      document.documentElement.getAttribute("data-tema") === "oscuro" ? "claro" : "oscuro";
    try {
      localStorage.setItem(CLAVE_TEMA, siguiente);
    } catch {
      // Sin localStorage, el cambio dura hasta recargar.
    }
    aplicar(siguiente);
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label="Cambiar entre modo claro y oscuro"
      title="Cambiar entre modo claro y oscuro"
      className="grid size-9 place-items-center rounded-lg text-suave transition-colors hover:bg-superficie-2 hover:text-texto"
    >
      <IconoLuna className="size-5 dark:hidden" />
      <IconoSol className="hidden size-5 dark:block" />
    </button>
  );
}
