/**
 * Estado de los filtros del listado y su traducción a la URL, para poder compartir una búsqueda:
 * /?tipo=herramienta&categoria=3d-webgl&q=scroll&descartados=1
 */
import { TIPOS, type Tipo } from "@/domain/recurso";
import { slugificar, type Filtros } from "@/domain/reglas";

export type EstadoFiltros = {
  tipo: Tipo | null;
  categoria: string | null;
  texto: string;
  mostrarDescartados: boolean;
};

export const FILTROS_INICIALES: EstadoFiltros = {
  tipo: null,
  categoria: null,
  texto: "",
  mostrarDescartados: false,
};

type LectorParams = { get(nombre: string): string | null };

/** Lee los filtros de la URL. Los valores desconocidos se ignoran. */
export function filtrosDesdeParams(
  params: LectorParams,
  categorias: readonly string[],
): EstadoFiltros {
  const tipo = params.get("tipo");
  const categoria = params.get("categoria");
  return {
    tipo: TIPOS.find((t) => slugificar(t) === tipo) ?? null,
    categoria: categorias.find((c) => slugificar(c) === categoria) ?? null,
    texto: params.get("q") ?? "",
    mostrarDescartados: params.get("descartados") === "1",
  };
}

export function filtrosAParams(filtros: EstadoFiltros): URLSearchParams {
  const params = new URLSearchParams();
  if (filtros.tipo) params.set("tipo", slugificar(filtros.tipo));
  if (filtros.categoria) params.set("categoria", slugificar(filtros.categoria));
  if (filtros.texto.trim()) params.set("q", filtros.texto.trim());
  if (filtros.mostrarDescartados) params.set("descartados", "1");
  return params;
}

export function aFiltrosDominio(filtros: EstadoFiltros): Filtros {
  return {
    tipo: filtros.tipo ?? undefined,
    categoria: filtros.categoria ?? undefined,
    texto: filtros.texto,
    mostrarDescartados: filtros.mostrarDescartados,
  };
}

export function hayFiltrosActivos(filtros: EstadoFiltros): boolean {
  return filtrosAParams(filtros).size > 0;
}
