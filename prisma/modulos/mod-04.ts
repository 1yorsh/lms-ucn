import type { ModuloDef } from "./tipos";

/** MOD-04 · Clases 9 y 11 (RA2: áreas funcionales; RA3: descriptor de cargos; RA4: brechas de competencias). */
export const MOD_04: ModuloDef = {
  codigo: "MOD-04",
  title: "Subsistemas de Capital Humano y Diseño de Cargos",
  descripcion:
    "Reconocer las áreas funcionales de la Gestión de Capital Humano a través de sus subsistemas (integración, organización, retención, desarrollo y auditoría) y construir un descriptor de cargo apoyado en un diccionario de competencias como herramienta de diseño estructural.",
  orden: 4,
  leccionesReqDesafio: 4,
  lecciones: [
    // ───────────────────────── Lección 1 ─────────────────────────
    {
      subgrupo: "Parte A: El sistema de Capital Humano",
      title: "Lección 1: Funciones y estilos de la Gestión de Capital Humano",
      objetivo: "Describir las funciones de la Gestión de Capital Humano y comparar los estilos de administración de personas.",
      items: [
        {
          tipo: "Video",
          title: "1.1 Cápsula: ¿Qué hace el área de Capital Humano?",
          duracion: 4,
          html: `<p>Las funciones de la Gestión de Capital Humano (mediadora, asesora, flexible y polivalente), sus cinco funciones operativas y los estilos de administración de McGregor, Ouchi y Likert.</p>`,
        },
        {
          tipo: "Lectura",
          title: "1.2 Lectura: Funciones de la Gestión de Capital Humano",
          duracion: 4,
          html: `<h2>¿Qué hace la Gestión de Capital Humano?</h2>
<table>
<thead><tr><th>Función</th><th>Descripción</th></tr></thead>
<tbody>
<tr><td><strong>Mediadora</strong></td><td>Satisface necesidades de los trabajadores para obtener los objetivos de la organización.</td></tr>
<tr><td><strong>Asesora</strong></td><td>Informa y apoya el manejo de los puestos laborales y de las personas que los ocupan.</td></tr>
<tr><td><strong>Flexible</strong></td><td>Se adapta a los requerimientos de la organización y de las personas.</td></tr>
<tr><td><strong>Polivalente</strong></td><td>Desarrolla diferentes roles dentro de una institución.</td></tr>
</tbody>
</table>
<h3>Las cinco funciones operativas</h3>
<ol>
<li><strong>Obtención, alimentación o provisión:</strong> captar personas del mercado laboral cuando hay que llenar un cargo.</li>
<li><strong>Aplicación:</strong> que la persona aumente su productividad en el tiempo dentro de la organización.</li>
<li><strong>Mantención:</strong> mantener y fidelizar a los trabajadores.</li>
<li><strong>Desarrollo:</strong> potenciar y optimizar a las personas fidelizadas.</li>
<li><strong>Seguimiento y control:</strong> evaluar y adecuar las políticas y procedimientos para mejorar.</li>
</ol>
<p><strong>Administrar</strong> consiste en integrar y coordinar los recursos organizacionales para alcanzar los objetivos de la manera más eficaz y eficiente posible. Las personas están en todas las áreas y niveles, y son el único recurso vivo y dinámico de la organización.</p>`,
        },
        {
          tipo: "Lectura",
          title: "1.3 Lectura: Estilos de administración de personas",
          duracion: 3,
          html: `<h2>Estilos de administración del capital humano</h2>
<table>
<thead><tr><th>Autor</th><th>Estilos</th></tr></thead>
<tbody>
<tr><td><strong>McGregor</strong></td><td><strong>Teoría X:</strong> concepción tradicional, autocrática, impositiva y autoritaria.<br><strong>Teoría Y:</strong> nueva concepción, democrática, consultiva y participativa.</td></tr>
<tr><td><strong>Ouchi</strong></td><td><strong>Teoría Z:</strong> la productividad es más una cuestión de administración de personas que de tecnología, con una visión competitiva asociada a la confianza.</td></tr>
<tr><td><strong>Likert</strong></td><td>Cuatro sistemas: <strong>1</strong> autoritario-coercitivo, <strong>2</strong> autoritario-benévolo, <strong>3</strong> consultivo y <strong>4</strong> participativo de grupo.</td></tr>
</tbody>
</table>
<blockquote>Cuanto más cerca del sistema 4 de Likert esté el estilo de administración, mayor es la probabilidad de una productividad alta.</blockquote>`,
        },
        {
          tipo: "ActividadHTML",
          title: "1.4 Actividad: Funciones y estilos",
          duracion: 4,
          quiz: [
            { num: 1, preg: "El área de personas diseña un plan de beneficios y actividades para que los buenos trabajadores no se vayan a la competencia. ¿Qué función operativa cumple?", opA: "Obtención o provisión", opB: "Mantención", opC: "Seguimiento y control", ok: "B", fb: "Mantener y fidelizar a los trabajadores es la función de mantención." },
            { num: 2, preg: "En una empresa la jefatura decide sola, pero se preocupa por el bienestar de su equipo y lo trata con amabilidad. Según Likert, ¿qué sistema es?", opA: "Sistema 2: autoritario-benévolo", opB: "Sistema 4: participativo de grupo", opC: "Sistema 3: consultivo", ok: "A", fb: "Decisiones centralizadas con trato paternal corresponden al sistema autoritario-benévolo." },
            { num: 3, preg: "El área de personas revisa cada año si sus políticas de contratación y capacitación están dando resultados y las ajusta. ¿Qué función cumple?", opA: "Aplicación", opB: "Desarrollo", opC: "Seguimiento y control", ok: "C", fb: "Evaluar y adecuar políticas y procedimientos para mejorar es seguimiento y control." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 2 ─────────────────────────
    {
      subgrupo: "Parte A: El sistema de Capital Humano",
      title: "Lección 2: Subsistemas de integración y organización",
      objetivo: "Explicar cómo se integra a las personas (reclutamiento y selección) y cómo se organiza su trabajo (diseño de puestos, inducción y evaluación del desempeño).",
      items: [
        {
          tipo: "Video",
          title: "2.1 Cápsula: ¿Quién trabajará aquí y qué hará?",
          duracion: 4,
          html: `<p>El subsistema de integración responde a ¿quién trabajará en la organización?, y el de organización responde a ¿qué harán las personas en la organización?</p>`,
        },
        {
          tipo: "Lectura",
          title: "2.2 Lectura: Subsistema de integración",
          duracion: 5,
          html: `<h2>Subsistema de integración</h2>
<p>Responde a: <strong>¿quién trabajará en la organización?</strong> El proceso debe ser ágil, flexible, vivo y adaptable, y conviene descentralizarlo.</p>
<ol>
<li><strong>Investigación de mercado</strong> de personas.</li>
<li><strong>Reclutamiento:</strong> es la antesala de la selección. Atrae candidatos para el cargo.</li>
<li><strong>Selección:</strong> elegir a la persona adecuada para el lugar adecuado. Es un proceso de <strong>comparación</strong> (requisitos del cargo vs. características del candidato) y de <strong>decisión</strong>.</li>
</ol>
<h3>Técnicas de selección</h3>
<table>
<thead><tr><th>Técnica</th><th>Qué hace</th></tr></thead>
<tbody>
<tr><td><strong>Entrevista</strong></td><td>La técnica más usada. Tiene 5 etapas: preparación, ambiente, desarrollo, cierre y evaluación del candidato.</td></tr>
<tr><td><strong>Pruebas de conocimiento</strong></td><td>Miden el grado técnico. Se clasifican según cómo se aplican, su área y cómo se elaboran.</td></tr>
<tr><td><strong>Exámenes psicológicos</strong></td><td>Evalúan el desarrollo mental con una medida objetiva y estandarizada.</td></tr>
<tr><td><strong>Exámenes de personalidad</strong></td><td>Analizan rasgos de personalidad.</td></tr>
<tr><td><strong>Técnicas de simulación</strong></td><td>Por ejemplo el <em>role-playing</em>: el candidato actúa una situación real del cargo.</td></tr>
</tbody>
</table>
<p>Por lo general se aplica más de una técnica, según el puesto vacante y su complejidad.</p>`,
        },
        {
          tipo: "Lectura",
          title: "2.3 Lectura: Subsistema de organización",
          duracion: 4,
          html: `<h2>Subsistema de organización</h2>
<p>Responde a: <strong>¿qué harán las personas en la organización?</strong> El proceso debe ser ordenado, claro y específico.</p>
<ol>
<li><strong>Programa de inducción:</strong> socializa a la persona con la organización y su cargo.</li>
<li><strong>Diseño de puestos:</strong> establece 4 condiciones: el contenido del puesto, los métodos y procedimientos de trabajo, la relación con las jerarquías y la relación con los subordinados.</li>
<li><strong>Evaluación del desempeño:</strong> un proceso para estimular las cualidades de una persona. Es una técnica de administración.</li>
</ol>
<ul>
<li>La <strong>descripción del puesto</strong> enuncia las tareas o responsabilidades que lo distinguen del resto.</li>
<li>El <strong>análisis del puesto</strong> desglosa y examina en detalle sus características y requisitos.</li>
</ul>
<blockquote>De nada sirve la evaluación del desempeño si la persona evaluada no conoce sus resultados: la comunicación es clave.</blockquote>`,
        },
        {
          tipo: "ActividadHTML",
          title: "2.4 Actividad: Integración y organización",
          duracion: 4,
          quiz: [
            { num: 1, preg: "Para un cargo de jefe de turno, la empresa pide a los candidatos resolver en vivo un conflicto simulado entre dos operarios. ¿Qué técnica de selección usa?", opA: "Prueba de conocimiento", opB: "Técnica de simulación (role-playing)", opC: "Examen psicológico", ok: "B", fb: "Actuar una situación real del cargo es una técnica de simulación." },
            { num: 2, preg: "Una persona recién contratada pasa su primera semana conociendo las áreas, las normas y a su equipo. ¿Qué etapa es?", opA: "Programa de inducción", opB: "Reclutamiento", opC: "Evaluación del desempeño", ok: "A", fb: "Socializar a la persona con la organización y su cargo es la inducción, del subsistema de organización." },
            { num: 3, preg: "La empresa publica la vacante en portales de empleo y en universidades para atraer postulantes. ¿Qué etapa es?", opA: "Selección", opB: "Diseño de puestos", opC: "Reclutamiento", ok: "C", fb: "Atraer candidatos es el reclutamiento, la antesala de la selección." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 3 ─────────────────────────
    {
      subgrupo: "Parte A: El sistema de Capital Humano",
      title: "Lección 3: Subsistemas de retención, desarrollo y auditoría",
      objetivo: "Explicar cómo se retiene, se desarrolla y se controla la gestión de las personas en la organización.",
      items: [
        {
          tipo: "Video",
          title: "3.1 Cápsula: Retener, desarrollar y medir",
          duracion: 4,
          html: `<p>El subsistema de retención responde a ¿cómo retener a las personas?, el de desarrollo a ¿cómo prepararlas y desarrollarlas?, y el de auditoría a ¿cómo saber qué hacen las personas en la organización?</p>`,
        },
        {
          tipo: "Lectura",
          title: "3.2 Lectura: Subsistema de retención",
          duracion: 4,
          html: `<h2>Subsistema de retención</h2>
<p>Responde a: <strong>¿cómo retener a las personas en la organización?</strong></p>
<table>
<thead><tr><th>Componente</th><th>Qué incluye</th></tr></thead>
<tbody>
<tr><td><strong>1. Remuneración</strong></td><td>Administración de salarios, premios e incentivos financieros y extrafinancieros.</td></tr>
<tr><td><strong>2. Prestaciones sociales</strong></td><td>Planes de prestaciones y servicios sociales disponibles en la organización.</td></tr>
<tr><td><strong>3. Higiene y seguridad</strong></td><td>Un ambiente laboral agradable y seguro. La higiene es preventiva: busca eliminar las causas de enfermedades profesionales, conservar la salud y aumentar la productividad.</td></tr>
<tr><td><strong>4. Relaciones sindicales</strong></td><td>Relaciones que promueven el bienestar de las personas y la salud de la organización.</td></tr>
</tbody>
</table>
<h3>Políticas de relación con los sindicatos</h3>
<ul>
<li><strong>Paternalista:</strong> acepta con facilidad las demandas, por inseguridad o falta de capacidad para negociar.</li>
<li><strong>Autocrática:</strong> postura rígida e impositiva; solo concede lo que exige la ley o le conviene.</li>
<li><strong>De reciprocidad:</strong> las demandas se resuelven solo entre la dirección y el sindicato, con mínima participación de trabajadores y supervisores.</li>
<li><strong>Participativa:</strong> se basa en el consenso, es preventiva y no correctiva, e involucra a sindicato, trabajadores, dirección y supervisores.</li>
</ul>`,
        },
        {
          tipo: "Lectura",
          title: "3.3 Lectura: Subsistemas de desarrollo y auditoría",
          duracion: 4,
          html: `<h2>Subsistema de desarrollo</h2>
<p>Responde a: <strong>¿cómo preparar y desarrollar a las personas?</strong> Incluye la <strong>capacitación</strong> y el <strong>desarrollo organizacional</strong>, cuyos objetivos son, entre otros:</p>
<ul>
<li>Aumentar la confianza y el apoyo entre los miembros de la organización.</li>
<li>Enfrentar los problemas en lugar de "barrerlos bajo la alfombra".</li>
<li>Abrir las comunicaciones laterales, verticales y diagonales.</li>
<li>Aumentar el entusiasmo y la satisfacción personal.</li>
<li>Buscar soluciones sinérgicas, en las que 2 + 2 es más que 4.</li>
</ul>
<h2>Subsistema de auditoría</h2>
<p>Responde a: <strong>¿cómo saber qué hacen las personas en la organización?</strong></p>
<ul>
<li><strong>Sistema de información:</strong> reúne, procesa, almacena y difunde información para que los gerentes decidan mejor. Incluye un banco de datos de personal: datos de cada trabajador, de cada puesto, sueldos e incentivos, prestaciones y candidatos. Puede ser manual, semiautomático o automático.</li>
<li><strong>Controles y auditoría de personal:</strong> analiza las políticas y prácticas de personal, evalúa su funcionamiento actual y sugiere mejoras.</li>
</ul>
<blockquote>Las organizaciones no funcionan al azar: para asegurar la continuidad de sus estrategias es necesario el control.</blockquote>`,
        },
        {
          tipo: "ActividadHTML",
          title: "3.4 Actividad: ¿Qué subsistema actúa?",
          duracion: 4,
          quiz: [
            { num: 1, preg: "Una planta instala extractores de aire y entrega protectores auditivos para evitar enfermedades profesionales. ¿Qué subsistema actúa?", opA: "Retención: higiene y seguridad", opB: "Desarrollo: capacitación", opC: "Auditoría: sistema de información", ok: "A", fb: "Prevenir enfermedades y cuidar la salud del trabajador es higiene y seguridad, dentro del subsistema de retención." },
            { num: 2, preg: "La empresa revisa si sus políticas de remuneración y capacitación se están cumpliendo y propone mejoras. ¿Qué subsistema actúa?", opA: "Integración", opB: "Auditoría", opC: "Organización", ok: "B", fb: "Analizar las políticas y prácticas de personal y sugerir mejoras es la auditoría de personal." },
            { num: 3, preg: "La gerencia y el sindicato construyen juntos, con supervisores y trabajadores, un acuerdo preventivo antes de que surja el conflicto. ¿Qué política sindical refleja?", opA: "Paternalista", opB: "Autocrática", opC: "Participativa", ok: "C", fb: "Consenso, prevención e involucramiento de todos los actores definen la política participativa." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 4 ─────────────────────────
    {
      subgrupo: "Parte B: Diseño de cargos",
      title: "Lección 4: Descriptor de cargo y diccionario de competencias",
      objetivo: "Construir un descriptor y un análisis de cargo, y explicar cómo se elabora y se usa un diccionario de competencias.",
      items: [
        {
          tipo: "Video",
          title: "4.1 Cápsula: Cómo se construye un descriptor de cargo",
          duracion: 5,
          html: `<p>Qué es un cargo, en qué se diferencian tareas, atribuciones y funciones, cómo se arma un descriptor y un análisis de cargo, y para qué sirve un diccionario de competencias.</p>`,
        },
        {
          tipo: "Lectura",
          title: "4.2 Lectura: El cargo y su descriptor",
          duracion: 5,
          html: `<h2>¿Qué es un cargo?</h2>
<p>Un <strong>cargo</strong> es un conjunto de funciones con una posición definida en la estructura organizacional. Nace de la división del trabajo y determina el rol que las personas juegan en la organización.</p>
<ul>
<li><strong>Tareas:</strong> actividades que ejecuta quien ocupa el cargo.</li>
<li><strong>Atribuciones:</strong> facultades, poder o capacidad que se pueden ejercer; tareas más sofisticadas.</li>
<li><strong>Funciones:</strong> el conjunto de tareas y atribuciones.</li>
</ul>
<h3>Diseñar un cargo implica 4 condiciones</h3>
<ol>
<li>El conjunto de tareas, atribuciones y competencias (contenido del cargo).</li>
<li>Cómo deberá cumplirlas (métodos y procesos de trabajo).</li>
<li>A quién deberá reportar (responsabilidad): relación con su jefe.</li>
<li>A quién deberá supervisar o dirigir (autoridad): relación con sus subordinados.</li>
</ol>
<h3>Descripción del cargo (aspectos intrínsecos)</h3>
<ol>
<li><strong>Nombre del cargo.</strong></li>
<li><strong>Posición en el organigrama:</strong> nivel del cargo, subordinación, supervisión y comunicaciones colaterales.</li>
<li><strong>Contenido del cargo:</strong> tareas o atribuciones diarias, semanales, mensuales, anuales y esporádicas.</li>
</ol>
<h3>Análisis del cargo (aspectos extrínsecos)</h3>
<table>
<thead><tr><th>Factor</th><th>Especificaciones</th></tr></thead>
<tbody>
<tr><td><strong>Requisitos intelectuales</strong></td><td>Instrucción básica, experiencia, iniciativa y aptitudes necesarias.</td></tr>
<tr><td><strong>Requisitos físicos</strong></td><td>Esfuerzo físico, concentración y constitución física necesarias.</td></tr>
<tr><td><strong>Responsabilidades implícitas</strong></td><td>Por supervisión; materiales y equipos; métodos y procesos; dinero, títulos o documentos; información confidencial; seguridad de terceros.</td></tr>
<tr><td><strong>Condiciones de trabajo</strong></td><td>Ambiente de trabajo y riesgos inherentes.</td></tr>
</tbody>
</table>`,
        },
        {
          tipo: "Lectura",
          title: "4.3 Lectura: El diccionario de competencias",
          duracion: 4,
          html: `<h2>Diccionario de competencias</h2>
<p>Define las competencias que la organización necesita, sus niveles y cómo se demuestran en el trabajo.</p>
<h3>Tres tipos de competencias</h3>
<ul>
<li><strong>Básicas.</strong></li>
<li><strong>Técnicas, funcionales o específicas</strong> de cada cargo.</li>
<li><strong>Genéricas o transversales</strong> a toda la organización.</li>
</ul>
<h3>¿Para qué sirve?</h3>
<p>Permite un análisis adecuado entre puestos y personas para la selección, la asignación de personal, la rotación interna, las oportunidades de desarrollo, la valoración del desempeño (por ejemplo, la evaluación 360°) y las decisiones de ascenso o desvinculación.</p>
<h3>Metodología en 8 pasos</h3>
<ol>
<li>Definir la totalidad de los cargos de la compañía.</li>
<li>Recolectar información con directivos, jefes de área y una muestra de empleados expertos por cargo.</li>
<li>Consolidar las competencias identificadas.</li>
<li>Definir con la alta gerencia cada competencia y sus niveles.</li>
<li>Detallar cada competencia con <strong>indicadores conductuales</strong>: formas concretas de demostrarla en el trabajo.</li>
<li>Aprobarlas en un comité con la alta gerencia, jefes de área y empleados expertos.</li>
<li>Ajustar los perfiles de cargo y los documentos relacionados.</li>
<li>Socializarlas para que toda la organización conozca las competencias de su cargo.</li>
</ol>`,
        },
        {
          tipo: "ActividadHTML",
          title: "4.4 Actividad: Arma el descriptor",
          duracion: 4,
          quiz: [
            { num: 1, preg: "\"Responde por la caja chica de la sucursal y por la documentación tributaria\". ¿En qué parte del análisis de cargo va?", opA: "Requisitos físicos", opB: "Responsabilidades implícitas", opC: "Condiciones de trabajo", ok: "B", fb: "La responsabilidad por dinero, títulos o documentos es una responsabilidad implícita del cargo." },
            { num: 2, preg: "\"Reporta a la Gerencia de Operaciones y supervisa a 12 operarios\". ¿En qué parte del descriptor va?", opA: "Posición del cargo en el organigrama", opB: "Contenido del cargo", opC: "Requisitos intelectuales", ok: "A", fb: "Subordinación y supervisión forman parte de la posición del cargo en el organigrama." },
            { num: 3, preg: "\"Trabajo en equipo: comparte información y ofrece ayuda a sus compañeros sin que se lo pidan\". ¿Qué es la frase después de los dos puntos?", opA: "Una competencia técnica", opB: "Un requisito físico", opC: "Un indicador conductual de una competencia genérica", ok: "C", fb: "Describe cómo se demuestra en el trabajo una competencia transversal: es un indicador conductual." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 5: Desafío ─────────────────────────
    {
      subgrupo: "Parte C: Desafío en cascada · Módulos 1 al 4",
      title: "Lección 5: Desafío final integrador · Producciones Sigma",
      objetivo: "Integrar los cuatro módulos del curso para diagnosticar y proponer mejoras en un caso real de clima, cultura y gestión de personas.",
      items: [
        {
          tipo: "Lectura",
          title: "5.1 Caso: Producciones Sigma S.A.",
          duracion: 5,
          html: `<h2>Caso: Producciones Sigma S.A.</h2>
<p><strong>Producciones Sigma S.A.</strong> fabrica componentes metálicos para la industria automotriz y lleva más de 20 años en el mercado nacional. En la última década creció con fuerza: amplió su planta y contrató a más de 200 personas en tres años.</p>
<p>Pese al éxito comercial, aparecen problemas graves:</p>
<ul>
<li>La <strong>rotación voluntaria subió un 35%</strong> en dos años, sobre todo entre operarios de planta y supervisores.</li>
<li>Las encuestas de clima muestran baja satisfacción, un liderazgo percibido como autoritario y poca integración entre áreas.</li>
<li>Los valores informales (favoritismo, miedo al error y escasa retroalimentación) contradicen los valores formales que la empresa promueve: innovación, trabajo en equipo y mejora continua.</li>
<li>Una reestructuración para reducir costos cerró un turno completo y redistribuyó al personal sin consultar a los líderes de área ni explicar el motivo.</li>
<li>Hay conflictos entre supervisores y operarios que afectan el rendimiento y la seguridad en planta.</li>
<li>Algunos mandos medios rechazan la digitalización de procesos y no promueven la capacitación, lo que abre una brecha generacional y de competencias.</li>
</ul>
<p>Ante la presión del sindicato y la caída de la productividad, el gerente general encarga a tu equipo un diagnóstico completo y propuestas de mejora con sustento técnico.</p>
<p><em>Caso de análisis de la Clase 10 del curso.</em></p>`,
        },
        {
          tipo: "ActividadHTML",
          title: "5.2 Desafío final integrador: Módulos 1 al 4",
          duracion: 12,
          html: `<p>Este es el último desafío del curso. Cada pregunta indica de qué módulo viene el concepto.</p>`,
          quiz: [
            { num: 1, preg: "[Módulo 1] Contratar más de 200 personas sin un plan para integrarlas ni desarrollarlas refleja una visión de las personas como…", opA: "Recurso: se suman para producir más, sin invertir en su valor de largo plazo", opB: "Capital humano: se invierte en su crecimiento", opC: "Talento: se gestiona su desarrollo", ok: "A", fb: "Sumar personas para la producción sin cuidar su integración ni su desarrollo es la mirada de recurso." },
            { num: 2, preg: "[Módulo 1] Según Porras, el liderazgo autoritario, el favoritismo y el miedo al error pertenecen a…", opA: "El entorno físico", opB: "Los factores sociales", opC: "La tecnología del trabajo", ok: "B", fb: "Liderazgo, cultura, normas y estilos de poder son factores sociales del entorno de trabajo." },
            { num: 3, preg: "[Módulo 2] Para levantar información del clima sin exponer a quienes opinan, el diagnóstico debe asegurar ante todo…", opA: "Rapidez", opB: "Que la gerencia conozca cada respuesta individual", opC: "Confidencialidad y confianza", ok: "C", fb: "Un buen diagnóstico asegura confidencialidad, confianza, objetividad y profesionalismo." },
            { num: 4, preg: "[Módulo 2] En el árbol de problemas de Sigma, \"alta rotación voluntaria de operarios y supervisores\" se ubica mejor como…", opA: "Un efecto (rama) de problemas de clima, liderazgo y cultura", opB: "La causa raíz de todo", opC: "La solución propuesta", ok: "A", fb: "La rotación es una consecuencia observable: un efecto de causas como el liderazgo autoritario y la cultura informal." },
            { num: 5, preg: "[Módulo 3] Los valores escritos dicen \"innovación y trabajo en equipo\", pero en la práctica se vive el miedo al error y el control vertical. ¿Qué tipo de cultura predomina realmente?", opA: "Cultura de desarrollo", opB: "Cultura de grupo", opC: "Cultura jerárquica", ok: "C", fb: "Control, supervisión intensa y foco interno caracterizan la cultura jerárquica, aunque la cultura formal diga otra cosa." },
            { num: 6, preg: "[Módulo 3] Cerrar un turno sin consultar ni explicar el motivo se saltó una fase clave de Lewin. ¿Cuál?", opA: "Descongelamiento: generar la percepción de necesidad y comunicar el porqué", opB: "Recongelamiento", opC: "Ninguna, porque fue una decisión estratégica", ok: "A", fb: "Sin descongelamiento no hay comprensión ni aceptación del cambio, y la resistencia aumenta." },
            { num: 7, preg: "[Módulo 4] Para enfrentar la rotación del 35%, ¿qué subsistema debe fortalecerse primero?", opA: "Integración", opB: "Retención", opC: "Auditoría", ok: "B", fb: "Retener a las personas es la tarea del subsistema de retención: remuneración, prestaciones, higiene y seguridad, y relaciones sindicales." },
            { num: 8, preg: "[Módulo 4] Para cerrar la brecha de competencias digitales de los mandos medios, ¿qué herramienta permite comparar lo que el cargo exige con lo que cada persona tiene?", opA: "Un diccionario de competencias con indicadores conductuales, aplicado a los descriptores de cargo", opB: "Un nuevo reglamento de asistencia", opC: "Subir el sueldo base", ok: "A", fb: "El diccionario de competencias permite el análisis adecuado entre puestos y personas para detectar y cerrar brechas." },
            { num: 9, preg: "[Módulo 4] Frente al sindicato, ¿qué política de relación ayudaría más a reconstruir la confianza?", opA: "Autocrática: conceder solo lo que exige la ley", opB: "Paternalista: aceptar todo para evitar el conflicto", opC: "Participativa: consenso preventivo con sindicato, trabajadores, supervisores y dirección", ok: "C", fb: "La política participativa es preventiva e involucra a todos los actores, lo que ayuda a reconstruir la confianza." },
            { num: 10, preg: "[Módulos 1 y 3] Quien lidera la transformación cultural de Sigma ejerce el rol de Ulrich de…", opA: "Experto en administración y gestión", opB: "Agente de cambio", opC: "Socio de los trabajadores, sin foco estratégico", ok: "B", fb: "Impulsar la cultura y gestionar el cambio es el rol de agente de cambio." },
          ],
        },
      ],
    },
  ],
};
