import { z } from "zod";

/** Estructura exacta de datos_json heredada del prototipo Power Apps. */
export const preguntaSchema = z.object({
  num: z.coerce.number().int().positive(),
  preg: z.string().trim().min(1, "El enunciado es obligatorio"),
  opA: z.string().trim().min(1, "La opción A es obligatoria"),
  opB: z.string().trim().min(1, "La opción B es obligatoria"),
  opC: z.string().trim().min(1, "La opción C es obligatoria"),
  ok: z.enum(["A", "B", "C"]),
  fb: z.string().trim().default(""),
});

export const quizSchema = z.array(preguntaSchema);

export type Pregunta = z.infer<typeof preguntaSchema>;
export type Opcion = "A" | "B" | "C";

/** Versión pública que viaja al navegador: sin respuesta correcta ni feedback. */
export type PreguntaPublica = Omit<Pregunta, "ok" | "fb">;

/** Lee datos_json de forma tolerante (acepta string JSON o arreglo). Devuelve [] si es inválido. */
export function parseQuiz(raw: unknown): Pregunta[] {
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  const parsed = quizSchema.safeParse(value);
  if (!parsed.success) return [];
  return [...parsed.data].sort((a, b) => a.num - b.num);
}

export function toPublic(preguntas: Pregunta[]): PreguntaPublica[] {
  return preguntas.map(({ num, preg, opA, opB, opC }) => ({ num, preg, opA, opB, opC }));
}

/** Calcula la nota (0–100) a partir de las respuestas del estudiante. */
export function calificar(preguntas: Pregunta[], respuestas: Record<number, Opcion>) {
  const aciertos = preguntas.filter((p) => respuestas[p.num] === p.ok).length;
  const nota = preguntas.length ? Math.round((aciertos / preguntas.length) * 100) : 0;
  return { aciertos, total: preguntas.length, nota };
}
