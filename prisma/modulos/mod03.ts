/**
 * MÓDULO 3 · Motivación, Clima y Gestión del Cambio
 * Fuente: Clase 5 (Teorías de motivación), Clase 7 (Desarrollo organizacional),
 * Clase 8 (Plan de gestión de cambio) y Clase 10 (Clima y cultura organizacional, caso Producciones Sigma).
 * Resultados de aprendizaje 5 y 6 del programa.
 */
import { p, VIDEOS, type ModuloDef } from "./tipos";
import { M3 } from "./ampliacion";

export const MOD03: ModuloDef = {
  codigo: "MOD-03",
  title: "Motivación, Clima y Gestión del Cambio",
  descripcion:
    "Evaluar el fenómeno de motivación y clima organizacional, y diseñar un plan de gestión del cambio atingente a la implementación de un proyecto: teorías de motivación, clima y cultura, resistencia al cambio, desarrollo organizacional, modelo de Lewin, diagrama de campo de fuerzas y plan de gestión del cambio.",
  orden: 3,
  leccionesReqDesafio: 4,
  modo: "completo",
  lecciones: [
    // ---------------------------------------------------------------- Lección 1
    {
      subgrupo: "Parte A: Las personas frente al cambio",
      title: "Lección 1: Motivación y conducta humana",
      objetivo: "Explicar qué es la motivación, cómo se origina la conducta humana y aplicar las principales teorías de motivación.",
      items: [
        { title: "1.1 Cápsula: Motivación, el motor invisible", tipo: "Video", duracion: 4, video: VIDEOS.m3motivacion },
        {
          title: "1.2 Lectura: ¿Qué nos motiva a trabajar?",
          tipo: "Lectura",
          duracion: 4,
          html: `<h2>Motivación</h2>
<p>La <strong>motivación</strong> es la voluntad de ejercer altos niveles de esfuerzo hacia las metas y objetivos perseguidos, condicionada por el deseo de satisfacer alguna necesidad individual.</p>
<ul>
<li>La <strong>intensidad</strong> es el elemento de esfuerzo, condicionado por la urgencia de una necesidad.</li>
<li>La <strong>necesidad</strong> es un estado interno que hace que ciertos resultados parezcan positivos.</li>
</ul>
<h2>La conducta humana</h2>
<table>
<thead><tr><th>La conducta…</th><th>Significa que…</th></tr></thead>
<tbody>
<tr><td><strong>Es causada</strong></td><td>Proviene de la herencia y del ambiente.</td></tr>
<tr><td><strong>Es motivada</strong></td><td>Detrás de ella hay una necesidad o tendencia.</td></tr>
<tr><td><strong>Está orientada</strong></td><td>Se dirige hacia un objetivo.</td></tr>
</tbody>
</table>
<h2>El proceso de motivación</h2>
<p>Una <strong>necesidad insatisfecha</strong> genera tensión y moviliza la conducta hacia una meta. Si la necesidad se satisface, el ciclo se cierra; si se bloquea, aparece la <strong>frustración</strong>.</p>
<blockquote>Recuerda la conducta organizacional del Módulo 1: cuando organización y personas se entienden, el resultado es la productividad. La motivación es el motor de esa ecuación.</blockquote>`,
        },
        {
          title: "1.3 Lectura: Las teorías de la motivación",
          tipo: "Lectura",
          duracion: 6,
          html: `<h2>Teorías de la motivación</h2>
<table>
<thead><tr><th>Autor</th><th>Teoría</th><th>Idea central</th></tr></thead>
<tbody>
<tr><td><strong>Maslow</strong></td><td>Jerarquía de las necesidades</td><td>Cinco necesidades en pirámide: fisiológicas, seguridad, sociales, estima y autorrealización.</td></tr>
<tr><td><strong>McGregor</strong></td><td>Teoría X y Teoría Y</td><td><strong>X:</strong> las personas evitan el trabajo y la responsabilidad, y necesitan ser controladas. <strong>Y:</strong> las personas se esfuerzan, buscan responsabilidad, se automotivan y son creativas; trabajan sin que las supervisen.</td></tr>
<tr><td><strong>McClelland</strong></td><td>Teoría de las necesidades</td><td>Tres necesidades: <strong>logro</strong>, <strong>afiliación</strong> y <strong>poder</strong>.</td></tr>
<tr><td><strong>Vroom</strong></td><td>Teoría de las expectativas</td><td>Esfuerzo → buen desempeño → recompensa → satisface necesidades. Si la persona no cree en algún eslabón, no se esfuerza.</td></tr>
<tr><td><strong>Locke</strong></td><td>Fijación de metas</td><td>Alcanzar una meta es una fuente básica de motivación. Las metas centran la atención, movilizan el esfuerzo, aumentan la perseverancia y ayudan a elaborar estrategias.</td></tr>
<tr><td><strong>Herzberg</strong></td><td>Teoría de los dos factores</td><td><strong>Higiénicos</strong> (salario, status, condiciones): si faltan generan insatisfacción. <strong>Motivadores</strong> (desarrollo profesional, logro, reconocimiento): generan motivación.</td></tr>
<tr><td><strong>Ouchi</strong></td><td>Teoría Z</td><td>El éxito se basa en la <strong>confianza</strong>, las <strong>relaciones estrechas</strong> y la <strong>sutileza</strong>.</td></tr>
</tbody>
</table>
<p><strong>Para profundizar:</strong> Chiavenato, <em>Comportamiento organizacional</em>, cap. 9; Robbins, <em>Comportamiento organizacional</em>, caps. 6, 7 y 17.</p>`,
        },
        M3.l1.lectura,
        M3.l1.actividad,
        {
          title: "1.6 Actividad: ¿Qué teoría lo explica?",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Identifica el concepto o la teoría de motivación que mejor explica cada situación.</p>`,
          quiz: [
            p(1, "Según la clase, la motivación es…", "El sueldo que recibe una persona", "La voluntad de ejercer altos niveles de esfuerzo hacia metas, condicionada por el deseo de satisfacer una necesidad", "Un rasgo fijo de la personalidad", "B", "La motivación une esfuerzo, metas y necesidades individuales."),
            p(2, "Un trabajador dice: «con un sueldo justo y un buen ambiente no me quejo, pero lo que realmente me entusiasma es aprender y crecer». ¿Qué teoría lo explica mejor?", "Herzberg: factores higiénicos y motivadores", "McGregor: teoría X", "Ouchi: teoría Z", "A", "El sueldo evita la insatisfacción (higiénico); el desarrollo profesional motiva (motivador)."),
            p(3, "Una jefatura cree que su equipo «evita el trabajo y necesita control constante». ¿Qué teoría describe esa creencia?", "Teoría Y de McGregor", "Teoría de metas de Locke", "Teoría X de McGregor", "C", "La teoría X supone que las personas rehúyen el trabajo y deben ser controladas."),
            p(4, "Una analista se motiva por superar desafíos y alcanzar estándares de excelencia. Según McClelland, predomina su necesidad de…", "Afiliación", "Logro", "Poder", "B", "La necesidad de logro impulsa a superar metas y estándares exigentes."),
            p(5, "Un vendedor no se esfuerza porque cree que, aunque cumpla la meta, el bono no llegará. ¿Qué teoría lo explica?", "Vroom: teoría de las expectativas", "Maslow: jerarquía de necesidades", "Locke: fijación de metas", "A", "Si se rompe el eslabón desempeño → recompensa, el esfuerzo cae."),
            p(6, "Fijar metas claras y desafiantes centra la atención, moviliza el esfuerzo y aumenta la perseverancia. ¿Qué autor lo plantea?", "Herzberg", "McClelland", "Locke", "C", "Es la teoría de fijación de metas de Locke."),
            p(7, "Cuando una necesidad no logra satisfacerse, según el proceso de motivación puede aparecer…", "La frustración", "Un aumento automático de la productividad", "La teoría Z", "A", "La necesidad bloqueada genera frustración, que afecta la conducta y el desempeño."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 2
    {
      subgrupo: "Parte A: Las personas frente al cambio",
      title: "Lección 2: Clima, cultura y resistencia al cambio",
      objetivo: "Diferenciar clima y cultura organizacional, reconocer tipos de cultura y las causas de la resistencia al cambio, y cómo reducirla.",
      items: [
        { title: "2.1 Cápsula: Clima, cultura y resistencia al cambio", tipo: "Video", duracion: 4, video: VIDEOS.m3climaCultura },
        {
          title: "2.2 Lectura: Clima y cultura organizacional",
          tipo: "Lectura",
          duracion: 5,
          html: `<h2>Clima vs. cultura</h2>
<table>
<thead><tr><th></th><th>Clima</th><th>Cultura</th></tr></thead>
<tbody>
<tr><td><strong>¿Qué es?</strong></td><td>Percepciones del ambiente o contexto social que tienen los integrantes de la organización; incide en gran medida en su desempeño.</td><td>Patrón general de conductas, creencias normativas y valores que caracterizan a los integrantes de una organización.</td></tr>
<tr><td><strong>Ejemplo</strong></td><td>«Los compañeros de trabajo se ayudan».</td><td>«Los empleados son nuestro principal recurso».</td></tr>
</tbody>
</table>
<p><strong>¿Quién es responsable del clima?</strong> El encargado de la organización: el <strong>líder</strong> es quien debe generar un clima laboral favorable y promover una buena relación entre compañeros.</p>
<h2>Cuatro tipos de cultura</h2>
<p>Se ordenan según dos ejes: <strong>flexibilidad vs. control</strong> y <strong>orientación interna vs. externa</strong>.</p>
<table>
<thead><tr><th>Cultura</th><th>Se reconoce por…</th></tr></thead>
<tbody>
<tr><td><strong>De grupo</strong> (flexibilidad, interna · apoyo)</td><td>Colaboración, cercanía, reuniones participativas, liderazgo servicial.</td></tr>
<tr><td><strong>De desarrollo</strong> (flexibilidad, externa · innovación)</td><td>Experimentación, toma de riesgos, dinamismo, iniciativas espontáneas.</td></tr>
<tr><td><strong>Jerárquica</strong> (control, interna · reglas)</td><td>Protocolos, estructuras claras, jerarquías, supervisión intensa.</td></tr>
<tr><td><strong>Racional</strong> (control, externa · objetivos)</td><td>Competencia, alta exigencia, reportes, metas claras y enfoque en resultados.</td></tr>
</tbody>
</table>`,
        },
        {
          title: "2.3 Lectura: La resistencia al cambio",
          tipo: "Lectura",
          duracion: 3,
          html: `<h2>Resistencia al cambio</h2>
<p>Las personas se resisten al cambio por <strong>temor a lo desconocido</strong>, por <strong>desconocimiento de la razón del cambio</strong> o porque pueden <strong>perder beneficios o poder</strong>. Se expresa de tres formas:</p>
<ul>
<li><strong>No conocer:</strong> no sabe qué cambia ni por qué.</li>
<li><strong>No poder:</strong> no tiene las competencias o recursos para hacerlo.</li>
<li><strong>No querer:</strong> no está dispuesto, porque teme perder algo o no ve el beneficio.</li>
</ul>
<h2>¿Cómo se reduce?</h2>
<ul>
<li>✓ Con la <strong>participación</strong> de las personas en la planificación del cambio.</li>
<li>✓ Con la <strong>comunicación de sus beneficios</strong>.</li>
</ul>
<blockquote>Conecta con el Módulo 1: el gestor que acompaña este proceso ejerce el rol de <strong>agente de cambio</strong>.</blockquote>`,
        },
        M3.l2.lectura,
        M3.l2.actividad,
        {
          title: "2.6 Actividad: Clima, cultura y resistencia",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Clasifica cada situación.</p>`,
          quiz: [
            p(1, "«Los compañeros de trabajo se ayudan» es un ejemplo de…", "Cultura organizacional", "Clima organizacional", "Estructura organizacional", "B", "Es una percepción del ambiente social de trabajo: clima."),
            p(2, "«Los empleados son nuestro principal recurso» es un ejemplo de…", "Cultura organizacional", "Clima organizacional", "Motivación individual", "A", "Es un valor o creencia normativa que caracteriza a la organización: cultura."),
            p(3, "¿Quién es el principal responsable de generar un clima laboral favorable?", "Cada trabajador por separado", "El sindicato", "El líder o encargado de la organización", "C", "El líder debe promover buenas relaciones y un clima favorable."),
            p(4, "Una organización con protocolos, estructuras claras, jerarquías y supervisión intensa tiene una cultura…", "De grupo", "Jerárquica", "De desarrollo", "B", "Control y orientación interna, con foco en reglas: cultura jerárquica."),
            p(5, "Experimentación, toma de riesgos, dinamismo e iniciativas espontáneas caracterizan a una cultura…", "De desarrollo", "Racional", "Jerárquica", "A", "Flexibilidad y orientación externa, con foco en innovación: cultura de desarrollo."),
            p(6, "Un operario no usa el nuevo software porque nadie le explicó para qué sirve. ¿Qué tipo de resistencia es?", "No querer", "No poder", "No conocer", "C", "Desconoce la razón del cambio: se aborda comunicando."),
            p(7, "Según la clase, la resistencia al cambio se reduce con…", "Imponer el cambio sin previo aviso", "Participación en la planificación del cambio y comunicación de sus beneficios", "Postergar el cambio indefinidamente", "B", "Involucrar y comunicar son las dos palancas para bajar la resistencia."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 3
    {
      subgrupo: "Parte B: Diseñar el cambio",
      title: "Lección 3: Desarrollo organizacional y modelo de Lewin",
      objetivo: "Comprender el desarrollo organizacional, el modelo de cambio de Kurt Lewin y construir un diagrama de campo de fuerzas.",
      items: [
        { title: "3.1 Cápsula: Desarrollo organizacional y modelo de Lewin", tipo: "Video", duracion: 4, video: VIDEOS.m3lewin },
        {
          title: "3.2 Lectura: Desarrollo organizacional y modelo de Lewin",
          tipo: "Lectura",
          duracion: 5,
          html: `<h2>Desarrollo organizacional (DO)</h2>
<blockquote>«El D.O. es la aplicación del conocimiento de las ciencias del comportamiento en un esfuerzo conjugado para mejorar la capacidad de una organización para confrontarse con el ambiente externo e incrementar su capacidad de solucionar problemas». — Chiavenato (2006)</blockquote>
<table>
<thead><tr><th>Mejora…</th><th>Pero…</th></tr></thead>
<tbody>
<tr><td>Motivación y productividad · calidad y satisfacción del trabajo · trabajo en equipo y resolución de conflictos · ausentismo y rotación · compromiso con los objetivos de la organización.</td><td>Consume tiempo · es costoso · puede fracasar · puede invadir la privacidad · la inversión se recupera a largo plazo.</td></tr>
</tbody>
</table>
<h2>Modelo de cambio de Kurt Lewin</h2>
<table>
<thead><tr><th>Etapa</th><th>¿Qué ocurre?</th><th>Señales</th></tr></thead>
<tbody>
<tr><td><strong>1. Descongelamiento</strong></td><td>Ruptura de las acciones establecidas.</td><td>Insatisfacción con el estado actual; percepción de necesidad de cambio.</td></tr>
<tr><td><strong>2. Cambio</strong></td><td>Transición hacia nuevas prácticas.</td><td>Internalización del nuevo funcionamiento; resistencia al cambio y adaptación.</td></tr>
<tr><td><strong>3. Recongelamiento</strong></td><td>Establecimiento de las nuevas prácticas.</td><td>Evaluación y aprobación del nuevo funcionar; mejoras tangibles; compromiso con los nuevos comportamientos.</td></tr>
</tbody>
</table>
<p>Durante todo el proceso actúa el <strong>agente de cambio</strong>.</p>`,
        },
        {
          title: "3.3 Lectura: El diagrama de campo de fuerzas",
          tipo: "Lectura",
          duracion: 4,
          html: `<h2>Diagrama de campo de fuerzas (Kurt Lewin)</h2>
<p>Muestra las fuerzas que empujan y frenan el paso de la <strong>situación actual</strong> a la <strong>situación deseada</strong>.</p>
<table>
<thead><tr><th>Elemento</th><th>Cómo se construye</th></tr></thead>
<tbody>
<tr><td><strong>Situación actual</strong></td><td>Se debe consultar: ¿esto es lo que se quiere conseguir organizacionalmente?</td></tr>
<tr><td><strong>Cambio deseado</strong></td><td>Es la posibilidad de mejora que existe: se ubica entre las <strong>causas del Árbol de Problemas</strong> (Módulo 2).</td></tr>
<tr><td><strong>Situación deseada</strong></td><td>Es la propuesta de cambio en sí: responde para qué implementarla.</td></tr>
<tr><td><strong>Fuerzas impulsoras</strong></td><td>Listado de situaciones <strong>reales</strong> favorables al cambio: acciones, conocimientos, cultura, gente, equipamiento, reglamentos, hábitos…</td></tr>
<tr><td><strong>Fuerzas restrictivas</strong></td><td>Listado de situaciones <strong>reales</strong> que dificultan la implementación del cambio.</td></tr>
</tbody>
</table>
<blockquote>Las fuerzas no pueden ser supuestos: su redacción debe ser justa, precisa y concisa.</blockquote>
<p><strong>Para profundizar:</strong> Chiavenato, <em>Comportamiento organizacional</em>, caps. 14 y 15; Robbins, cap. 1.</p>`,
        },
        M3.l3.lectura,
        M3.l3.actividad,
        {
          title: "3.6 Actividad: Lewin y campo de fuerzas",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Aplica el modelo de Lewin y el diagrama de campo de fuerzas.</p>`,
          quiz: [
            p(1, "Según Chiavenato, el desarrollo organizacional es…", "La aplicación del conocimiento de las ciencias del comportamiento para mejorar la capacidad de la organización de enfrentar su ambiente y resolver problemas", "Un programa para reducir sueldos", "La contratación de una consultora externa", "A", "El DO busca fortalecer la capacidad de la organización para adaptarse y resolver problemas."),
            p(2, "¿Cuál es una desventaja del desarrollo organizacional mencionada en clase?", "Mejora la motivación", "Consume tiempo, es costoso y la inversión se recupera a largo plazo", "Reduce la rotación", "B", "El DO trae beneficios, pero exige tiempo y recursos y puede fracasar."),
            p(3, "Insatisfacción con el estado actual y percepción de la necesidad de cambiar corresponden a la etapa de…", "Cambio", "Recongelamiento", "Descongelamiento", "C", "Descongelar es romper con las acciones establecidas."),
            p(4, "Internalización del nuevo funcionamiento, junto con resistencia y adaptación, ocurren en la etapa de…", "Cambio (transición)", "Descongelamiento", "Recongelamiento", "A", "Es la transición hacia nuevas prácticas."),
            p(5, "Mejoras tangibles y compromiso con los nuevos comportamientos indican que la organización está en…", "Descongelamiento", "Recongelamiento", "Diagnóstico", "B", "Recongelar es establecer y consolidar las nuevas prácticas."),
            p(6, "En el campo de fuerzas para digitalizar un proceso, «equipo joven entusiasmado con la tecnología» es una…", "Fuerza restrictiva", "Situación deseada", "Fuerza impulsora", "C", "Es una situación real que favorece el cambio."),
            p(7, "¿Cómo deben formularse las fuerzas del diagrama?", "Como situaciones reales, con redacción justa, precisa y concisa", "Como supuestos de lo que podría pasar", "Como opiniones de la gerencia", "A", "Las fuerzas no pueden ser supuestos."),
            p(8, "El «cambio deseado» del campo de fuerzas se ubica…", "Entre los efectos del Árbol de Problemas", "Entre las causas del Árbol de Problemas", "Fuera del análisis de situación actual", "B", "Es la posibilidad de mejora: se actúa sobre una causa identificada en el árbol (Módulo 2)."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 4
    {
      subgrupo: "Parte B: Diseñar el cambio",
      title: "Lección 4: El plan de gestión del cambio",
      objetivo: "Reconocer los modelos de cambio organizacional y estructurar un plan de gestión del cambio por fases.",
      items: [
        { title: "4.1 Cápsula: El plan de gestión del cambio, paso a paso", tipo: "Video", duracion: 3, video: VIDEOS.m3planCambio },
        {
          title: "4.2 Lectura: Modelos y plan de gestión del cambio",
          tipo: "Lectura",
          duracion: 6,
          html: `<h2>Modelos de cambio organizacional</h2>
<table>
<thead><tr><th>Modelo</th><th>Características</th></tr></thead>
<tbody>
<tr><td><strong>Cambios estructurales</strong></td><td>Generados por la alta gerencia: cambios en procedimientos de trabajo, en productos o en la organización.</td></tr>
<tr><td><strong>Cambios de comportamiento</strong></td><td>Relacionados con la conducta de las personas. El método más usado en capacitación es el <strong>juego de roles</strong>.</td></tr>
<tr><td><strong>Cambios estructurales y de comportamiento</strong></td><td>Desarrollan un alto nivel de compromiso de cada persona, considerando los resultados estratégicos de la organización.</td></tr>
</tbody>
</table>
<h2>¿Qué es un plan de gestión de cambio?</h2>
<p>Un documento que detalla cómo una organización manejará los cambios en su <strong>estructura, procesos, cultura o tecnología</strong>. Es la hoja de ruta: la «forma en cómo se deben hacer las cosas».</p>
<h2>Fases del plan (siguiendo a Lewin)</h2>
<h3>1. Descongelamiento</h3>
<ul>
<li><strong>Contexto del cambio:</strong> describir el motivo, explicar alcance y objetivos, identificar a las partes interesadas clave y al agente de cambio.</li>
<li><strong>Análisis de la situación actual:</strong> evaluar el estado de la organización, identificar las áreas afectadas, proponer mejoras y evaluar su implementación.</li>
<li><strong>Definición del cambio:</strong> qué cambiará y por qué, metas y resultados esperados, riesgos y oportunidades.</li>
<li><strong>Comunicación y participación:</strong> qué se comunicará, a quién y cómo; canales para cada audiencia; estrategias de participación.</li>
</ul>
<h3>2. Cambio</h3>
<ul>
<li><strong>Socialización:</strong> identificar obstáculos y resistencias; dar a conocer el cambio y cómo se implementará.</li>
<li><strong>Gestión del cambio:</strong> estrategias para mitigar riesgos y abordar la resistencia.</li>
<li><strong>Implementación:</strong> cronograma, responsables y recursos; monitorear y ajustar.</li>
<li><strong>Evaluación:</strong> medir el impacto según los objetivos, pedir retroalimentación y reconocer lecciones aprendidas.</li>
</ul>
<h3>3. Recongelamiento</h3>
<ul>
<li><strong>Sostenibilidad:</strong> planes para que el cambio se mantenga; integrarlo a la cultura y los procesos.</li>
<li><strong>Evaluación y cierre:</strong> resumir resultados, agradecer a las partes interesadas, definir próximos pasos y seguimiento.</li>
</ul>
<blockquote>Muy importante: un buen plan responde <strong>¿cómo hacemos el cambio?</strong> Su estructura se adapta a cada organización y debe ser flexible ante lo inesperado.</blockquote>`,
        },
        M3.l4.lectura,
        M3.l4.actividad,
        {
          title: "4.5 Actividad: Arma el plan de cambio",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Ubica cada acción en la fase correcta del plan de gestión del cambio.</p>`,
          quiz: [
            p(1, "¿Qué es un plan de gestión de cambio?", "Un contrato colectivo con el sindicato", "El presupuesto anual del área de personas", "Un documento que detalla cómo la organización manejará los cambios en su estructura, procesos, cultura o tecnología", "C", "Es la hoja de ruta del cambio."),
            p(2, "Describir el motivo del cambio e identificar a las partes interesadas y al agente de cambio corresponde a…", "El contexto del cambio (descongelamiento)", "La sostenibilidad del cambio", "La evaluación del cambio", "A", "Es lo primero que se define al descongelar."),
            p(3, "Diseñar qué se comunicará, a quién y por qué canales es parte de…", "La implementación", "La comunicación y participación", "El cierre", "B", "Se planifica en el descongelamiento para preparar a las personas."),
            p(4, "Establecer un cronograma, asignar responsables y recursos, y monitorear el avance corresponde a…", "El análisis de la situación actual", "El cierre", "La implementación del cambio", "C", "Es la ejecución, dentro de la fase de cambio."),
            p(5, "Integrar el cambio a la cultura y a los procesos para que se mantenga en el tiempo es…", "La sostenibilidad del cambio (recongelamiento)", "La socialización", "La definición del cambio", "A", "El recongelamiento consolida el nuevo funcionamiento."),
            p(6, "Un programa de capacitación con juego de roles para cambiar la forma de atender a los clientes corresponde a un modelo de cambio…", "Estructural", "De comportamiento", "Financiero", "B", "El juego de roles es el método más usado para cambiar conductas."),
            p(7, "¿Qué pregunta clave debe responder un buen plan de cambio organizacional?", "¿Quién tiene la culpa del problema?", "¿Cuánto cuesta no hacer nada?", "¿Cómo hacemos el cambio?", "C", "El plan es la hoja de ruta: debe dejar claro cómo se hará el cambio."),
          ],
        },
        M3.l4.hito,
      ],
    },
    // ---------------------------------------------------------------- Desafío final
    {
      subgrupo: "Desafío final del módulo",
      title: "Desafío final: El caso Producciones Sigma",
      objetivo:
        "Integrar los Módulos 1, 2 y 3: analizar el caso Producciones Sigma con la mirada del gestor, el diagnóstico y el análisis de problemas, y proponer cómo gestionar el cambio.",
      items: [
        {
          title: "5.1 Caso: Producciones Sigma S.A.",
          tipo: "Lectura",
          duracion: 7,
          html: `<h2>Caso de análisis: Producciones Sigma S.A.</h2>
<p><em>Caso de análisis de la Clase 10 del curso.</em></p>
<p>Producciones Sigma S.A. es una empresa manufacturera con más de 20 años en el mercado nacional, especializada en <strong>componentes metálicos para la industria automotriz</strong>. En la última década creció con fuerza: amplió su planta y contrató a <strong>más de 200 empleados nuevos en tres años</strong>.</p>
<p>A pesar del éxito comercial, hay problemas graves de clima y cultura:</p>
<ul>
<li>La <strong>rotación voluntaria subió un 35%</strong> en dos años, sobre todo entre operarios de planta y supervisores.</li>
<li>Las encuestas de clima muestran <strong>baja satisfacción laboral</strong>, un <strong>liderazgo percibido como autoritario</strong> y poca integración entre áreas.</li>
<li>Los valores informales (<strong>favoritismo, miedo al error y escasa retroalimentación</strong>) contradicen los valores formales que promueve la empresa: <strong>innovación, trabajo en equipo y mejora continua</strong>.</li>
<li>Una <strong>reestructuración para reducir costos</strong> cerró un turno completo y redistribuyó al personal de forma forzada, <strong>sin consultar a los líderes de área ni comunicar el motivo</strong>. Se acentuó la percepción de una cultura de control verticalista, que privilegia la eficiencia sobre el bienestar.</li>
<li>Surgieron <strong>conflictos entre supervisores y operarios</strong> que afectan el rendimiento y la seguridad en planta.</li>
<li>Hay <strong>resistencia a las mejoras tecnológicas</strong> (digitalización, software de control de producción). Algunos líderes intermedios prefieren los métodos tradicionales y <strong>no promueven la capacitación</strong>, lo que genera brechas generacionales y de competencias. Ciertos mandos medios respaldan informalmente este inmovilismo.</li>
</ul>
<p>Ante la presión de los sindicatos y la caída de la productividad, el gerente general encarga a un equipo de análisis organizacional (<strong>tu equipo</strong>) un diagnóstico completo y propuestas de mejora con sustento técnico. La gerencia decidió avanzar en la <strong>digitalización del control de producción</strong>.</p>
<blockquote><strong>Instrucciones:</strong> la parte 1 integra los Módulos 1 y 2 (gestor, entorno de trabajo, diagnóstico y árbol). La parte 2 aplica el Módulo 3 (motivación, cultura, resistencia y plan de cambio).</blockquote>`,
        },
        {
          title: "5.2 Desafío parte 1: Diagnóstico del caso Sigma",
          tipo: "ActividadHTML",
          duracion: 7,
          html: `<p>Analiza el caso con lo aprendido en los Módulos 1 y 2.</p>`,
          quiz: [
            p(1, "Liderazgo autoritario, favoritismo, miedo al error y poca integración entre áreas corresponden, en el modelo de Porras, a…", "Factores sociales", "Entorno físico", "Tecnología del trabajo", "A", "Liderazgo, cultura, confianza y comunicación son factores sociales del entorno de trabajo."),
            p(2, "La reestructuración se decidió sin consultar ni comunicar el motivo. ¿Qué rol de Ulrich faltó ejercer al área de personas?", "Experto en administración y gestión", "Líder de efectividad y socio de los trabajadores", "Ninguno: era una decisión solo financiera", "B", "Gestionar el aporte de los trabajadores y lo que la empresa les entrega implica escucharlos y comunicarles."),
            p(3, "Para conocer la percepción de clima de más de 200 empleados de forma rápida y anónima, conviene usar…", "Una entrevista solo con el gerente general", "La observación de un solo turno", "Una encuesta de clima", "C", "La encuesta llega a muchas personas y protege la confidencialidad."),
            p(4, "En una Matriz de Vester del caso, el «aumento de la rotación voluntaria» probablemente se comporte como un problema…", "Pasivo (dependiente): un efecto que sirve como indicador", "Activo (motriz): causa de fondo", "Indiferente (autónomo)", "A", "La rotación es consecuencia de otros problemas (liderazgo, clima, cultura) y sirve para medir el impacto."),
            p(5, "¿Cuál de estos enunciados está bien formulado para el Árbol de Problemas del caso?", "Falta de capacitación para los mandos medios", "Mandos medios con baja disposición a capacitar a sus equipos", "Necesidad de un nuevo software de producción", "B", "Describe una situación negativa existente; «Falta de…» y «Necesidad de…» esconden la solución."),
            p(6, "La contradicción entre los valores formales (innovación, trabajo en equipo) y los informales (favoritismo, miedo al error) es, ante todo, un problema de…", "Cultura organizacional", "Tecnología del trabajo", "Entorno físico", "A", "La cultura son los valores, creencias y conductas compartidas; aquí lo declarado y lo vivido no coinciden."),
          ],
        },
        {
          title: "5.3 Desafío parte 2: Gestionar el cambio en Sigma",
          tipo: "ActividadHTML",
          duracion: 8,
          html: `<p>La gerencia digitalizará el control de producción. Diseña cómo gestionar ese cambio.</p>`,
          quiz: [
            p(1, "Control verticalista, protocolos rígidos y supervisión intensa: ¿qué tipo de cultura predomina hoy en Sigma?", "Cultura de desarrollo", "Cultura de grupo", "Cultura jerárquica", "C", "Control y orientación interna, con foco en reglas."),
            p(2, "Mandos medios que prefieren los métodos tradicionales y respaldan el inmovilismo muestran una resistencia de tipo…", "No querer", "No conocer", "No poder", "A", "Saben del cambio y podrían hacerlo, pero no están dispuestos: temen perder comodidad o poder."),
            p(3, "Operarios sin competencias digitales para usar el nuevo software muestran una resistencia de tipo…", "No querer", "No poder", "No conocer", "B", "Les faltan competencias: se aborda con capacitación."),
            p(4, "En el campo de fuerzas de la digitalización, «gerente general decidido a recuperar la productividad» es una…", "Fuerza restrictiva", "Situación actual", "Fuerza impulsora", "C", "Es una situación real que favorece el cambio."),
            p(5, "¿Cuál debería ser una de las primeras acciones del plan (descongelamiento)?", "Comunicar el motivo del cambio, analizar la situación actual e involucrar a los líderes de área", "Instalar el software sin aviso para evitar discusiones", "Evaluar el impacto final del cambio", "A", "Descongelar implica explicar por qué cambiar e involucrar a las personas, justo lo que faltó en la reestructuración."),
            p(6, "Para que la nueva forma de trabajar no se pierda con el tiempo, el plan debe…", "Volver a los métodos tradicionales si hay quejas", "Integrar el cambio en la cultura y los procesos, y reconocer los avances (recongelamiento)", "Terminar el plan apenas se instala el software", "B", "El recongelamiento asegura la sostenibilidad del cambio."),
            p(7, "El cierre forzado de un turno y la redistribución del personal afectan, según Herzberg, sobre todo a factores…", "Motivadores, como el logro", "Higiénicos, como las condiciones de trabajo y la seguridad laboral", "De afiliación de McClelland", "B", "Cuando los factores higiénicos se deterioran, aparece la insatisfacción."),
            p(8, "Para bajar la resistencia, el equipo propone que operarios y supervisores participen en el diseño de la nueva forma de trabajo y que se comuniquen sus beneficios. ¿Qué rol de Ulrich ejerce el área de personas?", "Agente de cambio", "Experto en administración y gestión", "Socio estratégico", "A", "Impulsar la cultura y la gestión del cambio de los equipos es el rol de agente de cambio."),
          ],
        },
      ],
    },
  ],
};
