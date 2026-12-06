import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { Recurso, Reel } from "@/domain/recurso";
import { plural } from "@/lib/formato";
import { IconoExterno } from "./iconos";
import { BloqueVeredicto } from "./veredicto";

type Props = {
  recurso: Recurso;
  /** Los reels de origen, ya resueltos. */
  reels: Reel[];
  /** En la página del recurso: título como h1, sin link a sí mismo ni pie de reels. */
  enPagina?: boolean;
};

function Dato({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[11px] tracking-wider text-tenue uppercase">{titulo}</dt>
      <dd className="mt-1 leading-relaxed text-suave">{children}</dd>
    </div>
  );
}

export function FichaRecurso({ recurso, reels, enPagina = false }: Props) {
  const Titulo = enPagina ? "h1" : "h2";
  const esInspiracion = recurso.tipo === "Inspiración";

  return (
    <article className="flex h-full flex-col rounded-xl border border-borde bg-superficie p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] tracking-wider text-tenue uppercase">
        <span>{recurso.tipo}</span>
        <span aria-hidden="true">/</span>
        <span>{recurso.categoria}</span>
        <span className="ml-auto">Visto en {plural(recurso.reels.length, "reel", "reels")}</span>
      </div>

      <Titulo
        className={
          enPagina
            ? "mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
            : "mt-2 text-lg leading-snug font-semibold text-balance"
        }
      >
        {enPagina ? (
          recurso.titulo
        ) : (
          <Link
            href={`/recursos/${recurso.id}`}
            className="decoration-borde-fuerte underline-offset-4 hover:underline"
          >
            {recurso.titulo}
          </Link>
        )}
      </Titulo>

      <a
        href={recurso.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex w-fit items-center gap-1 text-sm text-suave underline-offset-4 hover:text-texto hover:underline"
      >
        {recurso.sitio}
        <IconoExterno className="size-3.5" />
        <span className="sr-only">(se abre en otra pestaña)</span>
      </a>

      <p className="mt-3 leading-relaxed">{recurso.queHace}</p>

      <div className="mt-4">
        <BloqueVeredicto veredicto={recurso.veredicto} motivo={recurso.motivo} />
      </div>

      <dl className="mt-5 space-y-3.5 text-sm">
        <Dato titulo={esInspiracion ? "Cómo replicarlo" : "Cómo usarlo"}>{recurso.comoReplicar}</Dato>
        <Dato titulo="Dónde usarlo">{recurso.encaja}</Dato>
        {recurso.precio && <Dato titulo="Precio">{recurso.precio}</Dato>}
        {recurso.herramientas.length > 0 && (
          <Dato titulo={esInspiracion ? "Hecho con" : "Qué ofrece"}>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {recurso.herramientas.map((herramienta) => (
                <li
                  key={herramienta}
                  className="rounded-md border border-borde bg-superficie-2 px-1.5 py-0.5 font-mono text-xs text-suave"
                >
                  {herramienta}
                </li>
              ))}
            </ul>
          </Dato>
        )}
      </dl>

      {!enPagina && reels.length > 0 && (
        <div className="mt-auto pt-5">
          <p className="border-t border-borde pt-3 text-xs text-tenue">
            Salió en{" "}
            {reels.map((reel, i) => (
              <Fragment key={reel.id}>
                {i > 0 && ", "}
                <Link
                  href={`/reels/${reel.id}`}
                  className="underline decoration-borde-fuerte underline-offset-2 hover:text-texto"
                >
                  @{reel.cuenta}
                </Link>
              </Fragment>
            ))}
          </p>
        </div>
      )}
    </article>
  );
}
