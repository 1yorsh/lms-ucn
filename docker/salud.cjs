// Revisión de salud del contenedor: la página de ingreso debe responder.
const base = (process.env.RUTA_BASE ?? "").replace(/^\/+|\/+$/g, "");
fetch(`http://127.0.0.1:${process.env.PORT ?? 3000}${base && `/${base}`}/login`, { redirect: "manual" })
  .then((r) => process.exit(r.status === 200 ? 0 : 1))
  .catch(() => process.exit(1));
