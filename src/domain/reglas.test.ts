import { describe, expect, it } from "vitest";
import type { Recurso, Reel } from "./recurso";
import {
  agregarReel,
  buscarCandidatosRepetidos,
  buscarReel,
  contarPorCategoria,
  contarPorTipo,
  contarRecursosPorReel,
  dominio,
  extraerCodigoReel,
  filtrarRecursos,
  normalizarTexto,
  ordenarRecursos,
  ordenarReels,
  recursosDeReel,
  siguienteOrden,
  slugificar,
  validarDatos,
} from "./reglas";

function reel(datos: Partial<Reel> & Pick<Reel, "id">): Reel {
  return {
    url: `https://www.instagram.com/reel/${datos.id}/`,
    cuenta: "alguien",
    titulo: `Reel ${datos.id}`,
    fecha: "2026-10-10",
    ...datos,
  };
}

function recurso(datos: Partial<Recurso> & Pick<Recurso, "id">): Recurso {
  return {
    orden: 1,
    tipo: "Herramienta",
    categoria: "Librería de animación",
    titulo: `Recurso ${datos.id}`,
    sitio: "ejemplo.com",
    url: "https://ejemplo.com",
    queHace: "Algo útil.",
    herramientas: [],
    comoReplicar: "Así.",
    encaja: "En todos lados.",
    veredicto: "Vale la pena",
    motivo: "Porque sí.",
    reels: ["AAA"],
    ...datos,
  };
}

describe("ordenarRecursos", () => {
  it("ordena por veredicto, después por cantidad de reels y después por orden de carga", () => {
    const recursos = [
      recurso({ id: "descartado", orden: 1, veredicto: "No vale la pena", reels: ["A", "B", "C"] }),
      recurso({ id: "reservas", orden: 2, veredicto: "Con reservas" }),
      recurso({ id: "vale-tarde", orden: 5 }),
      recurso({ id: "vale-temprano", orden: 4 }),
      recurso({ id: "vale-popular", orden: 9, reels: ["A", "B"] }),
    ];

    expect(ordenarRecursos(recursos).map((r) => r.id)).toEqual([
      "vale-popular",
      "vale-temprano",
      "vale-tarde",
      "reservas",
      "descartado",
    ]);
  });

  it("no modifica el arreglo original", () => {
    const recursos = [recurso({ id: "b", orden: 2 }), recurso({ id: "a", orden: 1 })];
    ordenarRecursos(recursos);
    expect(recursos.map((r) => r.id)).toEqual(["b", "a"]);
  });
});

describe("ordenarReels", () => {
  it("pone primero los más nuevos", () => {
    const reels = [reel({ id: "viejo", fecha: "2026-01-01" }), reel({ id: "nuevo", fecha: "2026-10-01" })];
    expect(ordenarReels(reels).map((r) => r.id)).toEqual(["nuevo", "viejo"]);
  });
});

describe("filtrarRecursos", () => {
  const recursos = [
    recurso({ id: "gsap", titulo: "GSAP", herramientas: ["ScrollTrigger"] }),
    recurso({
      id: "loader",
      tipo: "Inspiración",
      categoria: "Animación de carga",
      titulo: "Loader con texto repetido",
      veredicto: "Con reservas",
    }),
    recurso({ id: "malo", titulo: "Algo que no sirve", veredicto: "No vale la pena" }),
  ];

  it("oculta los descartados por defecto", () => {
    expect(filtrarRecursos(recursos, {}).map((r) => r.id)).toEqual(["gsap", "loader"]);
  });

  it("muestra los descartados si se pide", () => {
    expect(filtrarRecursos(recursos, { mostrarDescartados: true })).toHaveLength(3);
  });

  it("filtra por tipo y por categoría", () => {
    expect(filtrarRecursos(recursos, { tipo: "Inspiración" }).map((r) => r.id)).toEqual(["loader"]);
    expect(filtrarRecursos(recursos, { categoria: "Librería de animación" }).map((r) => r.id)).toEqual([
      "gsap",
    ]);
  });

  it("busca sin importar tildes ni mayúsculas, en todos los campos de texto", () => {
    expect(filtrarRecursos(recursos, { texto: "ANIMACION" }).map((r) => r.id)).toEqual(["gsap", "loader"]);
    expect(filtrarRecursos(recursos, { texto: "scrolltrigger" }).map((r) => r.id)).toEqual(["gsap"]);
  });

  it("con varias palabras, exige que estén todas", () => {
    expect(filtrarRecursos(recursos, { texto: "loader repetido" }).map((r) => r.id)).toEqual(["loader"]);
    expect(filtrarRecursos(recursos, { texto: "loader gsap" })).toEqual([]);
  });
});

describe("conteos", () => {
  const recursos = [
    recurso({ id: "a", tipo: "Inspiración", categoria: "Tipografía" }),
    recurso({ id: "b", tipo: "Inspiración", categoria: "Color" }),
    recurso({ id: "c", tipo: "Herramienta", categoria: "Tipografía", reels: ["X", "Y"] }),
  ];

  it("cuenta por tipo", () => {
    expect(contarPorTipo(recursos)).toEqual({ todos: 3, Inspiración: 2, Herramienta: 1 });
  });

  it("cuenta por categoría en orden alfabético", () => {
    expect(contarPorCategoria(recursos)).toEqual([
      { categoria: "Color", cantidad: 1 },
      { categoria: "Tipografía", cantidad: 2 },
    ]);
  });

  it("cuenta cuántos recursos aportó cada reel", () => {
    expect(Object.fromEntries(contarRecursosPorReel(recursos))).toEqual({ AAA: 2, X: 1, Y: 1 });
  });

  it("encuentra los recursos de un reel", () => {
    expect(recursosDeReel(recursos, "X").map((r) => r.id)).toEqual(["c"]);
  });
});

describe("textos", () => {
  it("normaliza tildes y mayúsculas", () => {
    expect(normalizarTexto("  Animación de Carga ")).toBe("animacion de carga");
  });

  it("arma slugs", () => {
    expect(slugificar("3D / WebGL")).toBe("3d-webgl");
    expect(slugificar("Inspiración")).toBe("inspiracion");
  });
});

describe("extraerCodigoReel", () => {
  it.each([
    ["https://www.instagram.com/reel/DePG1srTjBo/", "DePG1srTjBo"],
    ["https://www.instagram.com/p/DeHbX1hE_oD/", "DeHbX1hE_oD"],
    ["https://www.instagram.com/reels/DePG1srTjBo/", "DePG1srTjBo"],
    ["https://www.instagram.com/reel/DePG1srTjBo/?igsh=MWQ1ZGUxMzBkMA==", "DePG1srTjBo"],
    ["https://www.instagram.com/reel/DePG1srTjBo?srtk=abc&cplk=xyz", "DePG1srTjBo"],
    ["instagram.com/p/DeHbX1hE_oD", "DeHbX1hE_oD"],
    ["https://m.instagram.com/reel/DePG1srTjBo/", "DePG1srTjBo"],
    ["https://www.instagram.com/kevin.snippet/reel/DePG1srTjBo/", "DePG1srTjBo"],
    ["https://www.instagram.com/tv/CABCDEF123/", "CABCDEF123"],
  ])("%s → %s", (url, codigo) => {
    expect(extraerCodigoReel(url)).toBe(codigo);
  });

  it.each([
    "https://www.instagram.com/kevin.snippet/",
    "https://www.tiktok.com/@alguien/video/123",
    "no es una url",
  ])("devuelve null para %s", (url) => {
    expect(extraerCodigoReel(url)).toBeNull();
  });
});

describe("buscarReel", () => {
  const reels = [reel({ id: "DePG1srTjBo" })];

  it("encuentra un reel por URL aunque traiga otros parámetros", () => {
    expect(buscarReel(reels, "https://www.instagram.com/reels/DePG1srTjBo/?igsh=xyz")?.id).toBe(
      "DePG1srTjBo",
    );
  });

  it("encuentra un reel por código", () => {
    expect(buscarReel(reels, "DePG1srTjBo")?.id).toBe("DePG1srTjBo");
  });

  it("devuelve undefined si no está cargado", () => {
    expect(buscarReel(reels, "https://www.instagram.com/p/OTRO123/")).toBeUndefined();
  });
});

describe("recursos repetidos", () => {
  const recursos = [
    recurso({ id: "1367-globo", url: "https://www.1367studio.com" }),
    recurso({ id: "1367-hero", url: "https://1367studio.com/" }),
    recurso({ id: "gsap", url: "https://gsap.com" }),
  ];

  it("extrae el dominio sin www", () => {
    expect(dominio("https://WWW.Gsap.com/docs/v3")).toBe("gsap.com");
    expect(dominio("cualquier cosa")).toBeNull();
  });

  it("devuelve como candidatos todos los recursos del mismo sitio", () => {
    expect(
      buscarCandidatosRepetidos(recursos, "https://1367studio.com/about").map((r) => r.id),
    ).toEqual(["1367-globo", "1367-hero"]);
    expect(buscarCandidatosRepetidos(recursos, "https://lenis.dev")).toEqual([]);
  });

  it("suma un reel a un recurso sin duplicarlo ni modificar el original", () => {
    const original = recurso({ id: "gsap", reels: ["AAA"] });
    const sumado = agregarReel(original, "BBB");

    expect(sumado.reels).toEqual(["AAA", "BBB"]);
    expect(original.reels).toEqual(["AAA"]);
    expect(agregarReel(sumado, "BBB").reels).toEqual(["AAA", "BBB"]);
  });

  it("calcula el orden del próximo recurso", () => {
    expect(siguienteOrden([recurso({ id: "a", orden: 3 }), recurso({ id: "b", orden: 17 })])).toBe(18);
    expect(siguienteOrden([])).toBe(1);
  });
});

describe("validarDatos", () => {
  const reels = [reel({ id: "AAA" })];
  const recursos = [recurso({ id: "gsap", reels: ["AAA"] })];

  function errores(recursosCrudos: unknown, reelsCrudos: unknown = reels): string[] {
    const resultado = validarDatos(recursosCrudos, reelsCrudos);
    return resultado.ok ? [] : resultado.errores;
  }

  it("acepta datos válidos", () => {
    const resultado = validarDatos(recursos, reels);
    expect(resultado.ok).toBe(true);
  });

  it("rechaza un recurso que menciona un reel inexistente", () => {
    expect(errores([recurso({ id: "gsap", reels: ["ZZZ"] })])).toEqual([
      'recursos › "gsap" › reels: "ZZZ" no existe en los reels',
    ]);
  });

  it("rechaza ids repetidos", () => {
    expect(errores([recurso({ id: "gsap", orden: 1 }), recurso({ id: "gsap", orden: 2 })])).toEqual([
      'recursos › "gsap": el id está repetido',
    ]);
    expect(errores(recursos, [reel({ id: "AAA" }), reel({ id: "AAA" })])).toEqual([
      'reels › "AAA": el id está repetido',
    ]);
  });

  it("rechaza un veredicto mal escrito", () => {
    const [error] = errores([{ ...recurso({ id: "gsap" }), veredicto: "Vale la pna" }]);
    expect(error).toMatch(/^recursos › "gsap" › veredicto: /);
  });

  it("rechaza campos que no existen en el modelo", () => {
    const [error] = errores([{ ...recurso({ id: "gsap" }), veredito: "Vale la pena" }]);
    expect(error).toMatch(/^recursos › "gsap": .*veredito/);
  });

  it("rechaza un orden repetido", () => {
    expect(errores([recurso({ id: "a", orden: 1 }), recurso({ id: "b", orden: 1 })])).toEqual([
      'recursos › "b" › orden: 1 ya lo usa "a"',
    ]);
  });

  it("rechaza un reel cuya URL no corresponde a su id", () => {
    expect(errores(recursos, [reel({ id: "AAA", url: "https://www.instagram.com/reel/BBB/" })])).toEqual([
      'reels › "AAA" › url: es de otro post (BBB)',
    ]);
  });

  it("rechaza un recurso sin reels y una cuenta con @", () => {
    expect(errores([recurso({ id: "gsap", reels: [] })])).toHaveLength(1);
    expect(errores(recursos, [reel({ id: "AAA", cuenta: "@alguien" })])).toHaveLength(1);
  });

  it("acepta un reel que no aportó recursos", () => {
    const conNota = [...reels, reel({ id: "BBB", nota: "Todo repetido" })];
    expect(validarDatos(recursos, conNota).ok).toBe(true);
  });
});
