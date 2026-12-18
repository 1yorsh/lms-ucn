/**
 * MÓDULO 4 · Áreas Funcionales: Subsistemas, Cargos y Competencias
 * Fuente: Clase 9 (Subsistemas de administración) y Clase 11 (Descriptor de cargo y diccionario de competencias).
 * Resultados de aprendizaje 2, 3 y 4 del programa.
 */
import { p, VIDEOS, type ModuloDef } from "./tipos";
import { M4 } from "./ampliacion";

export const MOD04: ModuloDef = {
  codigo: "MOD-04",
  title: "Áreas Funcionales: Subsistemas, Cargos y Competencias",
  descripcion:
    "Reconocer las áreas funcionales de la Gestión de Capital Humano, construir un análisis y descriptor de cargos como herramienta de diseño estructural y evaluar las brechas de competencias de los postulantes a un cargo.",
  orden: 4,
  leccionesReqDesafio: 4,
  modo: "completo",
  lecciones: [
    // ---------------------------------------------------------------- Lección 1
    {
      subgrupo: "Parte A: El sistema de Capital Humano",
      title: "Lección 1: Funciones y estilos de la Gestión de Capital Humano",
      objetivo: "Reconocer las funciones de la Gestión de Capital Humano y los estilos de administración de personas.",
      items: [
        { title: "1.1 Cápsula: ¿Qué hace el área de Capital Humano?", tipo: "Video", duracion: 3, video: VIDEOS.m4funciones },
        {
          title: "1.2 Lectura: Funciones y estilos de la GCH",
          tipo: "Lectura",
          duracion: 5,
          html: `<h2>Administrar personas</h2>
<p><strong>Administrar</strong> consiste en integrar y coordinar los recursos organizacionales para alcanzar los objetivos definidos de la manera más eficaz y eficiente posible. Las personas están en todas las áreas y niveles, y son el único recurso <strong>vivo y dinámico</strong> de la organización. De ahí nace el área de Recursos Humanos, hoy llamada área de <strong>Capital Humano o Personas</strong>.</p>
<h2>Características de la GCH</h2>
<table>
<tbody>
<tr><td><strong>Mediadora</strong></td><td>Satisface necesidades de los trabajadores para obtener los objetivos de la organización.</td></tr>
<tr><td><strong>Asesora</strong></td><td>Informa y apoya el manejo de los puestos y de las personas que los ocupan.</td></tr>
<tr><td><strong>Polivalente</strong></td><td>Desarrolla diferentes roles dentro de la institución.</td></tr>
<tr><td><strong>Flexible</strong></td><td>Se adapta a los requerimientos de la organización y las personas.</td></tr>
</tbody>
</table>
<h2>Las 5 funciones</h2>
<ol>
<li><strong>Obtención, alimentación o provisión:</strong> captar personal del mercado laboral cuando hay que llenar un cargo.</li>
<li><strong>Aplicación:</strong> que la persona aumente su productividad en el tiempo.</li>
<li><strong>Mantención:</strong> mantener y fidelizar a los trabajadores.</li>
<li><strong>Desarrollo:</strong> potenciar y optimizar a las personas fidelizadas.</li>
<li><strong>Seguimiento y control:</strong> evaluar y adecuar políticas y procedimientos para mejorar.</li>
</ol>
<h2>Estilos de administración</h2>
<ul>
<li><strong>Teoría X e Y (McGregor):</strong> X es la concepción tradicional, autocrática, impositiva y autoritaria; Y es la nueva concepción, democrática, consultiva y participativa.</li>
<li><strong>Teoría Z (Ouchi):</strong> la productividad es más una cuestión de administración de personas que de tecnología; se basa en la confianza.</li>
<li><strong>Sistemas de Likert:</strong> 1 autoritario-coercitivo · 2 autoritario-benévolo · 3 consultivo · 4 participativo de grupo. Cuanto más cerca del <strong>sistema 4</strong>, mayor probabilidad de productividad alta.</li>
</ul>`,
        },
        M4.l1.lectura,
        M4.l1.actividad,
        {
          title: "1.5 Actividad: Funciones y estilos",
          tipo: "ActividadHTML",
          duracion: 5,
          html: `<p>Identifica la función o el estilo de administración en cada caso.</p>`,
          quiz: [
            p(1, "Satisfacer las necesidades de los trabajadores para lograr los objetivos de la organización es la característica…", "Mediadora", "Asesora", "Flexible", "A", "La GCH media entre lo que necesitan las personas y lo que necesita la organización."),
            p(2, "Mantener y fidelizar a los trabajadores corresponde a la función de…", "Obtención", "Mantención", "Aplicación", "B", "La mantención busca que las personas se queden en la organización."),
            p(3, "Captar personal del mercado laboral cuando se necesita llenar un cargo corresponde a la función de…", "Desarrollo", "Seguimiento y control", "Obtención o provisión", "C", "Es la puerta de entrada de las personas a la organización."),
            p(4, "Según Likert, ¿qué sistema de administración se asocia a una mayor probabilidad de productividad alta?", "Sistema 1, autoritario-coercitivo", "Sistema 4, participativo de grupo", "Sistema 2, autoritario-benévolo", "B", "Cuanto más cerca del sistema 4, mayor la probabilidad de alta productividad."),
            p(5, "Un estilo democrático, consultivo y participativo corresponde a…", "La teoría Y de McGregor", "La teoría X de McGregor", "El sistema 1 de Likert", "A", "La teoría Y es la nueva concepción de la administración de personas."),
            p(6, "Evaluar y adecuar las políticas y procedimientos de personas para mejorarlos corresponde a la función de…", "Aplicación", "Desarrollo", "Seguimiento y control", "C", "Es la función que cierra el ciclo y permite mejorar."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 2
    {
      subgrupo: "Parte A: El sistema de Capital Humano",
      title: "Lección 2: Los 5 subsistemas de la Gestión de Capital Humano",
      objetivo: "Reconocer los subsistemas de integración, organización, retención, desarrollo y auditoría, y sus procesos.",
      items: [
        { title: "2.1 Cápsula: Integración y organización: ¿quién trabajará aquí y qué hará?", tipo: "Video", duracion: 3, video: VIDEOS.m4integracion },
        { title: "2.2 Cápsula: Retención, desarrollo y auditoría", tipo: "Video", duracion: 3, video: VIDEOS.m4retencion },
        {
          title: "2.3 Lectura: Los 5 subsistemas",
          tipo: "Lectura",
          duracion: 7,
          html: `<h2>Los subsistemas de la Gestión de Capital Humano</h2>
<table>
<thead><tr><th>Subsistema</th><th>Responde a…</th><th>Procesos</th></tr></thead>
<tbody>
<tr><td><strong>Integración</strong></td><td>¿Quién trabajará en la organización?</td><td>1° Investigación de mercado · 2° Reclutamiento · 3° Selección de personal</td></tr>
<tr><td><strong>Organización</strong></td><td>¿Qué harán las personas en la organización?</td><td>1° Programa de inducción · 2° Diseño de puestos · 3° Evaluación de desempeño</td></tr>
<tr><td><strong>Retención</strong></td><td>¿Cómo retener a las personas?</td><td>1° Remuneración · 2° Prestaciones sociales · 3° Higiene y seguridad · 4° Relaciones sindicales</td></tr>
<tr><td><strong>Desarrollo</strong></td><td>¿Cómo preparar y desarrollar a las personas?</td><td>1° Capacitación · 2° Desarrollo organizacional</td></tr>
<tr><td><strong>Auditoría</strong></td><td>¿Cómo saber qué hacen las personas?</td><td>1° Sistema de información · 2° Controles y auditorías de personal</td></tr>
</tbody>
</table>
<h3>Integración</h3>
<p>Debe ser ágil, flexible, vivo y adaptable, idealmente descentralizado. El <strong>reclutamiento</strong> es la antesala de la selección. La <strong>selección</strong> es un proceso de <strong>comparación y decisión</strong>: elegir a la persona adecuada para el sitio adecuado. Se suele usar más de una técnica (entrevistas, pruebas de conocimiento, exámenes psicológicos y de personalidad, técnicas de simulación).</p>
<h3>Organización</h3>
<p>Debe ser ordenado, claro y específico. El <strong>diseño de puestos</strong> establece cuatro condiciones: contenido del puesto, métodos y procedimientos de trabajo, relación con las jerarquías y relación con los subordinados. La <strong>evaluación de desempeño</strong> estimula las cualidades de la persona; de nada sirve si el evaluado no la conoce.</p>
<h3>Retención</h3>
<ul>
<li><strong>Remuneración:</strong> salarios, premios e incentivos financieros y extrafinancieros.</li>
<li><strong>Prestaciones sociales:</strong> planes de prestaciones y servicios sociales.</li>
<li><strong>Higiene y seguridad:</strong> ambiente laboral agradable y seguro. La higiene laboral es eminentemente <strong>preventiva</strong>: busca la salud y comodidad del trabajador.</li>
<li><strong>Relaciones sindicales:</strong> políticas <em>paternalista</em> (acepta rápido las reivindicaciones), <em>autocrática</em> (rígida e impositiva), <em>de reciprocidad</em> (se resuelve entre dirección y sindicato) y <em>participativa</em> (consenso, estrictamente preventiva).</li>
</ul>
<h3>Desarrollo</h3>
<p><strong>Capacitación</strong> y <strong>desarrollo organizacional</strong> (DO, visto en el Módulo 3): aumentar la confianza, enfrentar los problemas en vez de ocultarlos, abrir las comunicaciones y buscar soluciones sinérgicas.</p>
<h3>Auditoría</h3>
<p>Un <strong>sistema de información</strong> reúne, procesa, almacena y difunde datos del personal para tomar mejores decisiones. El <strong>control de personal</strong> analiza las políticas y prácticas de personas, evalúa su funcionamiento y sugiere mejoras.</p>
<p><strong>Para profundizar:</strong> Chiavenato, <em>Administración de Recursos Humanos</em>, caps. 4 al 17.</p>`,
        },
        M4.l2.lectura,
        M4.l2.actividad,
        {
          title: "2.6 Actividad: ¿Qué subsistema es?",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Identifica el subsistema o el concepto correspondiente.</p>`,
          quiz: [
            p(1, "¿Qué pregunta responde el subsistema de integración?", "¿Quién trabajará en la organización?", "¿Cómo retener a las personas?", "¿Qué harán las personas?", "A", "Integra investigación de mercado, reclutamiento y selección."),
            p(2, "El programa de inducción, el diseño de puestos y la evaluación de desempeño pertenecen al subsistema de…", "Retención", "Organización", "Auditoría", "B", "El subsistema de organización define qué harán las personas."),
            p(3, "Remuneraciones, prestaciones sociales, higiene y seguridad, y relaciones sindicales pertenecen al subsistema de…", "Desarrollo", "Integración", "Retención", "C", "Son las palancas para que las personas quieran quedarse."),
            p(4, "La capacitación y el desarrollo organizacional pertenecen al subsistema de…", "Desarrollo", "Organización", "Auditoría", "A", "Preparan y desarrollan a las personas en la organización."),
            p(5, "Un banco de datos del personal y las auditorías de las prácticas de personas pertenecen al subsistema de…", "Retención", "Auditoría", "Integración", "B", "Permiten saber qué hacen las personas y mejorar las políticas."),
            p(6, "Una política sindical basada en el consenso de las partes y estrictamente preventiva es…", "Paternalista", "Autocrática", "Participativa", "C", "La política participativa involucra al sindicato, los trabajadores y la organización."),
            p(7, "La higiene laboral tiene un carácter eminentemente…", "Correctivo", "Preventivo", "Sancionador", "B", "Busca evitar que el trabajador se enferme o se ausente."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 3
    {
      subgrupo: "Parte B: Cargos y competencias",
      title: "Lección 3: Selección y brechas de competencias",
      objetivo: "Aplicar técnicas de selección y evaluar las brechas de competencias de los postulantes a un cargo.",
      items: [
        {
          title: "3.1 Lectura: Seleccionar por competencias",
          tipo: "Lectura",
          duracion: 6,
          html: `<h2>La selección: comparar y decidir</h2>
<p>La selección compara los <strong>requisitos del cargo</strong> con las <strong>características de cada candidato</strong>, y luego decide a quién contratar.</p>
<h2>Técnicas de selección</h2>
<table>
<thead><tr><th>Técnica</th><th>Para qué sirve</th></tr></thead>
<tbody>
<tr><td><strong>Entrevista</strong></td><td>La técnica más usada. Tiene 5 etapas: preparación, ambiente, desarrollo, cierre y evaluación del candidato.</td></tr>
<tr><td><strong>Pruebas de conocimiento</strong></td><td>Miden el grado técnico.</td></tr>
<tr><td><strong>Exámenes psicológicos</strong></td><td>Evalúan aptitudes y desarrollo mental con una medida objetiva y estandarizada.</td></tr>
<tr><td><strong>Exámenes de personalidad</strong></td><td>Analizan rasgos de la personalidad.</td></tr>
<tr><td><strong>Técnicas de simulación</strong></td><td>Juego de roles (role-playing) que recrea situaciones reales del cargo.</td></tr>
</tbody>
</table>
<h2>Tipos de competencias</h2>
<ul>
<li><strong>Básicas:</strong> las que cualquier persona necesita para desenvolverse (comunicarse, leer, calcular).</li>
<li><strong>Técnicas, funcionales o específicas:</strong> propias de un cargo u oficio (por ejemplo, manejo de un software de costos).</li>
<li><strong>Genéricas o transversales:</strong> sirven en muchos cargos (trabajo en equipo, liderazgo, comunicación).</li>
</ul>
<h2>¿Cómo se calcula una brecha?</h2>
<p><strong>Brecha = nivel requerido por el cargo − nivel observado en el candidato.</strong> Si es positiva, la persona necesita desarrollo en esa competencia.</p>
<table>
<thead><tr><th>Competencia</th><th>Requerido</th><th>Candidata</th><th>Brecha</th></tr></thead>
<tbody>
<tr><td>Liderazgo</td><td>4</td><td>2</td><td><strong>2</strong></td></tr>
<tr><td>Excel avanzado</td><td>3</td><td>3</td><td>0</td></tr>
<tr><td>Trabajo en equipo</td><td>3</td><td>4</td><td>0 (supera)</td></tr>
</tbody>
</table>
<blockquote>Una buena decisión de contratación no busca a «la persona perfecta», sino la de menor brecha en las competencias <strong>críticas</strong> del cargo y con potencial para cerrar el resto.</blockquote>`,
        },
        M4.l3.lectura,
        M4.l3.actividad,
        {
          title: "3.4 Actividad: Evalúa a los postulantes",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Aplica las técnicas de selección y el cálculo de brechas.</p>`,
          quiz: [
            p(1, "La selección de personal es, ante todo, un proceso de…", "Comparación y decisión", "Capacitación", "Remuneración", "A", "Se comparan los requisitos del cargo con los candidatos y se decide."),
            p(2, "¿Cuál es la técnica de selección más usada?", "Exámenes de personalidad", "La entrevista", "Técnicas de simulación", "B", "La entrevista es la técnica más utilizada en los procesos de selección."),
            p(3, "Pedirle al candidato que resuelva un conflicto con un «cliente molesto» interpretado por un evaluador es una…", "Prueba de conocimiento", "Entrevista de cierre", "Técnica de simulación (role-playing)", "C", "Recrea una situación real del cargo para observar la conducta."),
            p(4, "El manejo de un software de costos para un analista financiero es una competencia…", "Técnica o específica", "Básica", "Genérica", "A", "Es propia del cargo y su oficio."),
            p(5, "El trabajo en equipo y la comunicación, útiles en casi cualquier cargo, son competencias…", "Técnicas", "Genéricas o transversales", "Básicas", "B", "Atraviesan muchos cargos de la organización."),
            p(6, "El cargo exige nivel 4 en liderazgo y la candidata muestra nivel 2. ¿Cuál es la brecha?", "No hay brecha", "6 niveles", "2 niveles: requiere desarrollo", "C", "Brecha = requerido − observado = 4 − 2 = 2."),
            p(7, "¿Cuál es el orden correcto de las etapas de la entrevista de selección?", "Preparación, ambiente, desarrollo, cierre y evaluación", "Evaluación, preparación, cierre, desarrollo y ambiente", "Cierre, desarrollo, preparación, ambiente y evaluación", "A", "La entrevista se prepara, se crea un ambiente adecuado, se desarrolla, se cierra y luego se evalúa al candidato."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 4
    {
      subgrupo: "Parte B: Cargos y competencias",
      title: "Lección 4: Descriptor de cargo y diccionario de competencias",
      objetivo: "Construir un descriptor y análisis de cargo, y reconocer la metodología para elaborar un diccionario de competencias.",
      items: [
        { title: "4.1 Cápsula: Cómo se construye un descriptor de cargo", tipo: "Video", duracion: 4, video: VIDEOS.m4descriptor },
        {
          title: "4.2 Lectura: El cargo y su descriptor",
          tipo: "Lectura",
          duracion: 6,
          html: `<h2>¿Qué es un cargo?</h2>
<p>Las personas trabajan en las organizaciones a través de los cargos que ocupan. Un cargo es un <strong>conjunto de funciones con una posición definida en la estructura organizacional</strong>; nace de la división del trabajo y determina el rol de las personas.</p>
<ul>
<li><strong>Tareas:</strong> actividades que ejecuta el ocupante del cargo.</li>
<li><strong>Atribuciones:</strong> facultades o poder que se pueden ejercer; tareas más sofisticadas.</li>
<li><strong>Funciones:</strong> conjunto de tareas y/o atribuciones.</li>
</ul>
<h2>Diseñar un cargo: 4 condiciones</h2>
<ol>
<li><strong>Contenido del cargo:</strong> tareas, atribuciones y competencias.</li>
<li><strong>Métodos y procesos:</strong> cómo deberá cumplirlas.</li>
<li><strong>Responsabilidad:</strong> a quién reporta (relación con su jefe).</li>
<li><strong>Autoridad:</strong> a quién supervisa o dirige (relación con subordinados).</li>
</ol>
<h2>El descriptor de cargo</h2>
<p>Documento escrito que <strong>identifica y define un puesto</strong> según las necesidades de la organización: obligaciones, responsabilidades, competencias, nivel educacional, etc.</p>
<table>
<thead><tr><th>Descripción del cargo (aspectos intrínsecos)</th><th>Análisis del cargo (aspectos extrínsecos)</th></tr></thead>
<tbody>
<tr><td>1. Nombre del cargo<br/>2. Posición en el organigrama: nivel, subordinación, supervisión, comunicaciones colaterales<br/>3. Contenido del cargo: tareas o atribuciones diarias, semanales, mensuales, anuales o esporádicas</td><td>1. Requisitos intelectuales: instrucción, experiencia, iniciativa, aptitudes<br/>2. Requisitos físicos: esfuerzo, concentración, constitución física<br/>3. Responsabilidades implícitas: por supervisión, materiales y equipos, métodos, dinero y documentos, información confidencial, seguridad de terceros<br/>4. Condiciones de trabajo: ambiente y riesgos inherentes</td></tr>
</tbody>
</table>
<h2>Diccionario de competencias</h2>
<p>Define las competencias de la organización y sus niveles. Permite un análisis adecuado de puestos y personas para la <strong>selección, asignación, rotación interna, desarrollo, valoración del desempeño, ascenso o desvinculación</strong>, con herramientas como centros de evaluación y la evaluación 360°.</p>
<p><strong>Metodología en 8 pasos:</strong></p>
<ol>
<li>Definir la totalidad de cargos de la compañía.</li>
<li>Recolectar información con directivos, jefes de área y empleados expertos por cargo.</li>
<li>Consolidar la mayor cantidad de competencias identificadas.</li>
<li>Reunirse con la alta gerencia para definir las competencias y sus niveles.</li>
<li>Definir en detalle cada competencia, sus niveles e indicadores conductuales.</li>
<li>Realizar un comité de aprobación (alta gerencia, jefes de área y expertos).</li>
<li>Ajustar los perfiles de cargo y documentos relacionados.</li>
<li>Socializar las competencias en toda la organización.</li>
</ol>
<p><strong>Para profundizar:</strong> Chiavenato, <em>Administración de Recursos Humanos</em>, caps. 4 y 5.</p>`,
        },
        M4.l4.lectura,
        M4.l4.actividad,
        {
          title: "4.5 Actividad: Arma el descriptor",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Ubica cada elemento en el descriptor o en el diccionario de competencias.</p>`,
          quiz: [
            p(1, "Las actividades que ejecuta el ocupante de un cargo se llaman…", "Atribuciones", "Tareas", "Funciones", "B", "Las tareas son las actividades; las atribuciones son facultades más sofisticadas."),
            p(2, "Las facultades o el poder que el ocupante del cargo puede ejercer se llaman…", "Atribuciones", "Tareas", "Requisitos físicos", "A", "Son tareas un poco más sofisticadas, asociadas a poder o capacidad de decisión."),
            p(3, "El documento escrito que identifica y define un puesto (obligaciones, responsabilidades, competencias, nivel educacional) es…", "El diccionario de competencias", "El contrato colectivo", "El descriptor de cargo", "C", "El descriptor de cargo define el puesto según las necesidades de la organización."),
            p(4, "Indicar a quién reporta el ocupante del cargo corresponde a la condición de…", "Contenido del cargo", "Responsabilidad (relación con su jefe)", "Autoridad (relación con subordinados)", "B", "La responsabilidad define la relación con la jefatura."),
            p(5, "Requisitos intelectuales y físicos, responsabilidades implícitas y condiciones de trabajo forman parte de…", "El análisis del cargo (aspectos extrínsecos)", "La descripción del cargo (aspectos intrínsecos)", "El reclutamiento", "A", "El análisis especifica qué se requiere para desempeñar el cargo."),
            p(6, "¿Cuál es el primer paso para construir un diccionario de competencias?", "Socializar las competencias", "Formar el comité de aprobación", "Definir la totalidad de cargos de la compañía", "C", "Todo parte por conocer los cargos de la organización."),
            p(7, "Una vez aprobadas las definiciones de competencias, ¿qué corresponde hacer?", "Ajustar los perfiles de cargo y socializar las competencias en la organización", "Despedir a quienes no las cumplan", "Volver a definir los cargos desde cero", "A", "Se actualizan los documentos y se comunica a toda la organización."),
            p(8, "Los tres tipos de competencias son…", "Duras, blandas y digitales", "Básicas, técnicas (específicas) y genéricas (transversales)", "Individuales, grupales y organizacionales", "B", "Es la clasificación vista en la clase de diccionario de competencias."),
          ],
        },
        M4.l4.hito,
      ],
    },
    // ---------------------------------------------------------------- Desafío final
    {
      subgrupo: "Desafío final del módulo",
      title: "Desafío final integrador: Un nuevo cargo para Sigma",
      objetivo:
        "Integrar los cuatro módulos: diseñar y cubrir un cargo clave para el plan de cambio de Producciones Sigma, evaluando brechas de competencias y conectando el rol del gestor, el diagnóstico, la gestión del cambio y los subsistemas.",
      items: [
        {
          title: "5.1 Caso: Supervisor(a) de Mejora Continua",
          tipo: "Lectura",
          duracion: 7,
          html: `<h2>Caso integrador: un nuevo cargo para Producciones Sigma</h2>
<p><em>Continúa el caso del Módulo 3. Los datos de los candidatos son ficticios.</em></p>
<p>Tras el diagnóstico, el árbol de problemas identificó como causa clave a los <strong>mandos medios con baja disposición a capacitar a sus equipos</strong>, y la gerencia aprobó un plan de cambio para <strong>digitalizar el control de producción</strong>. Para liderarlo en planta, el área de personas propone crear el cargo de <strong>Supervisor(a) de Mejora Continua</strong>.</p>
<h3>Borrador del descriptor de cargo</h3>
<table>
<tbody>
<tr><td><strong>Nombre del cargo</strong></td><td>Supervisor(a) de Mejora Continua</td></tr>
<tr><td><strong>Posición</strong></td><td>Reporta al Jefe de Planta. Supervisa a 12 operarios. Se coordina con Calidad y TI.</td></tr>
<tr><td><strong>Contenido del cargo</strong></td><td>Diario: revisar indicadores de producción en el nuevo software. Semanal: talleres de mejora con los equipos. Mensual: informe de avance del plan de cambio.</td></tr>
<tr><td><strong>Requisitos</strong></td><td>Ingeniería o técnico en producción; 3 años de experiencia en planta.</td></tr>
<tr><td><strong>Condiciones de trabajo</strong></td><td>Planta con ruido y turnos rotativos; riesgos mecánicos.</td></tr>
</tbody>
</table>
<h3>Competencias requeridas y candidatos (escala 1 a 4)</h3>
<table>
<thead><tr><th>Competencia</th><th>Requerido</th><th>Candidata A (interna)</th><th>Candidato B (externo)</th></tr></thead>
<tbody>
<tr><td>Liderazgo</td><td>4</td><td>3</td><td>4</td></tr>
<tr><td>Gestión del cambio</td><td>4</td><td>2</td><td>4</td></tr>
<tr><td>Metodologías de mejora continua</td><td>3</td><td>3</td><td>2</td></tr>
<tr><td>Herramientas digitales</td><td>3</td><td>1</td><td>3</td></tr>
</tbody>
</table>
<p>La candidata A lleva 10 años en Sigma y conoce a todos los operarios. El candidato B viene de otra empresa automotriz donde lideró una digitalización.</p>
<blockquote><strong>Instrucciones:</strong> este desafío integra los cuatro módulos. La parte 1 se centra en el cargo y la selección; la parte 2 conecta con los módulos anteriores.</blockquote>`,
        },
        {
          title: "5.2 Desafío parte 1: El cargo y la selección",
          tipo: "ActividadHTML",
          duracion: 7,
          html: `<p>Usa el borrador del descriptor y la tabla de competencias.</p>`,
          quiz: [
            p(1, "«Reporta al Jefe de Planta; supervisa a 12 operarios» corresponde, en el descriptor, a…", "La posición del cargo: nivel, subordinación y supervisión (aspectos intrínsecos)", "Las condiciones de trabajo", "Los requisitos físicos", "A", "Ubica el cargo en el organigrama y define sus relaciones."),
            p(2, "«Planta con ruido y turnos rotativos; riesgos mecánicos» corresponde a…", "El contenido del cargo", "Las condiciones de trabajo del análisis de cargo (aspectos extrínsecos)", "Las responsabilidades implícitas", "B", "Ambiente de trabajo y riesgos inherentes son condiciones de trabajo."),
            p(3, "¿Qué candidato tiene la menor brecha total respecto de lo requerido?", "Candidata A", "Ambos tienen la misma brecha", "Candidato B", "C", "A: 1 + 2 + 0 + 2 = 5. B: 0 + 0 + 1 + 0 = 1. El candidato B tiene menor brecha."),
            p(4, "¿Cuál es la brecha de la candidata A en «gestión del cambio»?", "2 niveles", "0 niveles", "4 niveles", "A", "Requerido 4 − observado 2 = 2."),
            p(5, "Para observar cómo cada candidato enfrenta a un mando medio que se resiste al software, ¿qué técnica conviene?", "Prueba de conocimiento", "Técnica de simulación (role-playing)", "Examen psicológico", "B", "La simulación recrea la situación real del cargo."),
            p(6, "Publicar la vacante y atraer postulantes internos y externos es parte del subsistema de…", "Retención", "Auditoría", "Integración (reclutamiento)", "C", "El reclutamiento es la antesala de la selección."),
          ],
        },
        {
          title: "5.3 Desafío parte 2: Todo el curso en un cargo",
          tipo: "ActividadHTML",
          duracion: 8,
          html: `<p>Conecta el nuevo cargo con lo aprendido en los Módulos 1, 2 y 3.</p>`,
          quiz: [
            p(1, "(Módulo 1) Al proponer este cargo para sostener la estrategia de digitalización, el área de personas actúa como…", "Socio estratégico", "Experto en administración y gestión", "Socio de los trabajadores", "A", "Alinea la dotación de personas con la estrategia de la empresa."),
            p(2, "(Módulo 2) El cargo apunta a una causa del árbol de problemas. En la Matriz de Vester, ¿sobre qué problemas conviene actuar para cambiar el sistema?", "Pasivos (dependientes), porque son efectos", "Activos o críticos, porque tienen alta influencia", "Indiferentes, porque son fáciles", "B", "Actuar sobre problemas de alta influencia produce cambios en el resto del sistema."),
            p(3, "(Módulo 3) El nuevo supervisor deberá asegurar que los equipos no vuelvan a los métodos antiguos. ¿En qué etapa de Lewin trabaja?", "Descongelamiento", "Cambio", "Recongelamiento", "C", "Consolidar y sostener las nuevas prácticas es recongelar."),
            p(4, "(Módulo 3) Para que los operarios se motiven con la digitalización, según Herzberg conviene reforzar…", "Solo el salario", "Factores motivadores, como el desarrollo profesional y el reconocimiento", "Un control más estricto (teoría X)", "B", "El salario evita la insatisfacción; los motivadores generan motivación."),
            p(5, "(Módulo 4) Ofrecer al nuevo supervisor un plan de incentivos y beneficios para que se quede corresponde al subsistema de…", "Retención", "Integración", "Auditoría", "A", "Remuneración y prestaciones son parte de la retención."),
            p(6, "(Módulo 4) Revisar a los seis meses si el supervisor cumple los objetivos del cargo corresponde a…", "La capacitación (desarrollo)", "La investigación de mercado (integración)", "La evaluación de desempeño (organización)", "C", "La evaluación de desempeño es parte del subsistema de organización y debe comunicarse al evaluado."),
            p(7, "(Módulos 1 y 4) Si se elige a la candidata A, con 10 años en la empresa, y se le da un plan de desarrollo para cerrar sus brechas, la empresa demuestra una visión de…", "Recurso humano", "Capital humano", "Relaciones industriales", "B", "Invertir en el desarrollo de una persona para aumentar su valor es la visión de capital humano."),
          ],
        },
      ],
    },
  ],
};
