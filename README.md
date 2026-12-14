# Country Market

El mercado y los profesionales de tu barrio: Market gratuito entre vecinos + Bien Hecho (profesionales del hogar con comisión por trabajo confirmado).

- **Web**: `public/` (página única, sin build). Se publica en Cloudflare Workers (archivos estáticos, plan gratis) desde la rama `main` con `wrangler.jsonc`.
- **Base de datos**: Supabase (tablas con prefijo `cm_`). Esquema en `supabase/schema.sql`.
- **Código fuente**: `src/` (`app.js`, `base.css`, `extra.css`); `index.html` se arma uniéndolos.
- **Modo prueba**: agregá `?demo=1` a la dirección para ver la app con usuarios de ejemplo.
