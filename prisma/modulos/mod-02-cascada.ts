import type { ItemExtraDef } from "./tipos";

/**
 * MOD-02 ya existe (Clases 4 y 6). Para el desafío en cascada se agrega al final de su
 * lección de desafío (Árbol de Problemas) un cuestionario que combina los Módulos 1 y 2
 * sobre el mismo caso de la Facultad.
 */
export const MOD_02_CASCADA: ItemExtraDef = {
  codigoModulo: "MOD-02",
  item: {
    tipo: "ActividadHTML",
    title: "4.6 Desafío integrador: Módulos 1 y 2 (Caso Facultad)",
    duracion: 8,
    html: `<p>Este desafío combina lo que aprendiste en el <strong>Módulo 1</strong> (rol del gestor, organizaciones y personas) con el <strong>Módulo 2</strong> (diagnóstico, Matriz de Vester y Árbol de Problemas), usando el caso <em>"El desafío de enseñar en tiempos digitales"</em>.</p>
<p>Recuerda: en la Matriz de Vester el problema crítico fue <strong>P5 · Metodologías tradicionales poco efectivas</strong> (influye 22, depende 22), y las líneas divisorias del mapa quedaron en 14,08 para ambos ejes.</p>`,
    quiz: [
      { num: 1, preg: "Quien conduce el diagnóstico de la Facultad levanta información con encuestas y entrevistas para entender la situación antes de proponer cambios. Según Ulrich, ¿qué rol prepara con ese trabajo?", opA: "Agente de cambio", opB: "Experto en administración y gestión", opC: "Líder de efectividad y socio de los trabajadores", ok: "A", fb: "El diagnóstico es el punto de partida para gestionar el cambio y el aprendizaje de los equipos: prepara el rol de agente de cambio." },
      { num: 2, preg: "\"Uso excesivo del celular en clases\" (P2) influye 20 y depende 8. Con las líneas divisorias del caso (14,08), ¿en qué cuadrante queda y qué lugar ocupa en el árbol?", opA: "Activo o motriz: es una causa (raíz) del problema central", opB: "Crítico: es el problema central", opC: "Pasivo o dependiente: es un efecto (rama)", ok: "A", fb: "Influye 20 > 14,08 y depende 8 < 14,08: alta influencia y baja dependencia. Es una variable motriz, por eso aparece entre las causas del árbol." },
      { num: 3, preg: "Según el modelo de Jerry Porras, la \"escasa articulación entre políticas institucionales y prácticas docentes\" pertenece principalmente a…", opA: "El entorno físico", opB: "La tecnología del trabajo", opC: "El funcionamiento organizacional", ok: "C", fb: "Las políticas, los procesos formales y la coordinación institucional son parte del funcionamiento organizacional." },
      { num: 4, preg: "La \"sobrecarga docente\" aparece como efecto en el árbol. En la conducta organizacional, ¿qué resultado sobre las personas es esperable si no se aborda?", opA: "Mayor ausentismo, menor satisfacción y riesgo de rotación", opB: "Mayor productividad por el esfuerzo extra", opC: "Ningún efecto, porque es un problema técnico", ok: "A", fb: "La sobrecarga deteriora la satisfacción y se traduce en ausentismo, rotación y menor productividad." },
      { num: 5, preg: "El consejo de Facultad concluye que el verdadero desafío es construir un ambiente de aprendizaje compartido y no solo introducir tecnología. Desde la Quinta Disciplina, ¿qué disciplina conviene fortalecer primero entre los docentes divididos?", opA: "Dominio personal de cada profesor por separado", opB: "Visión compartida y aprendizaje en equipo", opC: "Ninguna: basta con más capacitaciones técnicas", ok: "B", fb: "Las divisiones internas se abordan construyendo una visión común y aprendiendo juntos, no de forma aislada." },
      { num: 6, preg: "¿Cuál es la mejor redacción del problema central para el árbol, coherente con las reglas del Módulo 2?", opA: "Falta de capacitación docente en herramientas digitales", opB: "Necesidad de nuevas metodologías", opC: "Metodologías de enseñanza poco efectivas para las nuevas generaciones", ok: "C", fb: "El problema central se redacta como una situación negativa existente, sin \"falta de\" ni \"necesidad de\", que serían soluciones encubiertas." },
    ],
  },
};
