import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="font-mono text-xs tracking-wider text-tenue uppercase">Error 404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Esto no pasó el tamiz</h1>
      <p className="mt-2 text-suave">No hay ningún recurso ni reel en esta dirección.</p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-texto px-4 py-2 text-sm font-medium text-fondo hover:opacity-85"
      >
        Ver todos los recursos
      </Link>
    </div>
  );
}
