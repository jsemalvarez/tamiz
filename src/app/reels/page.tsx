import type { Metadata } from "next";
import Link from "next/link";
import { IconoExterno } from "@/components/iconos";
import { EtiquetaVeredicto } from "@/components/veredicto";
import { VEREDICTOS } from "@/domain/recurso";
import { ordenarReels, recursosDeReel } from "@/domain/reglas";
import { formatearFecha, plural } from "@/lib/formato";
import { repositorio } from "@/repositorio";

export const metadata: Metadata = {
  title: "Reels analizados",
  description: "Los reels de Instagram de donde salieron los recursos, y cuántos aportó cada uno.",
};

export default async function PaginaReels() {
  const [reels, recursos] = await Promise.all([repositorio.getReels(), repositorio.getRecursos()]);

  return (
    <>
      <div className="mb-6 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Reels analizados</h1>
        <p className="mt-2 leading-relaxed text-suave">
          De dónde salió cada recurso. Un reel se identifica por el código del post, así que compartirlo
          de nuevo no lo duplica.
        </p>
      </div>

      <ul className="divide-y divide-borde rounded-xl border border-borde bg-superficie">
        {ordenarReels(reels).map((reel) => {
          const aportes = recursosDeReel(recursos, reel.id);
          return (
            <li key={reel.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
              <div className="min-w-0 flex-1">
                <Link href={`/reels/${reel.id}`} className="font-medium underline-offset-4 hover:underline">
                  {reel.titulo}
                </Link>
                <p className="mt-0.5 text-sm text-tenue">
                  @{reel.cuenta} · {formatearFecha(reel.fecha)}
                </p>
                {reel.nota && <p className="mt-1 text-sm text-suave">{reel.nota}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="font-mono text-xs tracking-wider text-tenue uppercase">
                  {plural(aportes.length, "recurso", "recursos")}
                </span>
                {VEREDICTOS.map((veredicto) => {
                  const cantidad = aportes.filter((r) => r.veredicto === veredicto).length;
                  return cantidad > 0 ? (
                    <span key={veredicto} className="inline-flex items-center gap-1">
                      <EtiquetaVeredicto veredicto={veredicto} className="text-xs" />
                      <span className="font-mono text-xs text-tenue">{cantidad}</span>
                    </span>
                  ) : null;
                })}
              </div>

              <a
                href={reel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-suave hover:text-texto"
              >
                Instagram
                <IconoExterno className="size-3.5" />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
