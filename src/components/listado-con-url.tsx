"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { filtrosDesdeParams } from "@/lib/filtros-url";
import { Listado, type PropsListado } from "./listado";

/**
 * El listado con los filtros que vienen en la URL. Lee la URL, así que va dentro de un
 * <Suspense>: mientras tanto se ve el listado sin filtros, que es lo que sale en el HTML estático.
 */
export function ListadoConUrl(props: Omit<PropsListado, "inicial" | "sincronizarUrl">) {
  const params = useSearchParams();
  const categorias = useMemo(
    () => [...new Set(props.recursos.map((r) => r.categoria))],
    [props.recursos],
  );
  return <Listado {...props} inicial={filtrosDesdeParams(params, categorias)} sincronizarUrl />;
}
