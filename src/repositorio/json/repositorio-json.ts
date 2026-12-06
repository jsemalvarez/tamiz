/**
 * Implementación del repositorio que lee `data/recursos.json` y `data/reels.json`.
 * Valida los datos cada vez que los lee: si algo está mal, falla con la lista de errores
 * (y con eso falla el build).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Recurso, Reel } from "@/domain/recurso";
import { recursosDeReel, validarDatos, type ResultadoValidacion } from "@/domain/reglas";
import type { Repositorio } from "../repositorio";

export const CARPETA_DATOS = path.join(process.cwd(), "data");

async function leerJson(carpeta: string, archivo: string): Promise<unknown> {
  const ruta = path.join(carpeta, archivo);
  // Algunos editores de Windows guardan UTF-8 con BOM, que JSON.parse no acepta.
  const texto = (await readFile(ruta, "utf8")).replace(/^\uFEFF/, "");
  try {
    return JSON.parse(texto);
  } catch (error) {
    throw new Error(`${archivo} no es un JSON válido: ${(error as Error).message}`);
  }
}

/** Lee y valida los dos archivos. Lo usan el repositorio y el script `npm run validar`. */
export async function leerDatosJson(carpeta = CARPETA_DATOS): Promise<ResultadoValidacion> {
  const [recursos, reels] = await Promise.all([
    leerJson(carpeta, "recursos.json"),
    leerJson(carpeta, "reels.json"),
  ]);
  return validarDatos(recursos, reels);
}

export function crearRepositorioJson(carpeta = CARPETA_DATOS): Repositorio {
  async function datos(): Promise<{ recursos: Recurso[]; reels: Reel[] }> {
    const resultado = await leerDatosJson(carpeta);
    if (!resultado.ok) {
      throw new Error(
        `Los datos de ${carpeta} no son válidos:\n${resultado.errores.map((e) => `  - ${e}`).join("\n")}`,
      );
    }
    return resultado;
  }

  return {
    async getRecursos() {
      return (await datos()).recursos;
    },
    async getReels() {
      return (await datos()).reels;
    },
    async getRecurso(id) {
      return (await datos()).recursos.find((r) => r.id === id) ?? null;
    },
    async getReel(id) {
      return (await datos()).reels.find((r) => r.id === id) ?? null;
    },
    async getRecursosPorReel(reelId) {
      return recursosDeReel((await datos()).recursos, reelId);
    },
  };
}
