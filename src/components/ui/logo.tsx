import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand ring-1 ring-brand/15", className)}>
      <GraduationCap className="size-5" aria-hidden />
    </span>
  );
}
