import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EsqueletoFicha } from "@/components/esqueletos";
import { FichaRecurso } from "@/components/ficha-recurso";
import { IconoExterno } from "@/components/iconos";
import { Volver } from "@/components/volver";
import { formatearFecha } from "@/lib/formato";
import { repositorio } from "@/repositorio";

type Params = PageProps<"/recursos/[id]">["params"];

export async function generateStaticParams() {
  const recursos = await repositorio.getRecursos();
  return recursos.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/recursos/[id]">): Promise<Metadata> {
  const recurso = await repositorio.getRecurso((await params).id);
  if (!recurso) return {};
  return { title: recurso.titulo, description: recurso.queHace };
}

// La página no lee el id: así el resto se comparte entre todos los recursos y la
// navegación es instantánea. Solo el detalle, que depende del id, espera en el Suspense.
export default function PaginaRecurso({ params }: PageProps<"/recursos/[id]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Volver href="/">Todos los recursos</Volver>
      <Suspense fallback={<div className="mt-4"><EsqueletoFicha enPagina /></div>}>
        <DetalleRecurso params={params} />
      </Suspense>
    </div>
  );
}

async function DetalleRecurso({ params }: { params: Params }) {
  const { id } = await params;
  const [recurso, todosLosReels] = await Promise.all([repositorio.getRecurso(id), repositorio.getReels()]);
  if (!recurso) notFound();

  const reels = todosLosReels.filter((r) => recurso.reels.includes(r.id));

  return (
    <>
      <div className="mt-4">
        <FichaRecurso recurso={recurso} reels={reels} enPagina />
      </div>

      <section className="mt-8" aria-labelledby="titulo-reels">
        <h2 id="titulo-reels" className="font-mono text-xs tracking-wider text-tenue uppercase">
          Dónde apareció
        </h2>
        <ul className="mt-3 divide-y divide-borde rounded-xl border border-borde bg-superficie">
          {reels.map((reel) => (
            <li key={reel.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-3.5">
              <Link href={`/reels/${reel.id}`} className="font-medium underline-offset-4 hover:underline">
                {reel.titulo}
              </Link>
              <span className="text-sm text-tenue">
                @{reel.cuenta} · {formatearFecha(reel.fecha)}
              </span>
              <a
                href={reel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-sm text-suave hover:text-texto"
              >
                Instagram
                <IconoExterno className="size-3.5" />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
