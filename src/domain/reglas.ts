/**
 * Reglas de negocio de Tamiz: funciones puras, sin acceso a datos ni a Next.js.
 */
import { z } from "zod";
import {
  CodigoReelSchema,
  RecursoSchema,
  ReelSchema,
  TIPOS,
  VEREDICTO_DESCARTADO,
  VEREDICTOS,
  type Recurso,
  type Reel,
  type Tipo,
  type Veredicto,
} from "./recurso";

// ─── Orden ──────────────────────────────────────────────────────────────────

const PESO_VEREDICTO = Object.fromEntries(VEREDICTOS.map((v, i) => [v, i])) as Record<
  Veredicto,
  number
>;

/**
 * Orden por defecto: primero por veredicto (Vale la pena → Con reservas → No vale la pena),
 * después por cantidad de reels (más primero) y por último por orden de carga.
 */
export function compararRecursos(a: Recurso, b: Recurso): number {
  return (
    PESO_VEREDICTO[a.veredicto] - PESO_VEREDICTO[b.veredicto] ||
    b.reels.length - a.reels.length ||
    a.orden - b.orden
  );
}

export function ordenarRecursos(recursos: readonly Recurso[]): Recurso[] {
  return [...recursos].sort(compararRecursos);
}

/** Reels del más nuevo al más viejo. */
export function ordenarReels(reels: readonly Reel[]): Reel[] {
  return [...reels].sort((a, b) => b.fecha.localeCompare(a.fecha) || a.id.localeCompare(b.id));
}

// ─── Filtros y búsqueda ─────────────────────────────────────────────────────

export type Filtros = {
  tipo?: Tipo;
  categoria?: string;
  texto?: string;
  /** Los "No vale la pena" se ocultan salvo que esto sea true. */
  mostrarDescartados?: boolean;
};

export function esDescartado(recurso: Recurso): boolean {
  return recurso.veredicto === VEREDICTO_DESCARTADO;
}

/** Minúsculas y sin tildes, para buscar "animacion" y encontrar "Animación". */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Convierte un texto en slug: "3D / WebGL" → "3d-webgl", "Inspiración" → "inspiracion". */
export function slugificar(texto: string): string {
  return normalizarTexto(texto)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Cada palabra buscada tiene que aparecer en algún campo de texto del recurso. */
export function coincideTexto(recurso: Recurso, texto: string): boolean {
  const palabras = normalizarTexto(texto).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return true;
  const pajar = normalizarTexto(
    [
      recurso.titulo,
      recurso.sitio,
      recurso.tipo,
      recurso.categoria,
      recurso.queHace,
      recurso.comoReplicar,
      recurso.encaja,
      recurso.motivo,
      recurso.precio ?? "",
      ...recurso.herramientas,
    ].join(" "),
  );
  return palabras.every((palabra) => pajar.includes(palabra));
}

export function filtrarRecursos(recursos: readonly Recurso[], filtros: Filtros): Recurso[] {
  return recursos.filter(
    (r) =>
      (filtros.mostrarDescartados || !esDescartado(r)) &&
      (!filtros.tipo || r.tipo === filtros.tipo) &&
      (!filtros.categoria || r.categoria === filtros.categoria) &&
      (!filtros.texto || coincideTexto(r, filtros.texto)),
  );
}

export type ConteoPorTipo = { todos: number } & Record<Tipo, number>;

export function contarPorTipo(recursos: readonly Recurso[]): ConteoPorTipo {
  const conteo = { todos: recursos.length } as ConteoPorTipo;
  for (const tipo of TIPOS) conteo[tipo] = 0;
  for (const r of recursos) conteo[r.tipo] += 1;
  return conteo;
}

export type ConteoCategoria = { categoria: string; cantidad: number };

/** Categorías presentes, en orden alfabético, con cuántos recursos tiene cada una. */
export function contarPorCategoria(recursos: readonly Recurso[]): ConteoCategoria[] {
  const conteo = new Map<string, number>();
  for (const r of recursos) conteo.set(r.categoria, (conteo.get(r.categoria) ?? 0) + 1);
  return [...conteo]
    .map(([categoria, cantidad]) => ({ categoria, cantidad }))
    .sort((a, b) => a.categoria.localeCompare(b.categoria, "es"));
}

export function contarDescartados(recursos: readonly Recurso[]): number {
  return recursos.filter(esDescartado).length;
}

// ─── Reels e Instagram ──────────────────────────────────────────────────────

const URL_INSTAGRAM =
  /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:instagram\.com|instagr\.am)\/(?:[A-Za-z0-9._]+\/)?(?:p|reels?|tv)\/([A-Za-z0-9_-]+)/i;

/**
 * Extrae el código del post de cualquier URL de Instagram (/p/, /reel/, /reels/, /tv/),
 * ignorando parámetros como ?igsh= o ?srtk=, que cambian cada vez que se comparte.
 * Devuelve null si no es una URL de un post de Instagram.
 */
export function extraerCodigoReel(url: string): string | null {
  return URL_INSTAGRAM.exec(url.trim())?.[1] ?? null;
}

/** Busca un reel ya cargado a partir de su URL (con o sin parámetros) o de su código. */
export function buscarReel(reels: readonly Reel[], urlOCodigo: string): Reel | undefined {
  const texto = urlOCodigo.trim();
  const codigo = CodigoReelSchema.safeParse(texto).success ? texto : extraerCodigoReel(texto);
  return codigo ? reels.find((r) => r.id === codigo) : undefined;
}

export function recursosDeReel(recursos: readonly Recurso[], reelId: string): Recurso[] {
  return recursos.filter((r) => r.reels.includes(reelId));
}

/** Cuántos recursos aportó cada reel (los reels sin recursos no aparecen). */
export function contarRecursosPorReel(recursos: readonly Recurso[]): Map<string, number> {
  const conteo = new Map<string, number>();
  for (const r of recursos) {
    for (const reelId of r.reels) conteo.set(reelId, (conteo.get(reelId) ?? 0) + 1);
  }
  return conteo;
}

// ─── Recursos repetidos ─────────────────────────────────────────────────────

/** "https://www.Gsap.com/docs" → "gsap.com". Null si no es una URL. */
export function dominio(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * Recursos del mismo sitio que la URL dada: candidatos a ser el mismo recurso.
 * No decide solo: un sitio puede tener varios recursos distintos (p. ej. dos técnicas
 * de la misma web de inspiración), así que la decisión de sumar o crear es de quien carga.
 */
export function buscarCandidatosRepetidos(recursos: readonly Recurso[], url: string): Recurso[] {
  const buscado = dominio(url);
  return buscado ? recursos.filter((r) => dominio(r.url) === buscado) : [];
}

/** Suma un reel a un recurso existente, sin duplicarlo. No modifica el original. */
export function agregarReel(recurso: Recurso, reelId: string): Recurso {
  return recurso.reels.includes(reelId) ? recurso : { ...recurso, reels: [...recurso.reels, reelId] };
}

/** El `orden` que le toca al próximo recurso que se cargue. */
export function siguienteOrden(recursos: readonly Recurso[]): number {
  return recursos.reduce((max, r) => Math.max(max, r.orden), 0) + 1;
}

// ─── Validación ─────────────────────────────────────────────────────────────

export type DatosValidos = { recursos: Recurso[]; reels: Reel[] };

export type ResultadoValidacion =
  | ({ ok: true } & DatosValidos)
  | { ok: false; errores: string[] };

/** Chequeos entre registros que el esquema no puede hacer solo. Devuelve los errores. */
export function validarIntegridad(recursos: readonly Recurso[], reels: readonly Reel[]): string[] {
  const errores: string[] = [];

  const reelsPorId = new Map<string, Reel>();
  for (const reel of reels) {
    if (reelsPorId.has(reel.id)) errores.push(`reels › "${reel.id}": el id está repetido`);
    reelsPorId.set(reel.id, reel);
    const codigo = extraerCodigoReel(reel.url);
    if (codigo !== reel.id) {
      errores.push(
        codigo
          ? `reels › "${reel.id}" › url: es de otro post (${codigo})`
          : `reels › "${reel.id}" › url: no es la URL de un post de Instagram`,
      );
    }
  }

  const idsRecursos = new Set<string>();
  const ordenes = new Map<number, string>();
  for (const recurso of recursos) {
    if (idsRecursos.has(recurso.id)) errores.push(`recursos › "${recurso.id}": el id está repetido`);
    idsRecursos.add(recurso.id);

    const otro = ordenes.get(recurso.orden);
    if (otro) errores.push(`recursos › "${recurso.id}" › orden: ${recurso.orden} ya lo usa "${otro}"`);
    else ordenes.set(recurso.orden, recurso.id);

    const vistos = new Set<string>();
    for (const reelId of recurso.reels) {
      if (vistos.has(reelId)) {
        errores.push(`recursos › "${recurso.id}" › reels: "${reelId}" está repetido`);
      } else if (!reelsPorId.has(reelId)) {
        errores.push(`recursos › "${recurso.id}" › reels: "${reelId}" no existe en los reels`);
      }
      vistos.add(reelId);
    }
  }

  return errores;
}

function describirIssues(coleccion: string, crudos: unknown, error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const [indice, ...resto] = issue.path;
    let donde = coleccion;
    if (typeof indice === "number") {
      const item: unknown = Array.isArray(crudos) ? crudos[indice] : undefined;
      const id =
        item && typeof item === "object" && "id" in item && typeof item.id === "string"
          ? `"${item.id}"`
          : `elemento ${indice + 1}`;
      donde += ` › ${id}`;
    }
    if (resto.length > 0) donde += ` › ${resto.join(".")}`;
    return `${donde}: ${issue.message}`;
  });
}

/**
 * Valida los datos crudos (tal como vienen del almacenamiento): forma de cada registro
 * y coherencia entre registros. Lo usan el repositorio, el script `validar` y los tests.
 */
export function validarDatos(recursosCrudos: unknown, reelsCrudos: unknown): ResultadoValidacion {
  const recursos = z.array(RecursoSchema).safeParse(recursosCrudos);
  const reels = z.array(ReelSchema).safeParse(reelsCrudos);

  const errores = [
    ...(recursos.success ? [] : describirIssues("recursos", recursosCrudos, recursos.error)),
    ...(reels.success ? [] : describirIssues("reels", reelsCrudos, reels.error)),
  ];
  if (!recursos.success || !reels.success) return { ok: false, errores };

  const integridad = validarIntegridad(recursos.data, reels.data);
  if (integridad.length > 0) return { ok: false, errores: integridad };

  return { ok: true, recursos: recursos.data, reels: reels.data };
}
