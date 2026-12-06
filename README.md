# Tamiz

Recursos de diseño filtrados, para diseñar mejor: webs, galerías y librerías que aparecen en reels de Instagram, cada una con un veredicto (vale la pena / con reservas / no vale la pena), el motivo, de qué reels salió y dónde usarla.

Next.js 16 + TypeScript + Zod + Tailwind. Los datos están en `data/*.json` y el sitio se genera estático.

```
npm install
npm run dev       # http://localhost:3000
npm run validar   # valida los datos
npm test
npm run build
```

Requiere Node 24 (ver `.nvmrc`).

La arquitectura, el modelo de datos y el paso a paso para cargar un reel nuevo están en [CLAUDE.md](CLAUDE.md).
