/**
 * Lee la duración de un video elegido en el navegador y saca una portada del segundo 1,5.
 * Si el navegador no puede leerlo, devuelve lo que alcanzó a obtener.
 */
export async function capturarVideo(file: File): Promise<{ duracionSeg: number; portada: File | null }> {
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  let duracionSeg = 0;
  try {
    const cargado = evento(v, "loadeddata");
    v.src = url;
    await cargado;
    if (Number.isFinite(v.duration)) duracionSeg = Math.round(v.duration);
    const listo = evento(v, "seeked");
    v.currentTime = Math.min(1.5, (v.duration || 0) / 2);
    await listo;
    const lienzo = document.createElement("canvas");
    lienzo.width = 1280;
    lienzo.height = Math.round((1280 * v.videoHeight) / v.videoWidth);
    lienzo.getContext("2d")!.drawImage(v, 0, 0, lienzo.width, lienzo.height);
    const blob = await new Promise<Blob | null>((r) => lienzo.toBlob(r, "image/jpeg", 0.85));
    return { duracionSeg, portada: blob && new File([blob], "portada.jpg", { type: "image/jpeg" }) };
  } catch {
    return { duracionSeg, portada: null };
  } finally {
    v.removeAttribute("src");
    URL.revokeObjectURL(url);
  }
}

function evento(v: HTMLVideoElement, nombre: string, limite = 15_000) {
  return new Promise<void>((ok, mal) => {
    const t = setTimeout(() => mal(new Error("tiempo agotado")), limite);
    v.addEventListener(nombre, () => { clearTimeout(t); ok(); }, { once: true });
    v.addEventListener("error", () => { clearTimeout(t); mal(new Error("video ilegible")); }, { once: true });
  });
}
