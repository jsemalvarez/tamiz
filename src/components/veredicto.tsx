import type { Veredicto } from "@/domain/recurso";

const ESTILOS: Record<Veredicto, { caja: string; punto: string; texto: string }> = {
  "Vale la pena": {
    caja: "border-vale-borde bg-vale-fondo",
    punto: "bg-vale-punto",
    texto: "text-vale-texto",
  },
  "Con reservas": {
    caja: "border-reservas-borde bg-reservas-fondo",
    punto: "bg-reservas-punto",
    texto: "text-reservas-texto",
  },
  "No vale la pena": {
    caja: "border-descartado-borde bg-descartado-fondo",
    punto: "bg-descartado-punto",
    texto: "text-descartado-texto",
  },
};

export function EtiquetaVeredicto({ veredicto, className = "" }: { veredicto: Veredicto; className?: string }) {
  const estilo = ESTILOS[veredicto];
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${estilo.texto} ${className}`}>
      <span className={`size-2 shrink-0 rounded-full ${estilo.punto}`} aria-hidden="true" />
      {veredicto}
    </span>
  );
}

export function BloqueVeredicto({ veredicto, motivo }: { veredicto: Veredicto; motivo: string }) {
  return (
    <div className={`rounded-lg border px-3.5 py-3 ${ESTILOS[veredicto].caja}`}>
      <p className="text-sm">
        <span className="sr-only">Veredicto: </span>
        <EtiquetaVeredicto veredicto={veredicto} />
      </p>
      <p className="mt-1 text-sm leading-relaxed text-suave">{motivo}</p>
    </div>
  );
}
