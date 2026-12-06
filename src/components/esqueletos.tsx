/** Lugares reservados mientras llega el contenido que depende de la URL: imitan su forma. */

function Barra({ className }: { className: string }) {
  return <div className={`rounded bg-superficie-2 ${className}`} />;
}

export function EsqueletoFicha({ enPagina = false }: { enPagina?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-borde bg-superficie p-5 motion-safe:animate-pulse sm:p-6"
    >
      <Barra className="h-3 w-40" />
      <Barra className={enPagina ? "mt-4 h-8 w-3/4" : "mt-3 h-5 w-2/3"} />
      <Barra className="mt-2 h-3.5 w-28" />
      <div className="mt-4 space-y-2">
        <Barra className="h-4 w-full" />
        <Barra className="h-4 w-11/12" />
        <Barra className="h-4 w-2/3" />
      </div>
      <Barra className="mt-5 h-20 w-full rounded-lg" />
      <div className="mt-5 space-y-2">
        <Barra className="h-3 w-24" />
        <Barra className="h-4 w-full" />
        <Barra className="h-4 w-4/5" />
      </div>
    </div>
  );
}

export function EsqueletoReel() {
  return (
    <div aria-hidden="true" className="motion-safe:animate-pulse">
      <div className="mt-4 mb-8">
        <Barra className="h-3 w-48" />
        <Barra className="mt-3 h-8 w-2/3" />
      </div>
      <Barra className="h-3 w-36" />
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <EsqueletoFicha />
        <EsqueletoFicha />
      </div>
    </div>
  );
}
