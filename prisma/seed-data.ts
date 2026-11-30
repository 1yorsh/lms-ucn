/**
 * Contenido de ejemplo para completar los marcadores del export de SharePoint
 * ([PEGAR_URL_VIDEO...], [PEGAR_CODIGO_HTML...], [OPCIONAL_JSON...]).
 * Se asocia a cada píldora por su prefijo numérico ("1.1", "2.4", ...).
 * El docente puede reemplazar todo desde el Constructor de Módulos.
 */
import type { Pregunta } from "../src/lib/quiz";

// Vídeo de muestra CC0 (MDN). Reemplazar por las cápsulas reales (.mp4 o YouTube).
export const VIDEO_DEMO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export const MODULO_SIGUIENTE = {
  title: "Diagnóstico de la Solución",
  descripcion:
    "Transformar la jerarquía de objetivos en alternativas de intervención y evaluar su viabilidad para la Gestión de Capital Humano.",
  lecciones: [
    {
      subgrupo: "Parte A: De objetivos a alternativas",
      title: "Lección 1: Análisis de alternativas de intervención",
      objetivo: "Identificar y comparar alternativas de solución a partir de la jerarquía de objetivos.",
      items: [
        { title: "1.1 Cápsula: De la jerarquía de objetivos a las alternativas", tipo: "Video" as const, duracion: 4 },
        { title: "1.2 Lectura: Criterios de viabilidad técnica, económica y social", tipo: "Lectura" as const, duracion: 3 },
      ],
    },
  ],
};

export const CONTENIDO: Record<string, { html?: string; quiz?: Pregunta[] }> = {
  // ---------- Lección 1 ----------
  "1.1": {
    html: `<p>En esta cápsula revisamos el tránsito desde la visión de las personas como <strong>recurso</strong> (un costo que se administra) hacia la de <strong>capital humano</strong> (un activo que crea valor y se desarrolla).</p>
<p>Verás por qué el <strong>diagnóstico organizacional</strong> es el punto de partida de toda intervención en Gestión de Capital Humano: sin una lectura rigurosa de la situación actual, las soluciones tienden a atacar síntomas y no causas.</p>`,
  },
  "1.2": {
    html: `<h2>Los 4 principios éticos del diagnóstico organizacional</h2>
<p>Un diagnóstico trabaja con información sensible sobre personas y equipos. Estos principios protegen a los participantes y la validez de los resultados.</p>
<ol>
<li><strong>Confidencialidad.</strong> La información individual no se expone. Los resultados se reportan de forma agregada y sin permitir identificar a nadie.</li>
<li><strong>Consentimiento informado.</strong> Las personas saben para qué se recogen los datos, cómo se usarán y pueden decidir participar.</li>
<li><strong>Objetividad e imparcialidad.</strong> Se contrastan fuentes (entrevistas, encuestas, indicadores) y se evita confirmar ideas previas de la jefatura.</li>
<li><strong>Devolución y beneficio.</strong> Los resultados vuelven a la organización y a quienes participaron, y se usan para mejorar, no para sancionar.</li>
</ol>
<blockquote>Regla práctica: si un dato podría perjudicar a quien lo entregó, no debe aparecer en el informe de forma identificable.</blockquote>`,
  },
  "1.3": {
    html: `<h2>Mapa de las 12 variables clave del análisis organizacional</h2>
<p>Usa este mapa para clasificar los síntomas que detectes. Cada variable agrupa fenómenos que impactan directamente a las personas.</p>
<table>
<thead><tr><th>Dimensión</th><th>Variables</th></tr></thead>
<tbody>
<tr><td><strong>Estratégica</strong></td><td>1. Estrategia y objetivos · 2. Estructura organizacional · 3. Entorno (legal, mercado, territorio)</td></tr>
<tr><td><strong>Cultural</strong></td><td>4. Cultura · 5. Clima laboral · 6. Liderazgo</td></tr>
<tr><td><strong>Operativa</strong></td><td>7. Procesos y procedimientos · 8. Tecnología · 9. Comunicación interna</td></tr>
<tr><td><strong>Personas</strong></td><td>10. Competencias y capacitación · 11. Evaluación del desempeño · 12. Remuneraciones y beneficios</td></tr>
</tbody>
</table>
<p>Un mismo síntoma puede tocar más de una variable: identifica la <strong>más directa</strong> y anota las relacionadas.</p>`,
  },
  "1.4": {
    html: `<p>Lee cada síntoma observado en una organización y clasifícalo en la variable clave que mejor lo explica.</p>`,
    quiz: [
      { num: 1, preg: "Los colaboradores reciben instrucciones contradictorias de dos jefaturas distintas y no saben a quién reportar.", opA: "Estructura organizacional", opB: "Remuneraciones y beneficios", opC: "Tecnología", ok: "A", fb: "Líneas de mando duplicadas o difusas son un síntoma típico de la estructura organizacional." },
      { num: 2, preg: "Hay alta rotación durante el primer año y la encuesta interna muestra baja satisfacción con el ambiente de trabajo.", opA: "Procesos y procedimientos", opB: "Clima laboral", opC: "Entorno", ok: "B", fb: "La percepción de las personas sobre su ambiente de trabajo corresponde al clima laboral." },
      { num: 3, preg: "El personal administrativo no sabe utilizar el nuevo sistema de registro académico.", opA: "Liderazgo", opB: "Cultura", opC: "Competencias y capacitación", ok: "C", fb: "Es una brecha de conocimientos y habilidades: se aborda desde competencias y capacitación." },
    ],
  },
  // ---------- Lección 2 ----------
  "2.1": {
    html: `<p>Revisamos dos modelos de diagnóstico estratégico: el <strong>análisis FODA</strong> (fortalezas, oportunidades, debilidades y amenazas) y el <strong>modelo 7S de McKinsey</strong>, que evalúa la coherencia entre estrategia, estructura, sistemas, estilo, personal, habilidades y valores compartidos.</p>`,
  },
  "2.2": {
    html: `<p>Conocerás el <strong>Balanced Scorecard</strong> como herramienta para traducir la estrategia en indicadores desde cuatro perspectivas, y la <strong>Matriz de Vester</strong> como técnica para descubrir relaciones de causalidad entre problemas.</p>`,
  },
  "2.3": {
    html: `<h2>Tabla comparativa de modelos de diagnóstico</h2>
<table>
<thead><tr><th>Modelo</th><th>¿Qué analiza?</th><th>Ventajas</th><th>Limitaciones</th><th>Aporte a la causa raíz</th></tr></thead>
<tbody>
<tr><td><strong>FODA</strong></td><td>Factores internos y externos</td><td>Simple, rápido y participativo</td><td>Descriptivo; no jerarquiza</td><td>Bajo</td></tr>
<tr><td><strong>7S de McKinsey</strong></td><td>Coherencia entre 7 elementos organizacionales</td><td>Visión sistémica, integra lo "blando"</td><td>Cualitativo y dependiente del analista</td><td>Medio</td></tr>
<tr><td><strong>Balanced Scorecard</strong></td><td>Estrategia traducida en indicadores (4 perspectivas)</td><td>Medible y orientado a la gestión</td><td>Requiere datos y madurez</td><td>Medio</td></tr>
<tr><td><strong>Matriz de Vester</strong></td><td>Relaciones causa-efecto entre problemas</td><td>Prioriza y revela problemas críticos</td><td>Laboriosa con muchos problemas</td><td>Alto</td></tr>
</tbody>
</table>
<blockquote>Combina modelos: FODA o 7S para levantar problemas, Vester para encontrar cuál conviene atacar primero.</blockquote>`,
  },
  "2.4": {
    html: `<p>Para cada situación, elige el modelo de diagnóstico más adecuado.</p>`,
    quiz: [
      { num: 1, preg: "La dirección necesita, en una sola sesión, un panorama de factores internos y externos para iniciar la planificación anual.", opA: "FODA", opB: "Matriz de Vester", opC: "Balanced Scorecard", ok: "A", fb: "FODA es rápido, participativo y cubre lo interno y lo externo: ideal para un primer panorama." },
      { num: 2, preg: "Se sospecha que la estrategia nueva no está alineada con la estructura, los sistemas y los valores compartidos.", opA: "FODA", opB: "7S de McKinsey", opC: "Matriz de Vester", ok: "B", fb: "El modelo 7S evalúa precisamente la coherencia entre esos elementos." },
      { num: 3, preg: "Tienes 13 problemas identificados y debes descubrir cuáles causan a los demás para priorizar.", opA: "Balanced Scorecard", opB: "7S de McKinsey", opC: "Matriz de Vester", ok: "C", fb: "La Matriz de Vester cruza los problemas entre sí para medir influencia y dependencia." },
    ],
  },
  // ---------- Lección 3 ----------
  "3.1": {
    html: `<p>Partimos de una lluvia de ideas sobre el <strong>Caso Facultad</strong> (enseñanza en tiempos digitales) y la depuramos hasta obtener 13 problemas redactados de forma simple, sin causas ni soluciones incluidas.</p>`,
  },
  "3.2": {
    html: `<p>Calculamos la influencia (suma de filas) y la dependencia (suma de columnas) de cada problema, y trazamos las líneas divisorias en <strong>X = 14,08</strong> e <strong>Y = 14,08</strong> para ubicar los problemas en los cuatro cuadrantes.</p>`,
  },
  "3.3": {
    html: `<h2>Guía rápida de los 4 cuadrantes de Vester</h2>
<table>
<thead><tr><th>Cuadrante</th><th>Influencia</th><th>Dependencia</th><th>Interpretación</th></tr></thead>
<tbody>
<tr><td><strong>Críticos</strong></td><td>Alta</td><td>Alta</td><td>Causan mucho y son causados por mucho. Candidatos a problema central.</td></tr>
<tr><td><strong>Activos</strong></td><td>Alta</td><td>Baja</td><td>Causas de fondo. Actuar sobre ellos genera cambios en el sistema.</td></tr>
<tr><td><strong>Pasivos</strong></td><td>Baja</td><td>Alta</td><td>Efectos o indicadores. Sirven para medir el impacto.</td></tr>
<tr><td><strong>Indiferentes</strong></td><td>Baja</td><td>Baja</td><td>Poco relevantes para el sistema analizado.</td></tr>
</tbody>
</table>`,
  },
  "3.4": {
    html: `<p>Practica las reglas para calificar los cruces de influencia directa en la matriz (escala de 0 a 3).</p>`,
    quiz: [
      { num: 1, preg: "En la escala de la Matriz de Vester, ¿qué significa asignar un 3 al cruce de P1 sobre P4?", opA: "P1 influye de forma directa y fuerte sobre P4", opB: "P1 no influye sobre P4", opC: "P4 influye fuertemente sobre P1", ok: "A", fb: "La escala va de 0 (sin influencia) a 3 (influencia directa fuerte) y se lee de fila hacia columna." },
      { num: 2, preg: "¿Cómo se obtiene la influencia (total activo) de un problema?", opA: "Sumando su columna", opB: "Sumando su fila", opC: "Multiplicando fila por columna", ok: "B", fb: "La fila indica cuánto influye el problema sobre los demás; la columna, cuánto depende de ellos." },
      { num: 3, preg: "¿Qué se hace con la diagonal principal de la matriz?", opA: "Se califica con 3", opB: "Se promedia con su fila", opC: "No se califica: un problema no se cruza consigo mismo", ok: "C", fb: "La diagonal queda en 0 o vacía porque no tiene sentido evaluar la influencia de un problema sobre sí mismo." },
    ],
  },
  "3.5": {
    html: `<p>Ubica los problemas en el mapa con las líneas divisorias en 14,08 y justifica la elección del problema central.</p>`,
    quiz: [
      { num: 1, preg: "Un problema tiene influencia 20 y dependencia 8 (líneas en 14,08). ¿En qué cuadrante queda?", opA: "Crítico", opB: "Activo", opC: "Pasivo", ok: "B", fb: "Alta influencia y baja dependencia: es un problema activo, una causa de fondo." },
      { num: 2, preg: "¿Qué cuadrante se prioriza normalmente para seleccionar el problema central (como P5)?", opA: "Críticos", opB: "Indiferentes", opC: "Pasivos", ok: "A", fb: "Los problemas críticos concentran alta influencia y alta dependencia: articulan el sistema." },
      { num: 3, preg: "Un problema con influencia 6 y dependencia 18 debería usarse como…", opA: "Causa raíz a intervenir primero", opB: "Problema irrelevante", opC: "Indicador o efecto para medir el impacto", ok: "C", fb: "Es un problema pasivo: refleja lo que ocurre en el sistema y sirve como indicador." },
    ],
  },
  // ---------- Lección 4 ----------
  "4.1": {
    html: `<p>El Árbol de Problemas organiza la situación en <strong>causas</strong> (raíces), <strong>problema central</strong> (tronco) y <strong>efectos</strong> (ramas). Revisamos las reglas para formular cada enunciado como una situación negativa existente.</p>`,
  },
  "4.2": {
    html: `<h2>Checklist de calidad del Árbol de Problemas</h2>
<ul>
<li>☐ Cada enunciado describe una <strong>situación negativa existente</strong>.</li>
<li>☐ El problema central es <strong>uno solo</strong> y está en el tronco.</li>
<li>☐ Las causas explican el problema; los efectos se derivan de él.</li>
<li>☐ Los enunciados son breves, concretos y verificables.</li>
</ul>
<h2>Los 4 errores frecuentes de redacción</h2>
<ol>
<li><strong>Ausencia de solución:</strong> "Falta de capacitación" esconde la solución (capacitar). Mejor: "Docentes con bajo dominio de herramientas digitales".</li>
<li><strong>Juicios de valor o culpables:</strong> "Los docentes son flojos". Describe hechos, no personas.</li>
<li><strong>Enunciados vagos:</strong> "Problemas en la facultad". No se puede intervenir lo que no se precisa.</li>
<li><strong>Mezclar causa y efecto:</strong> "Baja asistencia por falta de motivación". Separa cada idea en su nivel.</li>
</ol>`,
  },
  "4.3": {
    html: `<p>Detecta el error de redacción en cada enunciado del árbol.</p>`,
    quiz: [
      { num: 1, preg: "¿Qué error tiene el enunciado \"Falta de capacitación docente\"?", opA: "Está formulado como ausencia de una solución", opB: "Está correctamente formulado", opC: "Es un efecto, no una causa", ok: "A", fb: "\"Falta de…\" anticipa la solución. Describe la situación negativa: \"Docentes con bajo dominio de herramientas digitales\"." },
      { num: 2, preg: "¿Cuál de estos enunciados está bien formulado?", opA: "No hay plataforma LMS", opB: "Baja participación de estudiantes en actividades virtuales", opC: "Problemas varios en la facultad", ok: "B", fb: "Es una situación negativa existente, concreta y verificable." },
      { num: 3, preg: "¿Qué error tiene \"Los docentes son flojos\"?", opA: "Emite un juicio de valor sobre personas", opB: "Es demasiado técnico", opC: "Mezcla dos problemas", ok: "A", fb: "Los enunciados deben describir hechos observables, no calificar a las personas." },
    ],
  },
  "4.4": {
    html: `<p>Arma el árbol causa-efecto del Caso Facultad ubicando cada elemento en su nivel.</p>`,
    quiz: [
      { num: 1, preg: "En el Árbol de Problemas, el tronco representa…", opA: "Las causas", opB: "El problema central", opC: "Los efectos", ok: "B", fb: "El tronco sostiene el árbol: es el problema central que se busca resolver." },
      { num: 2, preg: "\"Docentes con bajo dominio de herramientas digitales\" debería ubicarse en…", opA: "Las raíces (causas)", opB: "El tronco", opC: "Las ramas (efectos)", ok: "A", fb: "Explica por qué ocurre el problema central: es una causa." },
      { num: 3, preg: "\"Aumento de la reprobación en asignaturas de primer año\" debería ubicarse en…", opA: "Las raíces", opB: "El tronco", opC: "Las ramas (efectos)", ok: "C", fb: "Es una consecuencia del problema central: va en las ramas." },
    ],
  },
  "4.5": {
    html: `<h2>Del Árbol de Problemas a la Jerarquía de Objetivos</h2>
<p>Cada situación negativa se convierte en una <strong>situación positiva alcanzada</strong>:</p>
<ul>
<li>Las <strong>causas</strong> se transforman en <strong>medios</strong> (componentes y actividades).</li>
<li>El <strong>problema central</strong> se transforma en el <strong>objetivo general</strong> o propósito.</li>
<li>Los <strong>efectos</strong> se transforman en <strong>fines</strong>.</li>
</ul>
<blockquote>Ejemplo: "Docentes con bajo dominio de herramientas digitales" → "Docentes con dominio adecuado de herramientas digitales".</blockquote>
<p>Revisa la lógica de abajo hacia arriba: si se logran los medios, ¿se alcanza el objetivo? Si se alcanza el objetivo, ¿se logran los fines?</p>`,
  },
  // ---------- MOD-03 ----------
  "M3-1.1": {
    html: `<p>Cómo pasar de los medios de la jerarquía de objetivos a alternativas de intervención concretas.</p>`,
  },
  "M3-1.2": {
    html: `<h2>Criterios de viabilidad</h2><ul><li><strong>Técnica:</strong> ¿existen las capacidades y herramientas?</li><li><strong>Económica:</strong> ¿el costo es razonable frente al beneficio?</li><li><strong>Social:</strong> ¿cuenta con el apoyo de las personas involucradas?</li></ul>`,
  },
};
