import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { crearRepositorioJson, leerDatosJson } from "./repositorio-json";

describe("datos reales de data/", () => {
  it("son válidos", async () => {
    const resultado = await leerDatosJson();
    expect(resultado.ok ? [] : resultado.errores).toEqual([]);
  });
});

describe("crearRepositorioJson", () => {
  const repo = crearRepositorioJson();

  it("devuelve recursos y reels", async () => {
    expect((await repo.getRecursos()).length).toBeGreaterThan(0);
    expect((await repo.getReels()).length).toBeGreaterThan(0);
  });

  it("busca por id y devuelve null si no existe", async () => {
    expect((await repo.getRecurso("gsap"))?.titulo).toMatch(/GSAP/);
    expect(await repo.getRecurso("no-existe")).toBeNull();
    expect((await repo.getReel("DePG1srTjBo"))?.cuenta).toBe("kevin.snippet");
    expect(await repo.getReel("NOEXISTE")).toBeNull();
  });

  it("devuelve los recursos de un reel", async () => {
    const recursos = await repo.getRecursosPorReel("DePG1srTjBo");
    expect(recursos.map((r) => r.id)).toEqual(expect.arrayContaining(["gsap", "lenis", "react-bits"]));
    expect(recursos.every((r) => r.reels.includes("DePG1srTjBo"))).toBe(true);
  });

  describe("con archivos editados a mano", () => {
    const carpetas: string[] = [];

    async function carpetaTemporal() {
      const carpeta = await mkdtemp(path.join(tmpdir(), "tamiz-"));
      carpetas.push(carpeta);
      return carpeta;
    }

    afterAll(async () => {
      await Promise.all(carpetas.map((c) => rm(c, { recursive: true, force: true })));
    });

    it("acepta UTF-8 con BOM, como lo guarda PowerShell 5", async () => {
      const carpeta = await carpetaTemporal();
      await writeFile(path.join(carpeta, "reels.json"), "\uFEFF[]");
      await writeFile(path.join(carpeta, "recursos.json"), "\uFEFF[]");

      expect((await leerDatosJson(carpeta)).ok).toBe(true);
    });

    it("falla con la lista de errores si los datos son inválidos", async () => {
      const carpeta = await carpetaTemporal();
      await writeFile(path.join(carpeta, "reels.json"), "[]");
      await writeFile(
        path.join(carpeta, "recursos.json"),
        JSON.stringify([{ id: "x", veredicto: "Excelente" }]),
      );

      await expect(crearRepositorioJson(carpeta).getRecursos()).rejects.toThrow(
        /no son válidos:[\s\S]*veredicto/,
      );
    });
  });
});
