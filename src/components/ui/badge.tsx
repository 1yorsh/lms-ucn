import { cn } from "@/lib/utils";

type Tone = "brand" | "success" | "warning" | "danger" | "neutral";
const TONES: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand",
  success: "bg-success-soft text-green-800",
  warning: "bg-warning-soft text-amber-800",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-slate-100 text-slate-600",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap", TONES[tone], className)}>
      {children}
    </span>
  );
}

export function EstadoBadge({ estado, className }: { estado: "Borrador" | "Publicado"; className?: string }) {
  return (
    <Badge tone={estado === "Publicado" ? "success" : "warning"} className={className}>
      {estado}
    </Badge>
  );
}
