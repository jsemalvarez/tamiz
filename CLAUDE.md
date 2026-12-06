@AGENTS.md

# Tamiz

**Recursos de diseño filtrados, para diseñar mejor.**

En Instagram circulan reels y carruseles que muestran recursos de diseño (webs para inspirarse, galerías, librerías, componentes). Tamiz los junta **con un filtro**: cada recurso tiene un veredicto (Vale la pena / Con reservas / No vale la pena) con su motivo, de qué reels salió y en qué proyectos del usuario encaja.

No hay login ni admin: el usuario le pasa reels a Claude, Claude los analiza y edita `data/*.json`. El sitio es de solo lectura. **Un commit = un cambio en los datos.**

## Comandos

```
npm run dev       # servidor de desarrollo (http://localhost:3000)
npm run validar   # valida data/*.json sin compilar (usar siempre después de tocar datos)
npm test          # tests de reglas, repositorio y datos reales
npm run lint
npm run build     # build estático; falla si los datos no son válidos
```

Node 24 (`.nvmrc`). En la PC del usuario Node se maneja con nvm-windows, y `nvm use` lo corre el usuario como administrador, no Claude.

## Arquitectura

```
data/recursos.json, data/reels.json   ← los datos (los edita Claude)
src/
  domain/
    recurso.ts      ← esquemas Zod y tipos: Recurso, Reel, Tipo, Veredicto
    reglas.ts       ← lógica pura: orden, filtros, búsqueda, conteos, Instagram, repetidos, validación
  repositorio/
    repositorio.ts  ← interfaz async: getRecursos, getReels, getRecurso, getReel, getRecursosPorReel
    json/           ← implementación que lee y valida data/*.json
    index.ts        ← implementación activa + caché ("use cache"); las páginas importan de acá
  lib/              ← filtros ↔ URL, formato de fechas, tema claro/oscuro
  components/       ← fichas, listado con filtros, navegación…
  app/              ← páginas
scripts/validar.ts  ← npm run validar
```

Reglas:

- `domain/` no importa nada de `repositorio/`, de `app/` ni de Next.
- Las páginas no saben que existe un JSON: solo usan `repositorio` de `@/repositorio`.
- Pasar a Firestore = escribir `repositorio/firestore/repositorio-firestore.ts` con la misma interfaz y cambiar la línea `activo` de `repositorio/index.ts`.
- La validación vive en el dominio (`validarDatos`, `validarIntegridad`), así la reusan el repositorio JSON, el script, los tests y, más adelante, el admin.

Next.js 16 con **Cache Components**: las funciones de `repositorio/index.ts` están cacheadas con `"use cache"` + `cacheLife("max")` + `cacheTag("datos")`, así que todo sale estático en el build. Las páginas con `[id]` leen `params` **dentro** de un `<Suspense>` (si no, Next avisa que la navegación no es instantánea). Los filtros del listado se aplican en el navegador y se guardan en la URL (`?tipo=herramienta&categoria=3d-webgl&q=scroll&descartados=1`).

## Modelo de datos

**Reel** (`data/reels.json`)

| Campo | |
|---|---|
| `id` | Código del post de Instagram, p. ej. `DePG1srTjBo` |
| `url` | Link al post **sin parámetros**: `https://www.instagram.com/reel/<id>/` (o `/p/<id>/` si es carrusel) |
| `cuenta` | Sin @ |
| `titulo` | Título o tema del reel |
| `fecha` | Publicación, `AAAA-MM-DD` |
| `nota` | Opcional. Para reels que no aportaron nada nuevo: "Todo repetido", "Nada útil"… |

**Recurso** (`data/recursos.json`)

| Campo | |
|---|---|
| `id` | Slug único. Herramientas: el nombre (`gsap`). Inspiración: sitio + técnica (`1367-globo-3d`) |
| `orden` | Orden de carga: el siguiente número libre |
| `tipo` | `"Inspiración"` (web de la que copiar técnicas) o `"Herramienta"` (sitio o librería de donde sacar recursos) |
| `categoria` | Texto libre. Reusar las que ya existen si encajan ("Tipografía", "3D / WebGL", "Galería de landings"…) |
| `titulo` | Corto y descriptivo |
| `sitio`, `url` | Dominio a mostrar y link |
| `queHace` | Qué hace o qué ofrece, concreto |
| `herramientas` | Inspiración: tecnologías detectadas. Herramienta: formatos que ofrece |
| `comoReplicar` | Inspiración: cómo replicarlo en Next.js. Herramienta: cómo usarlo |
| `encaja` | En qué proyectos del usuario sirve |
| `precio` | Opcional, normalmente solo en Herramientas. No inventar |
| `veredicto` | `"Vale la pena"`, `"Con reservas"` o `"No vale la pena"` |
| `motivo` | Por qué ese veredicto |
| `reels` | IDs de los reels donde apareció. Su largo es el "visto en N reels" |

El build y `npm run validar` fallan si: falta o sobra un campo, un veredicto o tipo está mal escrito, hay IDs u `orden` repetidos, un recurso menciona un reel que no existe, o la URL de un reel no corresponde a su `id`.

## Reglas de negocio (`domain/reglas.ts`, con tests)

1. **Orden por defecto:** veredicto (Vale la pena → Con reservas → No vale la pena), después cantidad de reels (más primero), después `orden`.
2. **Los "No vale la pena" se ocultan por defecto**; "Mostrar descartados" los muestra. Se guardan igual, para saber que ya se descartaron.
3. **Un reel se identifica por el código del post**, no por la URL: `?igsh=`, `?srtk=`, `?cplk=` cambian cada vez que se comparte. `extraerCodigoReel` entiende `/p/`, `/reel/`, `/reels/`, `/tv/` y URLs con usuario.
4. **No duplicar recursos:** si un reel trae un recurso que ya existe, se agrega el ID del reel a `reels` de ese recurso.

## Cómo cargar un reel nuevo

1. **Extraer el código** del post de la URL que pasa el usuario (lo que sigue a `/reel/`, `/p/` o `/reels/`, sin parámetros).
2. **Chequear si ya está** en `data/reels.json`. Si está, frenar: avisarle al usuario que ya se analizó (fecha, cuenta) y qué recursos aportó.
3. **Ver qué recursos muestra el reel.** Instagram pide login, así que pedirle al usuario capturas o la lista de sitios si no vienen con el link. Entrar a cada sitio para confirmar qué hace, con qué está hecho y cuánto cuesta.
4. **Por cada recurso, buscar si ya existe**: mismo dominio (`buscarCandidatosRepetidos`) o mismo nombre. Ojo: un sitio puede tener varios recursos distintos (1367studio.com tiene dos técnicas).
   - **Si ya existe:** sumar el ID del reel a su `reels` (sin duplicarlo). Si el reel aporta algo nuevo, actualizar el texto.
   - **Si es nuevo:** crearlo con todos los campos y `orden` = el mayor `orden` + 1.
5. **Agregar el reel** a `data/reels.json`, aunque no haya aportado nada nuevo (en ese caso, con `nota`): así la próxima vez figura como analizado.
6. **Validar:** `npm run validar` y `npm test`.
7. **Commit**, uno por reel: `datos: reel <código> de @<cuenta> (N nuevos, M repetidos)`.
8. **Contarle al usuario** qué entró nuevo, qué estaba repetido y qué se descartó.

### Criterios para el veredicto

- **Vale la pena:** gratis o barato, se replica o se usa con poco esfuerzo, y sirve directo en algún proyecto.
- **Con reservas:** sirve en casos puntuales o tiene un costo (pesa en celulares, pone una barrera antes del contenido, necesita assets a medida, se superpone con otro recurso). El motivo dice en qué caso sí.
- **No vale la pena:** caro sin alternativa, abandonado, más efecto que utilidad, o peor que otro que ya está. Se carga igual.

El `motivo` es concreto (costo, esfuerzo, dónde aplica), de una a tres frases.

### Estilo de los textos

Castellano rioplatense con voseo ("necesitás", "podés"), frases cortas, sin marketing. Describir lo que se ve o lo que ofrece; no inventar precios ni tecnologías: si algo no se pudo confirmar, decirlo ("probable").

### Proyectos del usuario (para `encaja`)

Origen MdP (web y portfolio), Lingua Campus (plataforma para institutos: landing, altas de alumnos, precios), Paseos con Peques (agenda de salidas para chicos en Mar del Plata), Tecvol (portal de clientes), el juego de Marola, un panel IoT y la rotisería (pedidos). Si aparece un proyecto nuevo, preguntar y sumarlo acá.

## Más adelante: Firestore + admin

- Colecciones `recursos` y `reels`, con el `id` como ID del documento; `reels: string[]` queda igual.
- `getRecursosPorReel` → consulta `array-contains`.
- El admin valida con `validarDatos` / `validarIntegridad` antes de guardar y después llama a `revalidateTag(ETIQUETA_DATOS)` (exportada de `repositorio/index.ts`).
