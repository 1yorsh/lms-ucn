import type { DefaultSession } from "next-auth";

type Rol = "ESTUDIANTE" | "DOCENTE" | "ADMIN";

declare module "next-auth" {
  interface Session {
    user: { id: string; rol: Rol } & DefaultSession["user"];
  }
  interface User {
    rol?: Rol;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    rol?: Rol;
  }
}
