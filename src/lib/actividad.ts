/**
 * Actividades interactivas (simuladores HTML) que se muestran dentro de una píldora ActividadHTML.
 * Se aceptan rutas del propio sitio ("/actividades/…") o enlaces https.
 */
export function resolverActividad(url: string | null | undefined): string | null {
  const u = url?.trim();
  if (!u) return null;
  if (/^\/(?!\/)\S+$/.test(u)) return u;
  try {
    const p = new URL(u);
    return p.protocol === "https:" ? p.toString() : null;
  } catch {
    return null;
  }
}
