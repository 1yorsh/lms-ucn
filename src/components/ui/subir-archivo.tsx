"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { upload } from "@vercel/blob/client";
import { Button, type ButtonProps } from "./button";
import { accesoEntregas } from "@/server/actions/entregas";
import { nombreSeguro, formatoBytes, prefijoContenido, prefijoEntrega, PREFIJO_TUTORIALES, type DestinoSubida } from "@/lib/archivos";

export interface ArchivoSubido {
  url: string;
  nombre: string;
  bytes: number;
  tipo: string | null;
}

/** Traduce los errores de Vercel Blob a mensajes que entiende el usuario. */
function mensajeError(e: unknown, max: number) {
  const m = e instanceof Error ? e.message : String(e);
  if (/content type/i.test(m)) return "Ese tipo de archivo no está permitido aquí.";
  if (/too large|exceeded|maximum/i.test(m)) return `El archivo supera el máximo de ${formatoBytes(max)}.`;
  if (/Vercel Blob|almacenamiento/i.test(m) && /conectar|token|store/i.test(m)) return "Falta conectar el almacenamiento de archivos (Vercel Blob) al proyecto.";
  return m.replace(/^Vercel Blob:\s*/, "") || "No se pudo subir el archivo.";
}

export function carpetaDestino(destino: DestinoSubida, usuarioId?: string) {
  if (destino.tipo === "contenido") return `${prefijoContenido(destino.cursoId)}${destino.video ? "videos" : "archivos"}/`;
  if (destino.tipo === "tutorial") return PREFIJO_TUTORIALES;
  return prefijoEntrega(destino.itemId, usuarioId ?? "");
}

/**
 * Botón que abre el selector de archivos y sube directo a Vercel Blob mostrando el avance.
 * `usuarioId` sólo se usa en las entregas (carpeta propia del estudiante).
 */
export function BotonSubir({
  destino, usuarioId, accept, max, onElegido, onSubido, onError, children = "Subir archivo", ...boton
}: {
  destino: DestinoSubida;
  usuarioId?: string;
  accept: string;
  max: number;
  /** Se llama con el archivo elegido, justo antes de subirlo. */
  onElegido?: (f: File) => void;
  onSubido: (a: ArchivoSubido) => void | Promise<void>;
  onError: (msg: string) => void;
  children?: React.ReactNode;
} & Omit<ButtonProps, "onClick" | "onError" | "type">) {
  const input = useRef<HTMLInputElement>(null);
  const [avance, setAvance] = useState<number | null>(null);

  const elegir = async (file: File | undefined) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    if (file.size > max) return onError(`El archivo pesa ${formatoBytes(file.size)} y el máximo es ${formatoBytes(max)}.`);
    onElegido?.(file);
    const carpeta = carpetaDestino(destino, usuarioId);
    let activa = true; // el último aviso de avance puede llegar cuando la subida ya terminó
    setAvance(0);
    try {
      // Las entregas de estudiantes son privadas: sólo las abren su autor y el docente.
      const access = destino.tipo === "entrega" ? await accesoEntregas() : "public";
      const blob = await upload(carpeta + nombreSeguro(file.name), file, {
        access,
        handleUploadUrl: "/api/subir",
        clientPayload: JSON.stringify(destino),
        multipart: file.size > 20 * 1024 * 1024,
        onUploadProgress: (p) => activa && setAvance(Math.round(p.percentage)),
      });
      await onSubido({ url: blob.url, nombre: file.name, bytes: file.size, tipo: file.type || null });
    } catch (e) {
      onError(mensajeError(e, max));
    } finally {
      activa = false;
      setAvance(null);
    }
  };

  return (
    <>
      <input ref={input} type="file" accept={accept} className="hidden" onChange={(e) => elegir(e.target.files?.[0])} />
      <Button type="button" variant="secondary" {...boton} disabled={boton.disabled || avance !== null} onClick={() => input.current?.click()}>
        <Upload className="size-4" />
        {avance !== null ? `Subiendo… ${avance} %` : children}
      </Button>
    </>
  );
}
