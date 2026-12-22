import type { NextConfig } from "next";

/** Lo mínimo de webpack que usa SinModuloCero (Next no exporta estos tipos). */
type Compilacion = {
  chunkGraph: { getModuleId(m: object): string | number | null; setModuleId(m: object, id: number): void };
  hooks: { moduleIds: { tap(o: { name: string; stage: number }, fn: (modulos: Iterable<object>) => void): void } };
};
type Compilador = { hooks: { compilation: { tap(nombre: string, fn: (c: Compilacion) => void): void } } };

/**
 * Evita el error 500 "Could not find the module … in the React Client Manifest".
 * webpack numera los módulos con un hash y a veces a uno le toca el 0. Next 15 toma ese 0 como
 * "sin número" y no registra el componente, así que su página falla en producción (pasó con /login
 * el 22-12-2026). Aquí el módulo 0 recibe otro número libre.
 */
class SinModuloCero {
  apply(compilador: Compilador) {
    compilador.hooks.compilation.tap("SinModuloCero", (c) => {
      c.hooks.moduleIds.tap({ name: "SinModuloCero", stage: 1000 }, (modulos) => {
        const lista = [...modulos];
        const usados = new Set(lista.map((m) => String(c.chunkGraph.getModuleId(m))));
        const cero = lista.find((m) => c.chunkGraph.getModuleId(m) === 0);
        if (!cero) return;
        let libre = 1_000_000;
        while (usados.has(String(libre))) libre++;
        c.chunkGraph.setModuleId(cero, libre);
      });
    });
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  webpack(config) {
    config.plugins.push(new SinModuloCero());
    return config;
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
