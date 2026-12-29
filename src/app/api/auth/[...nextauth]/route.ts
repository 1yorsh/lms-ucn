import { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { conBase, sinBase } from "@/lib/ruta-base";

/** Next entrega aquí la dirección sin la ruta base, y Auth.js la necesita completa para reconocer la acción. */
const conRuta = (handler: (req: NextRequest) => Promise<Response>) => (req: NextRequest) => {
  const url = new URL(req.url);
  const pathname = conBase(sinBase(url.pathname));
  if (pathname === url.pathname) return handler(req);
  url.pathname = pathname;
  return handler(new NextRequest(url, req));
};

export const GET = conRuta(handlers.GET);
export const POST = conRuta(handlers.POST);
