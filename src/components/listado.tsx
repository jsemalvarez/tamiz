"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { TIPOS, type Recurso, type Reel, type Tipo } from "@/domain/recurso";
import { contarPorCategoria, contarPorTipo, filtrarRecursos } from "@/domain/reglas";
import {
  aFiltrosDominio,
  FILTROS_INICIALES,
  filtrosAParams,
  hayFiltrosActivos,
  type EstadoFiltros,
} from "@/lib/filtros-url";
import { plural } from "@/lib/formato";
import { FichaRecurso } from "./ficha-recurso";
import { IconoBuscar } from "./iconos";

const ETIQUETA_TIPO: Record<Tipo, string> = {
  Inspiración: "Inspiración",
  Herramienta: "Herramientas",
};

export type PropsListado = {
  /** Ya ordenados con `ordenarRecursos`. */
  recursos: Recurso[];
  reels: Reel[];
  inicial?: EstadoFiltros;
  /** Si es true, cada cambio de filtro se refleja en la URL (sin agregar entradas al historial). */
  sincronizarUrl?: boolean;
};

export function Listado({
  recursos,
  reels,
  inicial = FILTROS_INICIALES,
  sincronizarUrl = false,
}: PropsListado) {
  const [filtros, setFiltros] = useState(inicial);
  const idBusqueda = useId();
  const idCategoria = useId();
  const idDescartados = useId();

  useEffect(() => {
    if (!sincronizarUrl) return;
    const query = filtrosAParams(filtros).toString();
    const destino = `${window.location.pathname}${query ? `?${query}` : ""}`;
    if (destino !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", destino);
    }
  }, [filtros, sincronizarUrl]);

  const reelsPorId = useMemo(() => new Map(reels.map((r) => [r.id, r])), [reels]);

  const dominio = aFiltrosDominio(filtros);
  // Cada contador refleja los demás filtros, pero no el suyo.
  const conteoTipos = contarPorTipo(filtrarRecursos(recursos, { ...dominio, tipo: undefined }));
  const categorias = contarPorCategoria(filtrarRecursos(recursos, { ...dominio, categoria: undefined }));
  if (filtros.categoria && !categorias.some((c) => c.categoria === filtros.categoria)) {
    categorias.push({ categoria: filtros.categoria, cantidad: 0 });
  }
  const visibles = filtrarRecursos(recursos, dominio);
  const descartadosOcultos = filtros.mostrarDescartados
    ? 0
    : filtrarRecursos(recursos, { ...dominio, mostrarDescartados: true }).length - visibles.length;

  function actualizar(cambios: Partial<EstadoFiltros>) {
    setFiltros((previos) => ({ ...previos, ...cambios }));
  }

  const opcionesTipo: { valor: Tipo | null; texto: string; cantidad: number }[] = [
    { valor: null, texto: "Todo", cantidad: conteoTipos.todos },
    ...TIPOS.map((tipo) => ({ valor: tipo, texto: ETIQUETA_TIPO[tipo], cantidad: conteoTipos[tipo] })),
  ];

  return (
    <div>
      <div className="z-10 -mx-4 border-b border-borde bg-fondo/90 px-4 py-3 backdrop-blur sm:sticky sm:top-0 sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1 lg:max-w-sm">
            <label htmlFor={idBusqueda} className="sr-only">
              Buscar recursos
            </label>
            <IconoBuscar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tenue" />
            <input
              id={idBusqueda}
              type="search"
              value={filtros.texto}
              onChange={(e) => actualizar({ texto: e.target.value })}
              placeholder="Buscar recursos…"
              autoComplete="off"
              className="h-10 w-full rounded-lg border border-borde bg-superficie pr-3 pl-9 text-sm placeholder:text-tenue"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Tipo de recurso"
              className="inline-flex rounded-lg border border-borde bg-superficie p-0.5"
            >
              {opcionesTipo.map(({ valor, texto, cantidad }) => (
                <button
                  key={texto}
                  type="button"
                  aria-pressed={filtros.tipo === valor}
                  onClick={() => actualizar({ tipo: valor })}
                  className="rounded-md px-3 py-1.5 text-sm text-suave transition-colors hover:text-texto aria-pressed:bg-texto aria-pressed:text-fondo"
                >
                  {texto} <span className="font-mono text-xs opacity-70">{cantidad}</span>
                </button>
              ))}
            </div>

            <label htmlFor={idCategoria} className="sr-only">
              Categoría
            </label>
            <select
              id={idCategoria}
              value={filtros.categoria ?? ""}
              onChange={(e) => actualizar({ categoria: e.target.value || null })}
              className="h-9 max-w-full rounded-lg border border-borde bg-superficie px-2.5 text-sm"
            >
              <option value="">Todas las categorías</option>
              {categorias.map(({ categoria, cantidad }) => (
                <option key={categoria} value={categoria}>
                  {categoria} ({cantidad})
                </option>
              ))}
            </select>

            <label htmlFor={idDescartados} className="inline-flex items-center gap-2 text-sm text-suave">
              <input
                id={idDescartados}
                type="checkbox"
                checked={filtros.mostrarDescartados}
                onChange={(e) => actualizar({ mostrarDescartados: e.target.checked })}
                className="size-4 accent-current"
              />
              Mostrar descartados
            </label>
          </div>
        </div>

        <p className="mt-3 text-xs text-tenue" aria-live="polite">
          {plural(visibles.length, "recurso", "recursos")}
          {descartadosOcultos > 0 &&
            ` · ${plural(descartadosOcultos, "descartado oculto", "descartados ocultos")}`}
          {hayFiltrosActivos(filtros) && (
            <>
              {" · "}
              <button
                type="button"
                onClick={() => setFiltros(FILTROS_INICIALES)}
                className="underline underline-offset-2 hover:text-texto"
              >
                Limpiar filtros
              </button>
            </>
          )}
        </p>
      </div>

      {visibles.length > 0 ? (
        <ul className="mt-6 grid items-start gap-4 lg:grid-cols-2">
          {visibles.map((recurso) => (
            <li key={recurso.id} className="h-full">
              <FichaRecurso
                recurso={recurso}
                reels={recurso.reels.flatMap((id) => reelsPorId.get(id) ?? [])}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-borde-fuerte px-6 py-12 text-center">
          <p className="font-medium">Ningún recurso coincide con estos filtros.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
            {descartadosOcultos > 0 && (
              <button
                type="button"
                onClick={() => actualizar({ mostrarDescartados: true })}
                className="underline underline-offset-2 hover:text-texto"
              >
                Ver {plural(descartadosOcultos, "descartado que coincide", "descartados que coinciden")}
              </button>
            )}
            <button
              type="button"
              onClick={() => setFiltros(FILTROS_INICIALES)}
              className="text-suave underline underline-offset-2 hover:text-texto"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
