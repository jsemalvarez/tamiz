import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EsqueletoReel } from "@/components/esqueletos";
import { FichaRecurso } from "@/components/ficha-recurso";
import { IconoExterno } from "@/components/iconos";
import { Volver } from "@/components/volver";
import { ordenarRecursos } from "@/domain/reglas";
import { formatearFecha, plural } from "@/lib/formato";
import { repositorio } from "@/repositorio";

type Params = PageProps<"/reels/[id]">["params"];

export async function generateStaticParams() {
  const reels = await repositorio.getReels();
  return reels.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/reels/[id]">): Promise<Metadata> {
  const reel = await repositorio.getReel((await params).id);
  if (!reel) return {};
  return { title: reel.titulo, description: `Recursos que salieron del reel de @${reel.cuenta}.` };
}

// Igual que en /recursos/[id]: el id se lee dentro del Suspense para que la navegación sea instantánea.
export default function PaginaReel({ params }: PageProps<"/reels/[id]">) {
  return (
    <>
      <Volver href="/reels">Reels analizados</Volver>
      <Suspense fallback={<EsqueletoReel />}>
        <DetalleReel params={params} />
      </Suspense>
    </>
  );
}

async function DetalleReel({ params }: { params: Params }) {
  const { id } = await params;
  const [reel, recursos, reels] = await Promise.all([
    repositorio.getReel(id),
    repositorio.getRecursosPorReel(id),
    repositorio.getReels(),
  ]);
  if (!reel) notFound();

  const reelsPorId = new Map(reels.map((r) => [r.id, r]));

  return (
    <>
      <div className="mt-4 mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-wider text-tenue uppercase">
            @{reel.cuenta} · {formatearFecha(reel.fecha)}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{reel.titulo}</h1>
          {reel.nota && <p className="mt-2 text-suave">{reel.nota}</p>}
        </div>
        <a
          href={reel.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg bg-texto px-4 py-2 text-sm font-medium text-fondo transition-opacity hover:opacity-85"
        >
          Abrir en Instagram
          <IconoExterno className="size-4" />
          <span className="sr-only">(se abre en otra pestaña)</span>
        </a>
      </div>

      <h2 className="font-mono text-xs tracking-wider text-tenue uppercase">
        {recursos.length > 0
          ? `${plural(recursos.length, "recurso", "recursos")} de este reel`
          : "Este reel no aportó recursos"}
      </h2>
      <ul className="mt-3 grid items-start gap-4 lg:grid-cols-2">
        {ordenarRecursos(recursos).map((recurso) => (
          <li key={recurso.id} className="h-full">
            <FichaRecurso
              recurso={recurso}
              reels={recurso.reels.flatMap((reelId) => reelsPorId.get(reelId) ?? [])}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
