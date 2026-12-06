/**
 * Modelo de datos de Tamiz: esquemas Zod y los tipos que salen de ellos.
 *
 * Este módulo no sabe de dónde vienen los datos (JSON, Firestore) ni de Next.js.
 */
import { z } from "zod";

// Mensajes de error de Zod en castellano: los lee quien carga los datos.
z.config(z.locales.es());

export const TIPOS = ["Inspiración", "Herramienta"] as const;

/** En orden de prioridad: así se ordena el listado. */
export const VEREDICTOS = ["Vale la pena", "Con reservas", "No vale la pena"] as const;

/** El veredicto que se oculta por defecto. */
export const VEREDICTO_DESCARTADO = "No vale la pena" satisfies (typeof VEREDICTOS)[number];

export const TipoSchema = z.enum(TIPOS);
export const VeredictoSchema = z.enum(VEREDICTOS);

/** Código de un post de Instagram: lo que va después de /p/ o /reel/ en la URL. */
export const CodigoReelSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]+$/, { error: "no es un código de post de Instagram" });

const SlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
  error: "tiene que ser un slug: minúsculas, números y guiones",
});

const UrlSchema = z.url({ protocol: /^https?$/, error: "tiene que ser una URL http(s)" });

const TextoSchema = z.string().trim().min(1, { error: "no puede estar vacío" });

export const ReelSchema = z.strictObject({
  /** Código del post de Instagram, p. ej. "DePG1srTjBo". */
  id: CodigoReelSchema,
  /** Link real al post, sin parámetros de seguimiento. */
  url: UrlSchema,
  /** Cuenta que lo publicó, sin @. */
  cuenta: z.string().regex(/^[A-Za-z0-9._]+$/, {
    error: "va sin @: solo letras, números, puntos y guiones bajos",
  }),
  titulo: TextoSchema,
  /** Fecha de publicación, AAAA-MM-DD. */
  fecha: z.iso.date({ error: "tiene que ser una fecha AAAA-MM-DD" }),
  /** Para reels que no aportaron nada nuevo: "todo repetido", "nada útil"… */
  nota: TextoSchema.optional(),
});

export const RecursoSchema = z.strictObject({
  /** Slug único, p. ej. "gsap" o "1367-globo-3d". */
  id: SlugSchema,
  /** Orden de carga: 1, 2, 3… Desempata el orden del listado. */
  orden: z.number().int().positive(),
  tipo: TipoSchema,
  /** Texto libre: "Tipografía", "3D / WebGL", "Galería de landings"… */
  categoria: TextoSchema,
  titulo: TextoSchema,
  /** Dominio a mostrar, p. ej. "gsap.com". */
  sitio: TextoSchema,
  url: UrlSchema,
  queHace: TextoSchema,
  /** Tecnologías detectadas (Inspiración) o formatos que ofrece (Herramienta). */
  herramientas: z.array(TextoSchema),
  /** Inspiración: cómo replicarlo en Next.js. Herramienta: cómo usarlo. */
  comoReplicar: TextoSchema,
  /** En qué proyectos sirve. */
  encaja: TextoSchema,
  /** Normalmente solo en Herramientas. */
  precio: TextoSchema.optional(),
  veredicto: VeredictoSchema,
  /** Por qué ese veredicto. */
  motivo: TextoSchema,
  /** IDs de los reels donde apareció. Su largo es el "visto en N reels". */
  reels: z.array(CodigoReelSchema).min(1, { error: "tiene que venir de al menos un reel" }),
});

export type Tipo = z.infer<typeof TipoSchema>;
export type Veredicto = z.infer<typeof VeredictoSchema>;
export type Reel = z.infer<typeof ReelSchema>;
export type Recurso = z.infer<typeof RecursoSchema>;
