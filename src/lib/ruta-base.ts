/**
 * Ruta bajo la que se publica el LMS, p. ej. "/guanaquero" en
 * https://eic-proyectos.ucn.cl/guanaquero. Vacía cuando ocupa el dominio completo (Vercel).
 * Se define con RUTA_BASE (ver next.config.ts) y queda fija al compilar.
 *
 * <Link>, redirect() y useRouter() agregan esta ruta solos. Para todo lo demás (<a>, <img>,
 * <video>, <iframe>, fetch) hay que usar conBase(). En la base de datos las direcciones se guardan sin ella.
 */
export const RUTA_BASE = process.env.NEXT_PUBLIC_RUTA_BASE ?? "";

const esLocal = (url: string) => url.startsWith("/") && !url.startsWith("//");

export function conBase(url: string): string;
export function conBase(url: string | null | undefined): string | undefined;
export function conBase(url: string | null | undefined) {
  if (!url) return undefined;
  return RUTA_BASE && esLocal(url) ? RUTA_BASE + url : url;
}

/** Quita la ruta base de un pathname: "/guanaquero/login" → "/login". */
export function sinBase(pathname: string) {
  if (!RUTA_BASE) return pathname;
  if (pathname === RUTA_BASE) return "/";
  return pathname.startsWith(`${RUTA_BASE}/`) ? pathname.slice(RUTA_BASE.length) : pathname;
}
