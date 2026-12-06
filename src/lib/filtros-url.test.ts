import { describe, expect, it } from "vitest";
import {
  FILTROS_INICIALES,
  filtrosAParams,
  filtrosDesdeParams,
  hayFiltrosActivos,
  type EstadoFiltros,
} from "./filtros-url";

const categorias = ["3D / WebGL", "Tipografía"];

describe("filtros en la URL", () => {
  it("ida y vuelta: lo que se escribe en la URL se vuelve a leer igual", () => {
    const filtros: EstadoFiltros = {
      tipo: "Inspiración",
      categoria: "3D / WebGL",
      texto: "scroll suave",
      mostrarDescartados: true,
    };
    const params = filtrosAParams(filtros);

    expect(params.toString()).toBe("tipo=inspiracion&categoria=3d-webgl&q=scroll+suave&descartados=1");
    expect(filtrosDesdeParams(params, categorias)).toEqual(filtros);
  });

  it("sin filtros, la URL queda limpia", () => {
    expect(filtrosAParams(FILTROS_INICIALES).toString()).toBe("");
    expect(hayFiltrosActivos(FILTROS_INICIALES)).toBe(false);
  });

  it("ignora valores desconocidos", () => {
    const params = new URLSearchParams("tipo=otra-cosa&categoria=no-existe&descartados=si");
    expect(filtrosDesdeParams(params, categorias)).toEqual(FILTROS_INICIALES);
  });
});
