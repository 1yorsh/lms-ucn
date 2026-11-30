import { MOD_01 } from "./mod-01";
import { MOD_02_CASCADA } from "./mod-02-cascada";
import { MOD_03 } from "./mod-03";
import { MOD_04 } from "./mod-04";

export const MODULOS = [MOD_01, MOD_03, MOD_04];
export const ITEMS_EXTRA = [MOD_02_CASCADA];
/** Orden final del curso por código (el MOD-02 ya existe y solo se reubica). */
export const ORDEN_CURSO: Record<string, number> = { "MOD-01": 1, "MOD-02": 2, "MOD-03": 3, "MOD-04": 4 };
