import { SelloUCN } from "./marca-ucn";

/** Logo de la aplicación: el sello de la Universidad Católica del Norte. */
export function Logo({ className, priority }: { className?: string; priority?: boolean }) {
  return <SelloUCN className={className} priority={priority} />;
}
