/**
 * MÓDULO 1 · Rol del Gestor de Capital Humano
 * Fuente: Clase 1 (Rol del GCH y las organizaciones), Clase 2 (Visión de las organizaciones),
 * Clase 3 (Las organizaciones y sus personas) y lectura «La quinta disciplina».
 * Resultado de aprendizaje 1 del programa (y base del RA 2).
 */
import { p, VIDEOS, type ModuloDef } from "./tipos";
import { M1 } from "./ampliacion";

export const MOD01: ModuloDef = {
  codigo: "MOD-01",
  title: "Rol del Gestor de Capital Humano",
  descripcion:
    "Identificar el rol del gestor de Capital Humano inserto en un contexto empresarial global: de recurso a capital humano, qué es una organización, el modelo de los 4 roles de Ulrich, la evolución de la visión de las organizaciones, la propuesta de valor, la quinta disciplina y el modelo de Jerry Porras.",
  orden: 1,
  leccionesReqDesafio: 4,
  modo: "completo",
  lecciones: [
    // ---------------------------------------------------------------- Lección 1
    {
      subgrupo: "Parte A: El gestor y las organizaciones",
      title: "Lección 1: Del recurso al capital humano",
      objetivo:
        "Distinguir la visión de las personas como recurso y como capital humano, y reconocer cuándo existe una organización, sus características y sus niveles.",
      items: [
        { title: "1.1 Cápsula: ¿Recurso humano o capital humano?", tipo: "Video", duracion: 3, video: VIDEOS.recursoCapital },
        { title: "1.2 Cápsula: ¿Cuándo existe una organización?", tipo: "Video", duracion: 3, video: VIDEOS.organizacion },
        {
          title: "1.3 Lectura: Capital humano y organizaciones",
          tipo: "Lectura",
          duracion: 5,
          html: `<h2>Recurso humano vs. capital humano</h2>
<p>La diferencia fundamental es <strong>el valor que se le da a las personas</strong>.</p>
<table>
<thead><tr><th></th><th>Recurso humano</th><th>Capital humano</th></tr></thead>
<tbody>
<tr><td><strong>Idea central</strong></td><td>Algo que se usa: se busca maximizar su uso enfocado en la producción.</td><td>Algo que se valora: se busca aumentar su valor preparándolo, cuidándolo y manteniéndolo en la organización.</td></tr>
<tr><td><strong>Horizonte</strong></td><td>Corto o mediano plazo: dura lo que dura la tarea.</td><td>Largo plazo: la vida útil de la persona en la institución.</td></tr>
</tbody>
</table>
<h2>¿Cuándo existe una organización?</h2>
<p>Una organización es un <strong>sistema de actividades conscientemente coordinadas de dos o más personas</strong>. Existe sólo cuando:</p>
<ol>
<li>Hay personas <strong>capaces de comunicarse</strong>.</li>
<li>Están <strong>dispuestas a contribuir</strong> en una acción conjunta.</li>
<li>A fin de alcanzar un <strong>objetivo común</strong>.</li>
</ol>
<blockquote>«La coordinación planificada de las actividades de un grupo de personas para procurar el logro de un objetivo o propósito explícito y común, a través de la división del trabajo y funciones, y a través de una jerarquía de autoridad y responsabilidad». — Edgar Schein</blockquote>
<p>Las organizaciones funcionan mediante <strong>coordinación, objetivos comunes, distribución del trabajo e integración</strong>.</p>
<h2>Características</h2>
<ul>
<li><strong>Son</strong> personas con comportamiento humano y estructura organizacional; nacen, crecen, se transforman y se dividen.</li>
<li><strong>Tienen</strong> necesidades organizadas que satisfacer y procesos organizacionales.</li>
<li><strong>Hacen</strong>: realizan actividades y producen bienes y servicios.</li>
<li>Son <strong>sistemas abiertos</strong>: interactúan con trabajadores, inversionistas, proveedores y clientes, y su éxito depende de esa interacción.</li>
</ul>
<h2>Los 3 niveles</h2>
<table>
<thead><tr><th>Nivel</th><th>¿Qué hace?</th></tr></thead>
<tbody>
<tr><td><strong>Estratégico</strong></td><td>Formula objetivos y actividades estratégicas.</td></tr>
<tr><td><strong>Táctico</strong></td><td>Elabora planes y programas.</td></tr>
<tr><td><strong>Operacional</strong></td><td>Ejecuta rutinas y procedimientos.</td></tr>
</tbody>
</table>`,
        },
        M1.l1.lectura,
        M1.l1.actividad,
        {
          title: "1.6 Actividad: ¿Recurso o capital? ¿Hay organización?",
          tipo: "ActividadHTML",
          duracion: 5,
          html: `<p>Aplica los conceptos de la lección a cada situación.</p>`,
          quiz: [
            p(1, "Una empresa contrata personal solo para la temporada alta, sin inducción ni capacitación. ¿Qué mirada de las personas refleja?", "Capital humano", "Recurso humano", "Propuesta de valor", "B", "Se usa a la persona mientras dura la tarea: es la visión de corto plazo propia del recurso."),
            p(2, "Según la clase, ¿cuál es la diferencia fundamental entre recurso y capital humano?", "El valor que se le da a las personas", "La cantidad de personas contratadas", "El tamaño de la organización", "A", "El capital humano se valora y se busca aumentar su valor; el recurso se usa y se busca maximizar su uso."),
            p(3, "¿Cuál de estas NO es una de las tres condiciones para que exista una organización?", "Personas capaces de comunicarse", "Disposición a contribuir en una acción conjunta", "Contar con más de cien trabajadores", "C", "Las tres condiciones son comunicación, contribución en una acción conjunta y un objetivo común. El tamaño no es requisito."),
            p(4, "Una supervisora arma el plan de turnos del próximo mes. ¿En qué nivel de la organización ocurre esto?", "Estratégico", "Táctico", "Operacional", "B", "El nivel táctico elabora planes y programas que bajan los objetivos estratégicos a la operación."),
            p(5, "¿Qué significa que las organizaciones sean sistemas abiertos?", "Que no tienen horario fijo", "Que cualquiera puede ingresar a trabajar en ellas", "Que interactúan con trabajadores, inversionistas, proveedores y clientes, y su éxito depende de ello", "C", "Una organización no funciona aislada: su éxito depende de cómo interactúa con su entorno."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 2
    {
      subgrupo: "Parte A: El gestor y las organizaciones",
      title: "Lección 2: El rol del gestor y el modelo de los 4 roles",
      objetivo: "Comparar cómo distintos autores entienden el rol del gestor de Capital Humano y aplicar el modelo de los 4 roles de Dave Ulrich.",
      items: [
        { title: "2.1 Cápsula: El rol del gestor y los 4 roles de Ulrich", tipo: "Video", duracion: 4, video: VIDEOS.rolGestor },
        {
          title: "2.2 Lectura: ¿Qué hace un gestor de Capital Humano?",
          tipo: "Lectura",
          duracion: 5,
          html: `<h2>El rol según distintos autores</h2>
<table>
<thead><tr><th>Autor</th><th>Obra</th><th>Lo entienden como…</th></tr></thead>
<tbody>
<tr><td><strong>Chiavenato</strong></td><td>Administración de RR.HH.</td><td>Gestionar el capital humano (conocimientos, motivación, satisfacción) para mejorar la productividad.</td></tr>
<tr><td><strong>Werther, Davis y Guzmán (2014)</strong></td><td>Gestión del capital humano</td><td>Apoyo estratégico alineado con la ética y los resultados; catalizador del éxito organizacional.</td></tr>
<tr><td><strong>Garduño Morales</strong></td><td>Administración del capital humano</td><td>Coordinar personas hacia la calidad, la capacitación, la motivación, múltiples roles y el clima organizacional.</td></tr>
<tr><td><strong>Dave Ulrich</strong></td><td>Modelo de 4 roles de RR.HH.</td><td>Socio estratégico, agente de cambio, experto en gestión y defensor de los trabajadores.</td></tr>
</tbody>
</table>
<h2>Modelo de los 4 roles (Dave Ulrich)</h2>
<p>El modelo cruza dos ejes: el foco en <strong>procesos o personas</strong>, y una mirada <strong>operativa o estratégica</strong>.</p>
<table>
<thead><tr><th></th><th>Procesos</th><th>Personas</th></tr></thead>
<tbody>
<tr><td><strong>Estratégico</strong></td><td><strong>3. Socio estratégico</strong><br/>Alinea la estrategia del personal con la de la empresa.</td><td><strong>4. Agente de cambio</strong><br/>Impulsa la cultura, la gestión del cambio y los aprendizajes de los equipos.</td></tr>
<tr><td><strong>Operativo</strong></td><td><strong>1. Experto en administración y gestión</strong><br/>Opera las funciones básicas del personal y la administración de la empresa.</td><td><strong>2. Líder de efectividad y socio de los trabajadores</strong><br/>Gestiona el aporte de los trabajadores y lo que la empresa les aporta a ellos.</td></tr>
</tbody>
</table>
<blockquote>Un buen gestor no elige un solo rol: los combina según lo que la organización necesita en cada momento.</blockquote>
<p><strong>Para profundizar:</strong> Chiavenato, <em>Administración de Recursos Humanos</em>, capítulos 1 y 2; Ulrich, <em>Recursos Humanos Champions</em>.</p>`,
        },
        M1.l2.lectura,
        M1.l2.actividad,
        {
          title: "2.5 Actividad: ¿Qué rol cumple el gestor?",
          tipo: "ActividadHTML",
          duracion: 5,
          html: `<p>Identifica el rol de Ulrich (o el autor) que mejor describe cada situación.</p>`,
          quiz: [
            p(1, "El área de personas actualiza el sistema de remuneraciones y revisa los contratos del personal.", "Experto en administración y gestión", "Agente de cambio", "Socio estratégico", "A", "Son funciones básicas del personal, del día a día: procesos y nivel operativo."),
            p(2, "Se diseña un plan para que los equipos adopten una cultura de trabajo colaborativo.", "Socio de los trabajadores", "Agente de cambio", "Experto en administración", "B", "Impulsar la cultura y el aprendizaje de los equipos es el rol de agente de cambio (personas, estratégico)."),
            p(3, "La gerencia de personas define qué perfiles contratar para sostener la estrategia de expansión digital.", "Socio estratégico", "Experto en administración", "Líder de efectividad y socio de los trabajadores", "A", "Alinear la estrategia del personal con la de la empresa es el rol de socio estratégico."),
            p(4, "Una jefa de personas organiza reuniones para escuchar a los operarios y gestionar mejoras en sus condiciones.", "Agente de cambio", "Socio estratégico", "Líder de efectividad y socio de los trabajadores", "C", "Gestiona el aporte de los trabajadores y lo que la empresa les aporta: foco en personas, nivel operativo."),
            p(5, "En el modelo de Ulrich, el rol de «socio estratégico» se ubica en…", "Procesos – Estratégico", "Personas – Operativo", "Personas – Estratégico", "A", "El socio estratégico trabaja sobre procesos con una mirada estratégica."),
            p(6, "¿Qué autores entienden la gestión del capital humano como un apoyo estratégico alineado con la ética y los resultados, catalizador del éxito organizacional?", "Chiavenato", "Werther, Davis y Guzmán", "Garduño Morales", "B", "Werther, Davis y Guzmán (2014) destacan su rol estratégico, ético y orientado a resultados."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 3
    {
      subgrupo: "Parte B: Visión de las organizaciones",
      title: "Lección 3: De la era industrial a la organización que aprende",
      objetivo:
        "Reconocer cómo evolucionó la visión de las organizaciones y de las personas, la propuesta de valor del capital humano y las cinco disciplinas de una organización inteligente.",
      items: [
        { title: "3.1 Cápsula: Las eras de la organización", tipo: "Video", duracion: 3, video: VIDEOS.eras },
        { title: "3.2 Cápsula: La propuesta de valor", tipo: "Video", duracion: 3, video: VIDEOS.propuestaValor },
        { title: "3.3 Cápsula: La quinta disciplina", tipo: "Video", duracion: 3, video: VIDEOS.quintaDisciplina },
        {
          title: "3.4 Lectura: Eras, propuesta de valor y quinta disciplina",
          tipo: "Lectura",
          duracion: 6,
          html: `<h2>Las 3 eras de la organización (siglo XX)</h2>
<table>
<thead><tr><th>Era</th><th>Características</th><th>Las personas son…</th></tr></thead>
<tbody>
<tr><td><strong>Industrialización clásica</strong><br/>1900 – 1950</td><td>Revolución industrial. Estructura funcional, piramidal y centralizada. Modelo burocrático. Decisiones centralizadas en la dirección.</td><td>Recursos de producción</td></tr>
<tr><td><strong>Industrialización neoclásica</strong><br/>1950 – 1990</td><td>Post segunda guerra mundial. Estructura matricial y departamental. Innovación y más dinamismo, transacciones comerciales expandidas, alta influencia tecnológica.</td><td>Recursos vivos</td></tr>
<tr><td><strong>Era de la información</strong><br/>1990 – hoy</td><td>Cambios rápidos, imprevisibles e inesperados. Auge de los procesos, funciones y áreas transitorias. Gran competitividad, globalización tecnológica y económica, equipos multidisciplinarios.</td><td>Talento humano</td></tr>
</tbody>
</table>
<p>El área que trabaja con las personas también evolucionó: <strong>Relaciones industriales → Administración de recursos humanos → Gestión de talento humano</strong>.</p>
<h2>La propuesta de valor</h2>
<p>Para diferenciarse, las organizaciones deben considerar a sus trabajadores en su propuesta de valor, y ellos alinearse con la institución.</p>
<ol>
<li>No se parte por las personas, sino por el <strong>negocio y su valor en él</strong>.</li>
<li>Las personas deben tener una <strong>línea de visión directa hacia el mercado</strong>.</li>
<li>Deben ser reconocidas como <strong>fuente de ventaja competitiva</strong>, fomentando capacidades diferenciadas.</li>
<li>Deben <strong>alinear sus prácticas</strong> con los requisitos de las partes interesadas.</li>
<li>Deben <strong>desarrollar conocimientos y habilidades</strong>.</li>
<li>Deben ser capaces de aportar una <strong>perspectiva única</strong>.</li>
</ol>
<p><strong>Elementos del modelo de propuesta de valor:</strong> (1) conocer las realidades comerciales externas: tecnología, economía, globalización, demografía; (2) conocer a los clientes internos y externos: clientes, inversionistas, gerentes, empleados; (3) crear prácticas de RR.HH.: personas, rendimiento, información, trabajo; (4) construir RR.HH.: estrategia y organización del área; (5) garantizar la profesionalidad: funciones, desarrollo profesional, competencias.</p>
<h2>La quinta disciplina (Peter Senge)</h2>
<p>Las <strong>organizaciones inteligentes</strong> aprovechan la experiencia colectiva, los talentos y las capacidades de cada persona para aprender a triunfar en conjunto. Lo logran con cinco disciplinas:</p>
<ul>
<li><strong>Dominio personal:</strong> aclarar y profundizar la propia visión, y seguir creciendo.</li>
<li><strong>Modelos mentales:</strong> hacer visibles y revisar los supuestos con que interpretamos la realidad.</li>
<li><strong>Visión compartida:</strong> construir juntos una imagen del futuro que genere compromiso.</li>
<li><strong>Aprendizaje en equipo:</strong> dialogar y pensar juntos; el equipo sabe más que la suma de sus partes.</li>
<li><strong>Pensamiento sistémico:</strong> ver el todo, las relaciones y los patrones. Es la <em>quinta disciplina</em> porque integra a las demás.</li>
</ul>
<blockquote>La quinta disciplina entrega el marco del aprendizaje organizacional; la propuesta de valor lo concreta al fortalecer el capital humano como eje transformador.</blockquote>`,
        },
        M1.l3.lectura,
        M1.l3.actividad,
        {
          title: "3.7 Actividad: Eras, valor y aprendizaje organizacional",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Responde aplicando la evolución de las organizaciones, la propuesta de valor y las cinco disciplinas.</p>`,
          quiz: [
            p(1, "Estructura piramidal, decisiones centralizadas en la dirección y personas vistas como recursos de producción. ¿A qué era corresponde?", "Industrialización clásica", "Industrialización neoclásica", "Era de la información", "A", "Es la era de 1900 a 1950, con modelo burocrático y decisiones centralizadas."),
            p(2, "En la era de la información, las personas son vistas como…", "Recursos de producción", "Recursos vivos", "Talento humano", "C", "Con cambios rápidos y gran competitividad, las personas pasan a ser el talento que diferencia a la organización."),
            p(3, "¿Cuál es el orden correcto de la evolución del área que trabaja con las personas?", "Administración de RR.HH. → Relaciones industriales → Gestión del talento", "Relaciones industriales → Administración de RR.HH. → Gestión de talento humano", "Gestión del talento → Administración de RR.HH. → Relaciones industriales", "B", "Se pasó de las relaciones industriales a la administración de RR.HH. y hoy a la gestión del talento humano."),
            p(4, "Según la propuesta de valor, las personas…", "Deben ser reconocidas como fuente de ventaja competitiva", "Son un costo que conviene minimizar", "Deben mantenerse lejos del mercado y los clientes", "A", "La propuesta de valor pone a las personas como fuente de ventaja competitiva, con línea de visión directa al mercado."),
            p(5, "Una empresa estudia cómo el envejecimiento de la población afectará sus contrataciones. ¿Qué elemento del modelo de propuesta de valor está trabajando?", "Crear prácticas de RR.HH.", "Garantizar la profesionalidad", "Conocer las realidades comerciales externas", "C", "La demografía es parte de las realidades externas que la organización debe conocer."),
            p(6, "¿Por qué el pensamiento sistémico se llama «la quinta disciplina»?", "Porque es la más fácil de aplicar", "Porque integra a todas las demás disciplinas", "Porque solo la aplica la alta gerencia", "B", "El pensamiento sistémico une las piezas para ver la organización como un todo."),
            p(7, "Una jefa se da cuenta de que siempre creyó que «los jóvenes no se comprometen» y decide revisar esa idea. ¿Qué disciplina aplica?", "Visión compartida", "Dominio personal", "Modelos mentales", "C", "Revisar los supuestos con que interpretamos la realidad es trabajar los modelos mentales."),
          ],
        },
      ],
    },
    // ---------------------------------------------------------------- Lección 4
    {
      subgrupo: "Parte B: Visión de las organizaciones",
      title: "Lección 4: Las organizaciones y sus personas",
      objetivo:
        "Reconocer los procesos de una organización, las variables que influyen en la conducta organizacional y el modelo de análisis de Jerry Porras.",
      items: [
        { title: "4.1 Cápsula: Procesos y conducta organizacional", tipo: "Video", duracion: 3, video: VIDEOS.procesosConducta },
        { title: "4.2 Cápsula: El modelo de Jerry Porras", tipo: "Video", duracion: 3, video: VIDEOS.porras },
        {
          title: "4.3 Lectura: Procesos, conducta organizacional y modelo de Porras",
          tipo: "Lectura",
          duracion: 5,
          html: `<h2>Los procesos de una organización</h2>
<ul>
<li><strong>Estratégicos:</strong> marcan el rumbo (planificación y grandes decisiones).</li>
<li><strong>Operativos:</strong> el corazón del negocio; producen el bien o servicio para el usuario o cliente.</li>
<li><strong>De soporte:</strong> apoyan al resto (finanzas, tecnología, gestión de personas).</li>
</ul>
<p>Alrededor de ellos actúan la <strong>sociedad y el mercado, los inversionistas, los colaboradores, los proveedores y los usuarios o clientes</strong>.</p>
<h2>Conducta organizacional</h2>
<p>Cuando la organización y las personas se entienden, el resultado es la <strong>productividad</strong>. La conducta depende de variables que podemos ordenar por nivel:</p>
<table>
<thead><tr><th>Nivel</th><th>Variables</th></tr></thead>
<tbody>
<tr><td><strong>Individuo</strong></td><td>Patrones biográficos, temperamento, carácter, valores, personalidad, actitud, motivación, satisfacción.</td></tr>
<tr><td><strong>Grupo</strong></td><td>Trabajo en equipo, comunicación, manejo de conflictos.</td></tr>
<tr><td><strong>Organización</strong></td><td>Clima laboral, cultura institucional, estructura organizacional, normas y políticas.</td></tr>
<tr><td><strong>Resultados</strong></td><td>Productividad, ausentismo, rotación, responsabilidad social.</td></tr>
</tbody>
</table>
<h2>Modelo de análisis de Jerry Porras</h2>
<p><strong>Entorno de trabajo → Comportamiento individual → Resultados organizacionales.</strong></p>
<ul>
<li><strong>Comportamiento individual:</strong> personalidad, actitud, motivación, satisfacción.</li>
<li><strong>Resultados:</strong> productividad, calidad, servicio, seguridad, clima, costos, innovación.</li>
</ul>
<table>
<thead><tr><th>Componente del entorno</th><th>Incluye</th></tr></thead>
<tbody>
<tr><td><strong>Funcionamiento organizacional</strong></td><td>Estructura, roles, procesos formales, políticas, metas, sistemas de recompensas, indicadores, presupuesto, gobierno corporativo.</td></tr>
<tr><td><strong>Factores sociales</strong></td><td>Liderazgo, cultura, normas de equipo, confianza, comunicación, manejo de conflictos, estilos de poder, redes informales.</td></tr>
<tr><td><strong>Tecnología del trabajo</strong></td><td>Diseño de tareas, flujos de proceso, métodos, herramientas, información, sistemas TI, automatización, estándares de calidad.</td></tr>
<tr><td><strong>Entorno físico</strong></td><td>Layout, espacio, ergonomía, luz, ruido, temperatura, señalética, seguridad.</td></tr>
</tbody>
</table>
<blockquote>Para reflexionar: uno de los grandes desafíos actuales es adaptarse a personas distintas a uno (edad, género, cultura, profesión, capacidades, intereses). La clave es <strong>valorar la diferencia como un potencial</strong>.</blockquote>
<p><strong>Para profundizar:</strong> Chiavenato, <em>Administración de RR.HH.</em>, caps. 1 y 2; Robbins, <em>Comportamiento organizacional</em>, caps. 1 y 2.</p>`,
        },
        M1.l4.lectura,
        M1.l4.actividad,
        {
          title: "4.6 Actividad: Procesos, conducta y entorno de trabajo",
          tipo: "ActividadHTML",
          duracion: 5,
          html: `<p>Clasifica cada situación según los procesos, la conducta organizacional o el modelo de Porras.</p>`,
          quiz: [
            p(1, "Finanzas, tecnología y la gestión de personas, que apoyan a toda la organización, son procesos…", "Estratégicos", "De soporte", "Operativos", "B", "Los procesos de soporte apoyan a los estratégicos y operativos."),
            p(2, "Dos equipos discuten constantemente y no logran ponerse de acuerdo. ¿En qué nivel de la conducta organizacional se ubica?", "Individuo", "Organización", "Grupo", "C", "El manejo de conflictos entre equipos es una variable de nivel grupal."),
            p(3, "Según el modelo de Jerry Porras, el entorno de trabajo influye directamente en…", "El comportamiento individual, que produce los resultados organizacionales", "Solo los costos de la empresa", "Únicamente la tecnología", "A", "La cadena es entorno → comportamiento individual → resultados."),
            p(4, "El sistema de recompensas premia solo la cantidad producida y nunca la calidad. ¿Qué componente del entorno es?", "Factores sociales", "Funcionamiento organizacional", "Entorno físico", "B", "Los sistemas de recompensas, metas y políticas son parte del funcionamiento organizacional."),
            p(5, "En un call center hay mucho ruido, sillas incómodas y mala iluminación. ¿Qué componente del entorno es?", "Entorno físico", "Tecnología del trabajo", "Factores sociales", "A", "Espacio, ergonomía, luz y ruido forman parte del entorno físico."),
            p(6, "Frente a equipos diversos en edad, género, cultura o profesión, la clase propone…", "Formar equipos lo más parecidos posible", "Evitar la diversidad para reducir conflictos", "Valorar la diferencia como un potencial", "C", "Adaptarse a personas distintas a uno es un desafío y, a la vez, una fuente de potencial."),
          ],
        },
        M1.l4.hito,
      ],
    },
    // ---------------------------------------------------------------- Desafío final
    {
      subgrupo: "Desafío final del módulo",
      title: "Desafío final: El gestor de Capital Humano en acción",
      objetivo:
        "Aplicar todos los conceptos del Módulo 1 a un caso: visión de las personas, organización y sus niveles, eras, propuesta de valor, quinta disciplina, modelo de Porras y los 4 roles del gestor.",
      items: [
        {
          title: "5.1 Caso: Frutícola Valle del Elqui",
          tipo: "Lectura",
          duracion: 6,
          html: `<h2>Caso: Frutícola Valle del Elqui</h2>
<p><em>Caso ficticio con fines formativos.</em></p>
<p>Frutícola Valle del Elqui es una empresa familiar de la Región de Coquimbo que produce y embala uva de mesa. Tiene <strong>25 trabajadores permanentes</strong> y, en temporada de cosecha, contrata a unos <strong>60 temporeros</strong>.</p>
<ul>
<li>El dueño, don Hernán, <strong>toma todas las decisiones</strong>. Los supervisores solo transmiten órdenes y los trabajadores ejecutan. Hay muchos niveles de jefatura para una empresa pequeña.</li>
<li>Los temporeros se contratan <strong>solo para la cosecha, sin inducción ni capacitación</strong>. Cada año llegan personas nuevas que cometen los mismos errores de embalaje.</li>
<li>En la sala de embalaje hace <strong>mucho calor</strong> en verano y la iluminación es deficiente.</li>
<li>El bono se paga <strong>solo por cajas embaladas</strong>, sin considerar la calidad. Este año aumentaron los rechazos de fruta.</li>
<li>El supervisor de packing <strong>no da retroalimentación</strong> y el equipo desconfía de él.</li>
<li>La empresa acaba de cerrar un <strong>contrato de exportación con clientes asiáticos</strong> que exigen certificaciones de calidad e inocuidad, y la gerencia quiere implementar un <strong>software de trazabilidad</strong>.</li>
<li>Paula, la encargada de personas, hoy <strong>solo gestiona contratos y sueldos</strong>.</li>
<li>Don Hernán repite que «los temporeros no se comprometen, da lo mismo capacitarlos».</li>
</ul>
<p>Paula quiere proponer un <strong>programa de capacitación y un plan de carrera</strong> para los temporeros que vuelven cada temporada, y te pide ayuda para analizar la situación con lo aprendido en el módulo.</p>
<blockquote><strong>Instrucciones:</strong> el desafío tiene dos partes. Ten este caso a mano mientras respondes.</blockquote>`,
        },
        {
          title: "5.2 Desafío parte 1: La organización y sus personas",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Analiza la organización del caso Frutícola Valle del Elqui.</p>`,
          quiz: [
            p(1, "Los temporeros se contratan solo para la cosecha, sin inducción ni capacitación. ¿Qué visión de las personas refleja?", "Capital humano", "Recurso humano", "Talento humano", "B", "Se usa a la persona mientras dura la tarea, sin invertir en ella: visión de recurso."),
            p(2, "El dueño decide todo, la estructura es piramidal y los trabajadores solo ejecutan. ¿A qué era se parece más su forma de gestionar?", "Industrialización clásica", "Industrialización neoclásica", "Era de la información", "A", "Decisiones centralizadas y modelo burocrático son rasgos de la industrialización clásica."),
            p(3, "El calor excesivo y la mala iluminación en la sala de embalaje corresponden, en el modelo de Porras, a…", "Funcionamiento organizacional", "Factores sociales", "Entorno físico", "C", "Temperatura, luz y espacio forman parte del entorno físico."),
            p(4, "El bono se paga solo por cajas embaladas, sin considerar la calidad. ¿Qué componente del entorno de trabajo es?", "Funcionamiento organizacional", "Tecnología del trabajo", "Entorno físico", "A", "El sistema de recompensas es parte del funcionamiento organizacional, y está generando el resultado no deseado (rechazos)."),
            p(5, "Los clientes asiáticos exigen certificaciones y la empresa debe adaptarse. ¿Qué característica de las organizaciones evidencia?", "Que es un sistema cerrado", "Que es un sistema abierto, cuyo éxito depende de su interacción con clientes y otros actores", "Que no cumple las condiciones para ser organización", "B", "Las organizaciones son sistemas abiertos: el entorno (clientes) influye directamente en ellas."),
            p(6, "La decisión de entrar al mercado asiático corresponde al nivel…", "Operacional", "Táctico", "Estratégico", "C", "Formular objetivos y actividades estratégicas es tarea del nivel estratégico."),
          ],
        },
        {
          title: "5.3 Desafío parte 2: El rol del gestor y la visión de futuro",
          tipo: "ActividadHTML",
          duracion: 6,
          html: `<p>Ahora ponte en el lugar de Paula, la encargada de personas.</p>`,
          quiz: [
            p(1, "Hoy Paula solo gestiona contratos y sueldos. ¿Qué rol de Ulrich ejerce principalmente?", "Experto en administración y gestión", "Agente de cambio", "Socio estratégico", "A", "Son funciones básicas del personal: procesos y nivel operativo."),
            p(2, "Para acompañar al equipo en la adopción del software de trazabilidad, Paula debe asumir el rol de…", "Socio estratégico", "Agente de cambio", "Experto en administración", "B", "Impulsar el cambio, la cultura y el aprendizaje de los equipos es el rol de agente de cambio."),
            p(3, "Paula propone contratar a un encargado de calidad con experiencia en certificaciones para sostener la estrategia exportadora. ¿Qué rol ejerce?", "Socio de los trabajadores", "Agente de cambio", "Socio estratégico", "C", "Alinear la dotación de personas con la estrategia de la empresa es el rol de socio estratégico."),
            p(4, "Don Hernán cree que «los temporeros no se comprometen». ¿Qué disciplina de Senge debería trabajar primero?", "Modelos mentales", "Visión compartida", "Dominio personal", "A", "Es un supuesto que condiciona sus decisiones: hay que hacerlo visible y revisarlo."),
            p(5, "Un programa de capacitación y un plan de carrera para los temporeros que vuelven cada temporada reflejan una visión de…", "Recurso humano", "Capital humano", "Relaciones industriales", "B", "Se invierte en las personas para aumentar su valor y que se queden: largo plazo."),
            p(6, "Para que las personas sean fuente de ventaja competitiva frente a clientes exigentes, según la propuesta de valor la empresa debe…", "Reducir la capacitación para bajar costos", "Separar a los trabajadores de lo que piden los clientes", "Dar a las personas una línea de visión directa hacia el mercado y desarrollar sus conocimientos y habilidades", "C", "La propuesta de valor conecta a las personas con el mercado y con su desarrollo."),
          ],
        },
      ],
    },
  ],
};
