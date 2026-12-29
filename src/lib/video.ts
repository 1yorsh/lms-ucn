import { conBase } from "./ruta-base";

/** Ruta absoluta dentro del mismo sitio ("/videos/x.mp4"), sin permitir "//otro-dominio". */
export const esRutaLocal = (url: string) => /^\/(?!\/)\S+$/.test(url.trim());

export type FuenteVideo =
  | { tipo: "youtube"; embedUrl: string }
  | { tipo: "vimeo"; embedUrl: string }
  | { tipo: "archivo"; src: string }
  | { tipo: "invalido" };

/** Detecta automáticamente YouTube / Vimeo / archivo directo (.mp4, .webm...). */
export function resolverVideo(url: string | null | undefined): FuenteVideo {
  if (!url) return { tipo: "invalido" };
  // Archivo servido por la propia plataforma (carpeta public/), p. ej. "/videos/capi/01.mp4".
  if (esRutaLocal(url)) return { tipo: "archivo", src: conBase(url.trim()) };
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return { tipo: "invalido" };
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return { tipo: "invalido" };

  const host = u.hostname.replace(/^www\.|^m\./, "");
  let ytId: string | null = null;
  if (host === "youtu.be") ytId = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") ytId = u.searchParams.get("v");
    else {
      const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([^/?]+)/);
      if (m) ytId = m[2];
    }
  }
  if (ytId && /^[\w-]{6,20}$/.test(ytId)) {
    const start = u.searchParams.get("t") ?? u.searchParams.get("start");
    const qs = new URLSearchParams({ rel: "0", modestbranding: "1" });
    if (start) qs.set("start", String(parseInt(start, 10) || 0));
    return { tipo: "youtube", embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?${qs}` };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = u.pathname.match(/(\d{6,})/)?.[1];
    if (id) return { tipo: "vimeo", embedUrl: `https://player.vimeo.com/video/${id}` };
  }

  return { tipo: "archivo", src: u.toString() };
}
