/**
 * Punto de entrada a los datos para las páginas.
 *
 * - `activo` es la implementación en uso: para pasar a Firestore, escribir
 *   `firestore/repositorio-firestore.ts` con la misma interfaz y cambiar solo esa línea.
 * - Cada función está cacheada con `use cache`, así que los datos se leen en el build
 *   y las páginas salen estáticas. Cuando haya un admin que guarde cambios, alcanza con
 *   llamar a `revalidateTag(ETIQUETA_DATOS)` después de escribir.
 */
import { cacheLife, cacheTag } from "next/cache";
import { crearRepositorioJson } from "./json/repositorio-json";
import type { Repositorio } from "./repositorio";

const activo: Repositorio = crearRepositorioJson();

export const ETIQUETA_DATOS = "datos";

async function getRecursos() {
  "use cache";
  cacheLife("max");
  cacheTag(ETIQUETA_DATOS);
  return activo.getRecursos();
}

async function getReels() {
  "use cache";
  cacheLife("max");
  cacheTag(ETIQUETA_DATOS);
  return activo.getReels();
}

async function getRecurso(id: string) {
  "use cache";
  cacheLife("max");
  cacheTag(ETIQUETA_DATOS);
  return activo.getRecurso(id);
}

async function getReel(id: string) {
  "use cache";
  cacheLife("max");
  cacheTag(ETIQUETA_DATOS);
  return activo.getReel(id);
}

async function getRecursosPorReel(reelId: string) {
  "use cache";
  cacheLife("max");
  cacheTag(ETIQUETA_DATOS);
  return activo.getRecursosPorReel(reelId);
}

export const repositorio: Repositorio = {
  getRecursos,
  getReels,
  getRecurso,
  getReel,
  getRecursosPorReel,
};

export type { Repositorio };
