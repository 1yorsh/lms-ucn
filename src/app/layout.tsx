import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: { default: "LMS Gestión de Capital Humano", template: "%s · LMS GCH" },
  description: "Plataforma de aprendizaje de los módulos de Gestión de Capital Humano.",
};

export const viewport: Viewport = { themeColor: "#0056D2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-full bg-canvas font-sans text-ink">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
