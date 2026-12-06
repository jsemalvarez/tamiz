import type { Recurso, Reel } from "@/domain/recurso";

/**
 * Acceso a los datos de Tamiz. Las páginas solo conocen esta interfaz.
 *
 * Es async aunque el JSON no lo necesite, para que una implementación con
 * Firestore encaje igual. Los métodos devuelven los datos sin ordenar:
 * el orden es una regla de negocio (ver `domain/reglas.ts`).
 */
export interface Repositorio {
  getRecursos(): Promise<Recurso[]>;
  getReels(): Promise<Reel[]>;
  getRecurso(id: string): Promise<Recurso | null>;
  getReel(id: string): Promise<Reel | null>;
  getRecursosPorReel(reelId: string): Promise<Recurso[]>;
}
