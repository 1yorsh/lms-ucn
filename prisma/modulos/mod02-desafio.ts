/**
 * MÓDULO 2 · Análisis Organizacional y Situación Actual (ya existe en la plataforma).
 * Se le agrega el desafío final en cascada (Módulo 1 + Módulo 2).
 * Fuente: Clase 4 (Diagnóstico organizacional), Clase 6 y Caso de análisis de situación actual.
 */
import { p, type ModuloDef } from "./tipos";
import { M2_AMPLIACIONES } from "./ampliacion";

export const MOD02: ModuloDef = {
  codigo: "MOD-02",
  title: "Análisis Organizacional y Situación Actual",
  descripcion:
    "Reconocer las áreas funcionales de la Gestión de Capital Humano, comprender el rol del diagnóstico organizacional y aplicar herramientas de análisis de situación actual (FODA, 7S de McKinsey, Balanced Scorecard, Matriz de Vester y Árbol de Problemas).",
  orden: 2,
  leccionesReqDesafio: 4,
  modo: "agregar",
  // Lecturas complementarias, actividades interactivas e hito 2, al final de las lecciones 1 a 4.
  ampliaciones: M2_AMPLIACIONES,
  lecciones: [
    {
      subgrupo: "Desafío final del módulo",
      title: "Desafío final: Diagnóstico integrado",
      objetivo:
        "Integrar los Módulos 1 y 2: analizar una organización con la mirada del gestor de Capital Humano, elegir herramientas de diagnóstico, interpretar una Matriz de Vester y formular el Árbol de Problemas.",
      items: [
        {
          title: "5.1 Caso: Centro de Distribución Pacífico",
          tipo: "Lectura",
          duracion: 7,
          html: `<h2>Caso: Centro de Distribución Pacífico</h2>
<p><em>Caso ficticio con fines formativos.</em></p>
<p>El Centro de Distribución Pacífico, en Coquimbo, recibe, almacena y despacha productos de consumo masivo para supermercados del norte. Trabaja en <strong>dos turnos</strong> con <strong>28 personas</strong>: operarios de bodega, grueros, dos supervisores y una jefa de personas, Daniela.</p>
<p>La gerenta, Carolina, está preocupada: los supermercados reclaman por <strong>errores en los despachos</strong>, varios operarios renunciaron este año y las <strong>horas extra</strong> se dispararon. Daniela levantó la información con una encuesta anónima, entrevistas a ambos turnos y observación en terreno, y el equipo priorizó <strong>seis problemas</strong>:</p>
<table>
<thead><tr><th>N°</th><th>Problema</th><th>Influencia (fila)</th><th>Dependencia (columna)</th></tr></thead>
<tbody>
<tr><td>P1</td><td>Errores frecuentes en los despachos</td><td>6</td><td>14</td></tr>
<tr><td>P2</td><td>Operarios nuevos desconocen los procesos de despacho</td><td>13</td><td>5</td></tr>
<tr><td>P3</td><td>Coordinación deficiente entre turnos</td><td>12</td><td>12</td></tr>
<tr><td>P4</td><td>Sistema de gestión de bodega desactualizado</td><td>11</td><td>4</td></tr>
<tr><td>P5</td><td>Alta rotación de operarios</td><td>8</td><td>12</td></tr>
<tr><td>P6</td><td>Horas extra excesivas</td><td>4</td><td>6</td></tr>
</tbody>
</table>
<p>Las líneas divisorias del mapa de Vester se trazan con el <strong>promedio</strong>: influencia = 54 / 6 = <strong>9,0</strong> y dependencia = 53 / 6 ≈ <strong>8,8</strong>.</p>
<p>Otros antecedentes del levantamiento:</p>
<ul>
<li>Los operarios nuevos «aprenden mirando», porque nadie les explica el proceso.</li>
<li>El sistema de bodega obliga a anotar a mano parte de los despachos.</li>
<li>Los supervisores de cada turno casi no conversan; cada uno trabaja a su manera.</li>
<li>Daniela quiere liderar una mejora que cambie los hábitos de coordinación del equipo.</li>
</ul>
<blockquote><strong>Instrucciones:</strong> este desafío combina lo aprendido en el Módulo 1 (rol del gestor, modelo de Porras) y en el Módulo 2 (diagnóstico, Vester y Árbol de Problemas).</blockquote>`,
        },
        {
          title: "5.2 Desafío parte 1: Diagnóstico con mirada de gestor",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Responde según el caso Centro de Distribución Pacífico.</p>`,
          quiz: [
            p(1, "Antes de proponer soluciones, Carolina quiere conocer la opinión de los 28 trabajadores de forma rápida y anónima. ¿Qué herramienta corresponde?", "Observación", "Entrevistas", "Encuestas", "C", "Las encuestas llegan a muchas personas a la vez y permiten el anonimato."),
            p(2, "Los resultados de la encuesta no deben permitir identificar a ningún trabajador. ¿Qué principio del diagnóstico se protege?", "Confidencialidad", "Objetividad", "Resultados", "A", "La información individual no se expone: se reporta de forma agregada."),
            p(3, "El sistema de bodega desactualizado obliga a anotar a mano. En el modelo de Porras (Módulo 1), ¿qué componente del entorno de trabajo es?", "Factores sociales", "Tecnología del trabajo", "Entorno físico", "B", "Herramientas, sistemas TI y métodos forman parte de la tecnología del trabajo."),
            p(4, "Los supervisores de cada turno casi no conversan y cada uno trabaja a su manera. ¿Qué componente del entorno de Porras refleja principalmente?", "Factores sociales", "Entorno físico", "Funcionamiento organizacional", "A", "Comunicación, normas de equipo y confianza son factores sociales."),
            p(5, "¿Qué herramienta permite saber cuáles de los seis problemas causan a los demás, para priorizar?", "FODA", "Balanced Scorecard", "Matriz de Vester", "C", "La Matriz de Vester cruza los problemas entre sí para medir influencia y dependencia."),
            p(6, "Daniela quiere liderar una mejora que cambie los hábitos de coordinación del equipo. ¿Qué rol de Ulrich (Módulo 1) asume?", "Experto en administración y gestión", "Agente de cambio", "Socio estratégico", "B", "Impulsar el cambio de cultura y hábitos de los equipos es el rol de agente de cambio."),
          ],
        },
        {
          title: "5.3 Desafío parte 2: Vester y Árbol de Problemas",
          tipo: "ActividadHTML",
          duracion: 7,
          html: `<p>Usa la tabla del caso: líneas divisorias en influencia = 9,0 y dependencia = 8,8.</p>`,
          quiz: [
            p(1, "P2 «Operarios nuevos desconocen los procesos de despacho» (influencia 13, dependencia 5) es un problema…", "Crítico (conflicto)", "Activo (motriz): una causa clave", "Pasivo (dependiente)", "B", "Alta influencia y baja dependencia: actuar sobre él genera cambios en el sistema."),
            p(2, "P1 «Errores frecuentes en los despachos» (influencia 6, dependencia 14) es un problema…", "Pasivo (dependiente): un efecto que sirve como indicador", "Activo (motriz)", "Indiferente (autónomo)", "A", "Baja influencia y alta dependencia: refleja lo que pasa en el sistema y sirve para medir el impacto."),
            p(3, "¿Qué problema conviene elegir como problema central del árbol?", "P6 Horas extra excesivas", "P1 Errores frecuentes en los despachos", "P3 Coordinación deficiente entre turnos", "C", "P3 es crítico (alta influencia y alta dependencia): articula causas y efectos del sistema."),
            p(4, "Con P3 como tronco, ¿dónde va «Operarios nuevos desconocen los procesos de despacho»?", "En las raíces (causas)", "En las ramas (efectos)", "En el tronco", "A", "Explica por qué ocurre la mala coordinación: es una causa."),
            p(5, "¿Cuál de estos enunciados está bien formulado para el Árbol de Problemas?", "Falta de un sistema nuevo de bodega", "Sistema de gestión de bodega desactualizado", "Necesidad de capacitar a los supervisores", "B", "Describe una situación negativa existente. «Falta de…» y «Necesidad de…» esconden una solución."),
            p(6, "Al convertir el árbol en jerarquía de objetivos, P3 «Coordinación deficiente entre turnos» se transforma en…", "Un efecto del árbol", "Una nueva causa", "El objetivo general: «Coordinación efectiva entre turnos»", "C", "El problema central se convierte en el objetivo general, redactado como situación positiva alcanzada."),
          ],
        },
      ],
    },
  ],
};
