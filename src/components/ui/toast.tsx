"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Lock, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "info" | "success" | "error" | "lock";
interface Toast { id: number; tone: Tone; text: string }

const ToastCtx = createContext<(text: string, tone?: Tone) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

const ICON = { info: Info, success: CheckCircle2, error: AlertTriangle, lock: Lock };
const STYLE: Record<Tone, string> = {
  info: "border-brand/20 bg-white text-ink",
  success: "border-success/30 bg-success-soft text-green-900",
  error: "border-danger/30 bg-danger-soft text-red-900",
  lock: "border-warning/40 bg-warning-soft text-amber-900",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const remove = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));
  const push = useCallback((text: string, tone: Tone = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, tone, text }]);
    setTimeout(() => remove(id), 4500);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => {
          const Icon = ICON[t.tone];
          return (
            <div key={t.id} className={cn("pointer-events-auto flex max-w-lg animate-slide-up items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg", STYLE[t.tone])}>
              <Icon className="mt-0.5 size-4 shrink-0" />
              <span className="flex-1">{t.text}</span>
              <button onClick={() => remove(t.id)} className="opacity-60 hover:opacity-100" aria-label="Cerrar aviso">
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
