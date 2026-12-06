import { Suspense } from "react";
import { Listado } from "@/components/listado";
import { ListadoConUrl } from "@/components/listado-con-url";
import { ordenarRecursos } from "@/domain/reglas";
import { plural } from "@/lib/formato";
import { repositorio } from "@/repositorio";

export default async function Inicio() {
  const [recursos, reels] = await Promise.all([repositorio.getRecursos(), repositorio.getReels()]);
  const ordenados = ordenarRecursos(recursos);

  return (
    <>
      <div className="mb-6 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Recursos de diseño, filtrados
        </h1>
        <p className="mt-2 leading-relaxed text-suave">
          Webs, galerías y librerías que aparecen en reels de diseño, cada una con un veredicto: si vale
          la pena, por qué y dónde usarla.
        </p>
        <p className="mt-3 font-mono text-xs tracking-wider text-tenue uppercase">
          {plural(recursos.length, "recurso", "recursos")} · {plural(reels.length, "reel analizado", "reels analizados")}
        </p>
      </div>

      <Suspense fallback={<Listado recursos={ordenados} reels={reels} />}>
        <ListadoConUrl recursos={ordenados} reels={reels} />
      </Suspense>
    </>
  );
}
