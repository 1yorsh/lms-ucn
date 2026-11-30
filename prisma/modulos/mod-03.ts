import type { ModuloDef } from "./tipos";

/** MOD-03 · Clases 5, 7, 8 y 10 (RA5: motivación y clima; RA6: plan de gestión del cambio). */
export const MOD_03: ModuloDef = {
  codigo: "MOD-03",
  title: "Motivación, Cultura y Gestión del Cambio",
  descripcion:
    "Evaluar el fenómeno de la motivación y el clima organizacional, comprender la cultura y la resistencia al cambio, y diseñar un plan de gestión del cambio atingente a la implementación de un proyecto, usando el modelo de Kurt Lewin y el diagrama de campo de fuerzas.",
  orden: 3,
  leccionesReqDesafio: 4,
  lecciones: [
    // ───────────────────────── Lección 1 ─────────────────────────
    {
      subgrupo: "Parte A: Las personas frente al cambio",
      title: "Lección 1: Motivación y conducta humana",
      objetivo: "Explicar el proceso de motivación y distinguir las principales teorías de contenido y de proceso.",
      items: [
        {
          tipo: "Video",
          title: "1.1 Cápsula: Motivación: el motor invisible",
          duracion: 4,
          html: `<p>Qué es la motivación, cómo funciona el proceso necesidad → acción → satisfacción o frustración, y un recorrido rápido por las teorías de Maslow, McGregor, McClelland, Vroom, Locke, Herzberg y Ouchi.</p>`,
        },
        {
          tipo: "Lectura",
          title: "1.2 Lectura: ¿Qué es la motivación?",
          duracion: 3,
          html: `<h2>La motivación</h2>
<p>La <strong>motivación</strong> es la voluntad de ejercer altos niveles de esfuerzo hacia las metas y objetivos perseguidos, condicionada por el deseo de satisfacer alguna necesidad individual.</p>
<ul>
<li>La <strong>intensidad</strong> es el elemento de esfuerzo, y está condicionada por la urgencia de una necesidad.</li>
<li>La <strong>necesidad</strong> es un estado interno que hace que ciertos resultados parezcan positivos.</li>
</ul>
<h3>La conducta humana</h3>
<ul>
<li>Es <strong>causada</strong>: por la herencia y por el ambiente.</li>
<li>Es <strong>motivada</strong>: por una necesidad o una tendencia.</li>
<li>Está <strong>orientada y dirigida</strong> hacia un objetivo.</li>
</ul>
<h3>El proceso de motivación</h3>
<p>Aparece una <strong>necesidad</strong> que genera tensión. La persona actúa para satisfacerla. Si lo logra, vuelve al equilibrio; si la necesidad queda <strong>insatisfecha</strong>, aparece la <strong>frustración</strong>.</p>
<blockquote>"La motivación es el motor invisible que determina si una organización avanza con energía y compromiso, o se estanca en la apatía y la baja productividad".</blockquote>`,
        },
        {
          tipo: "Lectura",
          title: "1.3 Lectura: Teorías de la motivación",
          duracion: 5,
          html: `<h2>Teorías de la motivación</h2>
<table>
<thead><tr><th>Autor</th><th>Teoría</th><th>Idea central</th></tr></thead>
<tbody>
<tr><td><strong>Maslow</strong></td><td>Jerarquía de las necesidades</td><td>Cinco niveles de necesidades: fisiológicas, seguridad, sociales, estima y autorrealización.</td></tr>
<tr><td><strong>McGregor</strong></td><td>Teoría X y Teoría Y</td><td><strong>X:</strong> las personas evitan el trabajo y la responsabilidad, y necesitan ser controladas y dirigidas. <strong>Y:</strong> las personas se esfuerzan, buscan responsabilidad y pueden automotivarse y autodirigirse.</td></tr>
<tr><td><strong>McClelland</strong></td><td>Teoría de las necesidades</td><td>Tres necesidades aprendidas: <strong>logro</strong>, <strong>afiliación</strong> y <strong>poder</strong>.</td></tr>
<tr><td><strong>Vroom</strong></td><td>Teoría de las expectativas</td><td>Esfuerzo → buen desempeño → recompensa → satisfacción de necesidades. Si se rompe un eslabón, cae la motivación.</td></tr>
<tr><td><strong>Locke</strong></td><td>Fijación de metas</td><td>Alcanzar una meta es una fuente básica de motivación. Las metas centran la atención, movilizan el esfuerzo, aumentan la perseverancia y ayudan a elaborar estrategias.</td></tr>
<tr><td><strong>Herzberg</strong></td><td>Teoría de los dos factores</td><td><strong>Factores higiénicos</strong> (salario, estatus, condiciones) evitan la insatisfacción. <strong>Factores motivadores</strong> (desarrollo profesional, logro, reconocimiento) generan satisfacción.</td></tr>
<tr><td><strong>Ouchi</strong></td><td>Teoría Z</td><td>El éxito se basa en la confianza, las relaciones estrechas y la sutileza.</td></tr>
</tbody>
</table>
<p><em>Para profundizar:</em> Robbins, Comportamiento Organizacional, capítulos 6, 7 y 17.</p>`,
        },
        {
          tipo: "ActividadHTML",
          title: "1.4 Actividad: ¿Qué teoría lo explica?",
          duracion: 4,
          quiz: [
            { num: 1, preg: "Un operario dice: \"Me esfuerzo, cumplo mis metas, pero el bono nunca llega. ¿Para qué seguir?\". ¿Qué teoría explica mejor su desmotivación?", opA: "Teoría de las expectativas de Vroom", opB: "Jerarquía de necesidades de Maslow", opC: "Teoría X de McGregor", ok: "A", fb: "Se rompió el vínculo desempeño → recompensa, que es central en la teoría de las expectativas." },
            { num: 2, preg: "Una empresa sube los sueldos y mejora los casinos. La gente deja de quejarse, pero no se siente más comprometida. ¿Qué teoría lo explica?", opA: "Teoría de los dos factores de Herzberg", opB: "Fijación de metas de Locke", opC: "Teoría de las necesidades de McClelland", ok: "A", fb: "Salario y condiciones son factores higiénicos: evitan la insatisfacción, pero no motivan por sí solos." },
            { num: 3, preg: "Un jefe revisa cada correo de su equipo porque cree que, si no los controla, nadie trabajará. ¿Qué supuesto refleja?", opA: "Teoría Y", opB: "Teoría X", opC: "Teoría Z", ok: "B", fb: "Suponer que las personas evitan el trabajo y deben ser controladas es la Teoría X de McGregor." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 2 ─────────────────────────
    {
      subgrupo: "Parte A: Las personas frente al cambio",
      title: "Lección 2: Clima, cultura y resistencia al cambio",
      objetivo: "Diferenciar clima y cultura organizacional, reconocer los tipos de cultura y las causas de la resistencia al cambio.",
      items: [
        {
          tipo: "Video",
          title: "2.1 Cápsula: Clima, cultura y resistencia al cambio",
          duracion: 4,
          html: `<p>La diferencia entre clima (lo que las personas perciben) y cultura (los valores y conductas compartidos), los cuatro tipos de cultura y las tres causas de la resistencia al cambio: no conocer, no poder y no querer.</p>`,
        },
        {
          tipo: "Lectura",
          title: "2.2 Lectura: Clima y cultura organizacional",
          duracion: 4,
          html: `<h2>Clima y cultura</h2>
<table>
<thead><tr><th></th><th>Clima</th><th>Cultura</th></tr></thead>
<tbody>
<tr><td><strong>Qué es</strong></td><td>Las percepciones que los integrantes tienen del ambiente o contexto social de la organización. Incide en gran medida en el desempeño.</td><td>El patrón general de conductas, creencias normativas y valores que caracterizan a los integrantes de una organización.</td></tr>
<tr><td><strong>Ejemplo</strong></td><td>"Los compañeros de trabajo se ayudan".</td><td>"Los empleados son nuestro principal recurso".</td></tr>
</tbody>
</table>
<p>El <strong>responsable del clima</strong> es quien dirige: el líder debe promover una buena relación entre compañeros y generar un clima laboral favorable.</p>
<h3>Cuatro tipos de cultura</h3>
<p>Se ordenan en dos ejes: <strong>flexibilidad o control</strong>, y <strong>orientación interna o externa</strong>.</p>
<table>
<thead><tr><th></th><th>Orientación interna</th><th>Orientación externa</th></tr></thead>
<tbody>
<tr><td><strong>Flexibilidad</strong></td><td><strong>Cultura de grupo</strong> (apoyo): colaboración, cercanía, reuniones participativas y liderazgo servicial.</td><td><strong>Cultura de desarrollo</strong> (innovación): experimentación, toma de riesgos, dinamismo e iniciativas espontáneas.</td></tr>
<tr><td><strong>Control</strong></td><td><strong>Cultura jerárquica</strong> (reglas): protocolos, estructuras claras, jerarquías y supervisión intensa.</td><td><strong>Cultura racional</strong> (objetivos): competencia, alta exigencia, reportes, metas claras y foco en resultados.</td></tr>
</tbody>
</table>`,
        },
        {
          tipo: "Lectura",
          title: "2.3 Lectura: Resistencia al cambio",
          duracion: 3,
          html: `<h2>¿Por qué las personas se resisten al cambio?</h2>
<ul>
<li><strong>No conocer:</strong> desconocen la razón del cambio o qué se espera de ellas.</li>
<li><strong>No poder:</strong> no tienen las competencias, el tiempo o los recursos para cambiar.</li>
<li><strong>No querer:</strong> temen a lo desconocido o a perder beneficios o poder.</li>
</ul>
<h3>¿Cómo se reduce?</h3>
<ul>
<li>Con la <strong>participación</strong> de las personas en la planificación del cambio.</li>
<li>Con la <strong>comunicación</strong> de sus beneficios.</li>
</ul>
<blockquote>Una cultura formal que dice "innovación y trabajo en equipo" no sirve si la cultura informal premia el favoritismo y castiga el error: las personas siguen la cultura que viven, no la que está escrita.</blockquote>`,
        },
        {
          tipo: "ActividadHTML",
          title: "2.4 Actividad: Clima, cultura y resistencia",
          duracion: 4,
          quiz: [
            { num: 1, preg: "En la encuesta interna, el 70% responde que \"en mi área nadie dice lo que piensa por miedo a equivocarse\". Esto describe principalmente…", opA: "El clima organizacional", opB: "La misión de la empresa", opC: "La estructura formal", ok: "A", fb: "Es la percepción de las personas sobre su ambiente de trabajo: clima organizacional." },
            { num: 2, preg: "Una minera trabaja con protocolos estrictos, cadenas de mando claras y supervisión constante. ¿Qué tipo de cultura predomina?", opA: "Cultura de desarrollo", opB: "Cultura de grupo", opC: "Cultura jerárquica", ok: "C", fb: "Control, reglas y orientación interna caracterizan a la cultura jerárquica." },
            { num: 3, preg: "Los supervisores rechazan el nuevo software de producción porque nunca les explicaron para qué sirve. ¿Qué tipo de resistencia es?", opA: "No querer", opB: "No conocer", opC: "No poder", ok: "B", fb: "Desconocer la razón del cambio es resistencia por no conocer. Se reduce comunicando el porqué y sus beneficios." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 3 ─────────────────────────
    {
      subgrupo: "Parte B: Diseñar el cambio",
      title: "Lección 3: Desarrollo organizacional y modelo de Lewin",
      objetivo: "Explicar el desarrollo organizacional, aplicar las tres fases del modelo de Kurt Lewin y construir un diagrama de campo de fuerzas.",
      items: [
        {
          tipo: "Video",
          title: "3.1 Cápsula: Desarrollo organizacional y el modelo de Lewin",
          duracion: 4,
          html: `<p>Qué es el desarrollo organizacional, las tres fases del modelo de Kurt Lewin (descongelamiento, cambio y recongelamiento) y cómo se construye el diagrama de campo de fuerzas.</p>`,
        },
        {
          tipo: "Lectura",
          title: "3.2 Lectura: Desarrollo organizacional",
          duracion: 3,
          html: `<h2>Desarrollo organizacional (D.O.)</h2>
<blockquote>"El D.O. es la aplicación del conocimiento de las ciencias del comportamiento en un esfuerzo conjugado para mejorar la capacidad de una organización para confrontarse con el ambiente externo e incrementar su capacidad de solucionar problemas". Chiavenato (2006)</blockquote>
<table>
<thead><tr><th>Mejora</th><th>Desventajas</th></tr></thead>
<tbody>
<tr><td>
<ul>
<li>Motivación y productividad.</li>
<li>Calidad y satisfacción del trabajo.</li>
<li>Trabajo en equipo y resolución de conflictos.</li>
<li>Ausentismo y rotación.</li>
<li>Compromiso con los objetivos de la organización.</li>
</ul>
</td><td>
<ul>
<li>Consume tiempo.</li>
<li>Es costoso.</li>
<li>Existe posibilidad de fracaso.</li>
<li>Se puede invadir la privacidad.</li>
<li>La inversión se recupera a largo plazo.</li>
</ul>
</td></tr>
</tbody>
</table>`,
        },
        {
          tipo: "Lectura",
          title: "3.3 Lectura: El modelo de cambio de Kurt Lewin",
          duracion: 4,
          html: `<h2>Modelo de cambio de Kurt Lewin</h2>
<table>
<thead><tr><th>1. Descongelamiento</th><th>2. Cambio</th><th>3. Recongelamiento</th></tr></thead>
<tbody>
<tr><td>Ruptura de las acciones establecidas.</td><td>Transición hacia nuevas prácticas.</td><td>Establecimiento de las nuevas prácticas.</td></tr>
<tr><td>
<ul><li>Insatisfacción con el estado actual.</li><li>Percepción de la necesidad de cambio.</li><li>Evaluación del cambio.</li></ul>
</td><td>
<ul><li>Internalización del nuevo funcionamiento.</li><li>Resistencia al cambio y adaptación.</li></ul>
</td><td>
<ul><li>Aprobación del nuevo funcionamiento.</li><li>Mejoras tangibles.</li><li>Compromiso con los nuevos comportamientos.</li></ul>
</td></tr>
</tbody>
</table>
<p>Durante todo el proceso actúa un <strong>agente de cambio</strong>, que guía, acompaña y sostiene la transición. Recuerda que es uno de los 4 roles del gestor según Ulrich.</p>`,
        },
        {
          tipo: "Lectura",
          title: "3.4 Lectura: Cómo construir el diagrama de campo de fuerzas",
          duracion: 4,
          html: `<h2>Diagrama de campo de fuerzas (K. Lewin)</h2>
<p>El diagrama muestra el paso desde la <strong>situación actual</strong> a la <strong>situación deseada</strong> y las fuerzas que empujan o frenan ese cambio.</p>
<table>
<thead><tr><th>Elemento</th><th>Cómo se construye</th></tr></thead>
<tbody>
<tr><td><strong>Situación actual</strong></td><td>Es la posibilidad de mejora que existe. Se ubica entre las <strong>causas del árbol de problemas</strong>.</td></tr>
<tr><td><strong>Cambio deseado</strong></td><td>Es la propuesta de cambio en sí: lo que se implementará.</td></tr>
<tr><td><strong>Situación deseada</strong></td><td>Cómo debería verse la organización después. Pregúntate: ¿esto es lo que se quiere conseguir organizacionalmente?</td></tr>
<tr><td><strong>Fuerzas impulsoras</strong> (aceleradoras)</td><td>Situaciones <strong>reales</strong> que favorecen el cambio: acciones, conocimientos, cultura, personas, equipamiento, reglamentos, hábitos, etc.</td></tr>
<tr><td><strong>Fuerzas restrictivas</strong> (frenadoras)</td><td>Situaciones <strong>reales</strong> que dificultan la implementación del cambio.</td></tr>
</tbody>
</table>
<blockquote>Las fuerzas no pueden ser supuestos: su redacción debe ser justa, precisa y concisa.</blockquote>`,
        },
        {
          tipo: "ActividadHTML",
          title: "3.5 Actividad: Lewin y el campo de fuerzas",
          duracion: 4,
          quiz: [
            { num: 1, preg: "La gerencia muestra a los equipos datos de reclamos y pérdidas para que perciban que \"así no podemos seguir\". ¿En qué fase de Lewin están?", opA: "Recongelamiento", opB: "Descongelamiento", opC: "Cambio", ok: "B", fb: "Generar insatisfacción con el estado actual y percibir la necesidad de cambio es el descongelamiento." },
            { num: 2, preg: "Seis meses después, el nuevo procedimiento se incorpora al reglamento interno y a la inducción de los nuevos trabajadores. ¿Qué fase es?", opA: "Recongelamiento", opB: "Cambio", opC: "Descongelamiento", ok: "A", fb: "Establecer las nuevas prácticas y asegurar que se mantengan es el recongelamiento." },
            { num: 3, preg: "¿Cuál de estas es una fuerza restrictiva bien redactada?", opA: "Tal vez la gente no quiera cambiar", opB: "El 60% de los supervisores no ha usado nunca el software de planificación", opC: "Necesidad de más capacitación", ok: "B", fb: "Las fuerzas deben ser situaciones reales y concretas, no supuestos ni soluciones encubiertas." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 4 ─────────────────────────
    {
      subgrupo: "Parte B: Diseñar el cambio",
      title: "Lección 4: El plan de gestión del cambio",
      objetivo: "Estructurar un plan de gestión del cambio siguiendo las fases de Lewin, desde el contexto hasta el cierre.",
      items: [
        {
          tipo: "Video",
          title: "4.1 Cápsula: El plan de gestión del cambio, paso a paso",
          duracion: 4,
          html: `<p>Cómo se arma un plan de gestión del cambio siguiendo las fases de Lewin: desde el contexto y la comunicación hasta la implementación, la evaluación y la sostenibilidad.</p>`,
        },
        {
          tipo: "Lectura",
          title: "4.2 Lectura: Modelos de cambio organizacional",
          duracion: 3,
          html: `<h2>Tres modelos de cambio organizacional</h2>
<table>
<thead><tr><th>Modelo</th><th>Se enfoca en</th><th>Ejemplo</th></tr></thead>
<tbody>
<tr><td><strong>Proceso organizacional relacionado con cambios estructurales</strong></td><td>Cambios generados por la alta gerencia.</td><td>Cambios en los procedimientos de trabajo, en los productos o en la organización.</td></tr>
<tr><td><strong>Proceso organizacional relacionado con cambios en el comportamiento</strong></td><td>Capacitación. El método más utilizado es el juego de roles.</td><td>Talleres de liderazgo o de atención de público.</td></tr>
<tr><td><strong>Desarrollo organizacional</strong> (estructura + comportamiento)</td><td>Alto nivel de compromiso de cada persona, considerando los resultados estratégicos de la organización.</td><td>Programas integrales de cambio cultural.</td></tr>
</tbody>
</table>
<p>Un <strong>plan de gestión del cambio</strong> es un documento que detalla cómo una organización manejará los cambios en su estructura, procesos, cultura o tecnología.</p>`,
        },
        {
          tipo: "Lectura",
          title: "4.3 Lectura: Estructura del plan de gestión del cambio",
          duracion: 5,
          html: `<h2>Estructura del plan de gestión del cambio</h2>
<h3>1. Descongelamiento</h3>
<ul>
<li><strong>Contexto del cambio:</strong> describe el motivo, el alcance y los objetivos del plan, las partes interesadas clave y el agente de cambio.</li>
<li><strong>Análisis de la situación actual:</strong> evalúa el estado actual, las áreas afectadas e identifica propuestas de mejora.</li>
<li><strong>Definición del cambio:</strong> qué cambiará y por qué es necesario, metas y resultados esperados, y análisis de riesgos y oportunidades.</li>
<li><strong>Comunicación y participación:</strong> qué se comunicará, a quién y cómo; canales más efectivos para cada audiencia y estrategias para fomentar la participación.</li>
</ul>
<h3>2. Cambio</h3>
<ul>
<li><strong>Socialización del cambio:</strong> identificar obstáculos y resistencias, y dar a conocer cómo se implementará.</li>
<li><strong>Gestión del cambio:</strong> estrategias para mitigar riesgos y abordar la resistencia.</li>
<li><strong>Implementación:</strong> cronograma, responsables, recursos y monitoreo con ajustes.</li>
<li><strong>Evaluación:</strong> impacto según los objetivos, retroalimentación de trabajadores y partes interesadas, y lecciones aprendidas.</li>
</ul>
<h3>3. Recongelamiento</h3>
<ul>
<li><strong>Sostenibilidad del cambio:</strong> planes para que se mantenga a largo plazo, integrándolo a la cultura y a los procesos.</li>
<li><strong>Cierre:</strong> resumir resultados, agradecer a las partes interesadas y definir próximos pasos y seguimiento.</li>
</ul>
<blockquote>El plan es la hoja de ruta: la "forma en cómo se deben hacer las cosas". Debe adaptarse a cada organización y responder, sobre todo, a la pregunta: <strong>¿cómo hacemos el cambio?</strong></blockquote>`,
        },
        {
          tipo: "ActividadHTML",
          title: "4.4 Actividad: Arma el plan",
          duracion: 4,
          quiz: [
            { num: 1, preg: "\"Se definirán reuniones quincenales por área y un boletín mensual para informar avances a operarios y supervisores\". ¿A qué sección del plan corresponde?", opA: "Comunicación y participación", opB: "Cierre", opC: "Sostenibilidad del cambio", ok: "A", fb: "Definir qué se comunica, a quién y por qué canal es parte de comunicación y participación (descongelamiento)." },
            { num: 2, preg: "\"Se asigna una jefa de proyecto, un presupuesto y un cronograma de 6 meses con hitos mensuales\". ¿Qué sección es?", opA: "Contexto del cambio", opB: "Implementación del cambio", opC: "Evaluación del cambio", ok: "B", fb: "El cronograma, los responsables y los recursos son parte de la implementación." },
            { num: 3, preg: "\"El nuevo proceso se incorpora a los descriptores de cargo y a los indicadores anuales de cada área\". ¿Qué sección es?", opA: "Socialización del cambio", opB: "Análisis de la situación actual", opC: "Sostenibilidad del cambio", ok: "C", fb: "Integrar el cambio a los procesos y a la cultura para que perdure es la sostenibilidad (recongelamiento)." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 5: Desafío ─────────────────────────
    {
      subgrupo: "Parte C: Desafío en cascada · Módulos 1, 2 y 3",
      title: "Lección 5: Desafío final · Del diagnóstico al plan de cambio",
      objetivo:
        "Integrar los Módulos 1, 2 y 3: usar el diagnóstico del Caso Facultad para diseñar el cambio con el modelo de Lewin, el campo de fuerzas y el plan de gestión del cambio.",
      items: [
        {
          tipo: "Lectura",
          title: "5.1 Caso: La Facultad decide cambiar",
          duracion: 4,
          html: `<h2>Caso: La Facultad decide cambiar</h2>
<p>Retomamos el caso <em>"El desafío de enseñar en tiempos digitales"</em> del Módulo 2. Con la Matriz de Vester y el Árbol de Problemas, la Facultad identificó su problema central: <strong>metodologías de enseñanza poco efectivas para las nuevas generaciones</strong>. Entre sus causas están el <strong>uso excesivo del celular</strong>, la <strong>difícil atención en aula</strong>, la <strong>extensa preparación de material</strong> y la <strong>escasa articulación entre políticas y prácticas docentes</strong>.</p>
<p>El consejo de Facultad elige como solución implementar <strong>comunidades de práctica docente</strong>: grupos de profesores que diseñan juntos actividades activas, comparten materiales y reciben apoyo pedagógico.</p>
<p>Antes de partir, el equipo de gestión reúne información:</p>
<ul>
<li>Los profesores jóvenes ya usan metodologías activas y quieren compartirlas.</li>
<li>Varios académicos con más trayectoria dicen: "otra iniciativa más que nadie nos explicó para qué sirve".</li>
<li>La carga docente ya es alta y no hay horas asignadas para reunirse.</li>
<li>La dirección comprometió un fondo para contratar un asesor pedagógico.</li>
<li>Algunos profesores reconocen que lo que más los motivaría es sentir que crecen profesionalmente y que su trabajo es reconocido, más que un pago extra.</li>
</ul>
<p>Tú lideras el plan de gestión del cambio. Responde el desafío con este caso.</p>`,
        },
        {
          tipo: "ActividadHTML",
          title: "5.2 Desafío final en cascada: Módulos 1, 2 y 3",
          duracion: 10,
          html: `<p>Cada pregunta indica de qué módulo viene el concepto. Así repasas todo lo aprendido hasta ahora.</p>`,
          quiz: [
            { num: 1, preg: "[Módulo 1] Al liderar la implementación de las comunidades de práctica, ¿qué rol de Ulrich asumes principalmente?", opA: "Experto en administración y gestión", opB: "Agente de cambio", opC: "Socio estratégico", ok: "B", fb: "Impulsar el cambio, la cultura y el aprendizaje de los equipos es el rol de agente de cambio." },
            { num: 2, preg: "[Módulo 1] Las comunidades de práctica buscan que los docentes piensen y aprendan juntos. Según Senge, ¿qué disciplina fortalecen directamente?", opA: "Aprendizaje en equipo", opB: "Dominio personal", opC: "Ninguna, porque es un cambio técnico", ok: "A", fb: "Pensar y aprender juntos a partir del diálogo es el aprendizaje en equipo." },
            { num: 3, preg: "[Módulo 2] En el campo de fuerzas, ¿qué conviene poner como situación actual?", opA: "Las comunidades de práctica docente", opB: "Una causa del árbol, por ejemplo la escasa articulación entre políticas y prácticas docentes", opC: "Un efecto del árbol, por ejemplo la baja motivación estudiantil", ok: "B", fb: "La situación actual es la posibilidad de mejora y se ubica entre las causas del árbol de problemas." },
            { num: 4, preg: "[Módulo 3] \"La dirección comprometió un fondo para contratar un asesor pedagógico\". En el diagrama, esto es…", opA: "Una fuerza restrictiva", opB: "La situación deseada", opC: "Una fuerza impulsora", ok: "C", fb: "Es una situación real que favorece el cambio: fuerza impulsora." },
            { num: 5, preg: "[Módulo 3] \"La carga docente ya es alta y no hay horas asignadas para reunirse\". En el diagrama, esto es…", opA: "Una fuerza restrictiva", opB: "Una fuerza impulsora", opC: "El cambio deseado", ok: "A", fb: "Es una situación real que dificulta la implementación: fuerza restrictiva." },
            { num: 6, preg: "[Módulo 3] \"Otra iniciativa más que nadie nos explicó para qué sirve\". ¿Qué tipo de resistencia es y cómo se aborda?", opA: "No poder; se aborda con más recursos", opB: "No conocer; se aborda comunicando el propósito y los beneficios en la etapa de descongelamiento", opC: "No querer; se aborda con sanciones", ok: "B", fb: "Desconocer el porqué es resistencia por no conocer: se reduce con comunicación y participación desde el inicio." },
            { num: 7, preg: "[Módulo 3] Los profesores dicen que los motivaría crecer profesionalmente y ser reconocidos, más que un pago extra. ¿Qué teoría respalda diseñar incentivos de ese tipo?", opA: "Herzberg: son factores motivadores, no higiénicos", opB: "Teoría X: hay que controlarlos más", opC: "Maslow: solo importan las necesidades fisiológicas", ok: "A", fb: "Desarrollo profesional y reconocimiento son factores motivadores según Herzberg." },
            { num: 8, preg: "[Módulos 2 y 3] Para medir si el cambio funcionó en la evaluación del plan, ¿qué indicador conecta mejor con el árbol de problemas?", opA: "Cantidad de reuniones realizadas", opB: "Cambio en los efectos del árbol, como la motivación estudiantil y la sobrecarga docente", opC: "Número de correos enviados", ok: "B", fb: "Si se atacó una causa, deberían mejorar los efectos del árbol: esa es la evidencia de impacto." },
          ],
        },
      ],
    },
  ],
};
