import { cn, iniciales } from "@/lib/utils";

export function Avatar({ nombre, src, className }: { nombre: string; src?: string | null; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={cn("size-9 rounded-full object-cover", className)} />;
  }
  return (
    <span className={cn("inline-flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-indigo-500 text-xs font-bold text-white", className)}>
      {iniciales(nombre)}
    </span>
  );
}
