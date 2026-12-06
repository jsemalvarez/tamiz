/**
 * Valida data/recursos.json y data/reels.json sin compilar el sitio.
 * Uso: npm run validar
 */
import { leerDatosJson } from "../src/repositorio/json/repositorio-json";
import { contarDescartados, contarPorTipo, contarRecursosPorReel } from "../src/domain/reglas";

async function main() {
  const resultado = await leerDatosJson();

  if (!resultado.ok) {
    console.error(`✗ Hay ${resultado.errores.length} error(es) en data/:\n`);
    for (const error of resultado.errores) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }

  const { recursos, reels } = resultado;
  const porTipo = contarPorTipo(recursos);
  const aportes = contarRecursosPorReel(recursos);
  const sinRecursos = reels.filter((r) => !aportes.has(r.id));

  console.log("✓ Datos válidos");
  console.log(
    `  ${recursos.length} recursos (${porTipo.Inspiración} de inspiración, ${porTipo.Herramienta} herramientas, ${contarDescartados(recursos)} descartados)`,
  );
  console.log(`  ${reels.length} reels`);
  for (const reel of sinRecursos) {
    const detalle = reel.nota ? `: ${reel.nota}` : " y no tiene nota";
    console.log(`  · ${reel.id} (@${reel.cuenta}) no aportó recursos${detalle}`);
  }
}

main().catch((error: unknown) => {
  console.error(`✗ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
