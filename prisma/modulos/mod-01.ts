import type { ModuloDef } from "./tipos";

/** MOD-01 · Clases 1, 2 y 3 (RA1: rol del gestor de Capital Humano en un contexto empresarial global). */
export const MOD_01: ModuloDef = {
  codigo: "MOD-01",
  title: "El Gestor de Capital Humano y las Organizaciones",
  descripcion:
    "Identificar el rol del gestor de Capital Humano inserto en un contexto empresarial global: la diferencia entre recurso y capital humano, qué es una organización, los 4 roles de Ulrich, la evolución de las organizaciones, la propuesta de valor, la Quinta Disciplina y el modelo de Jerry Porras.",
  orden: 1,
  leccionesReqDesafio: 4,
  lecciones: [
    // ───────────────────────── Lección 1 ─────────────────────────
    {
      subgrupo: "Parte A: Las personas y las organizaciones",
      title: "Lección 1: Del recurso al capital humano",
      objetivo:
        "Diferenciar la visión de las personas como recurso y como capital humano, y reconocer las condiciones y características que definen a una organización.",
      items: [
        {
          tipo: "Video",
          title: "1.1 Cápsula: ¿Recurso o capital humano?",
          duracion: 3,
          html: `<p>La diferencia fundamental entre <strong>recurso humano</strong> y <strong>capital humano</strong> es el <strong>valor que se le da a las personas</strong>.</p>
<ul>
<li>Un <strong>recurso</strong> se usa y se busca maximizar su uso en la producción. Es una mirada de corto o mediano plazo: dura lo que dura la tarea.</li>
<li>El <strong>capital humano</strong> se valora y se intenta aumentar su valor: se prepara, se cuida y se retiene. Es una mirada de largo plazo: la vida útil de la persona en la institución.</li>
</ul>
<blockquote>Las personas no son "recursos" que se gastan, sino "capital" que se valora, crece y se multiplica.</blockquote>`,
        },
        {
          tipo: "Lectura",
          title: "1.2 Lectura: ¿Cuándo existe una organización?",
          duracion: 4,
          html: `<h2>¿Cuándo existe una organización?</h2>
<p>Una organización es un <strong>sistema de actividades conscientemente coordinadas de dos o más personas</strong>. Existe solo cuando se cumplen tres condiciones:</p>
<ol>
<li>Hay personas <strong>capaces de comunicarse</strong>.</li>
<li>Esas personas están <strong>dispuestas a contribuir</strong> con una acción conjunta.</li>
<li>Lo hacen <strong>a fin de alcanzar un objetivo común</strong>.</li>
</ol>
<h3>La definición de Schein</h3>
<blockquote>"La coordinación planificada de las actividades de un grupo de personas para procurar el logro de un objetivo o propósito explícito y común, a través de la división del trabajo y funciones, y a través de una jerarquía de autoridad y responsabilidad".</blockquote>
<p>Las organizaciones funcionan mediante <strong>integración</strong>, <strong>coordinación</strong>, <strong>objetivos comunes</strong> y <strong>distribución del trabajo</strong>.</p>
<h3>Características de las organizaciones</h3>
<ul>
<li>Son <strong>personas organizadas</strong> que realizan actividades, producen bienes y servicios y satisfacen necesidades.</li>
<li>Tienen <strong>comportamiento humano</strong>, <strong>estructura organizacional</strong> y <strong>procesos organizacionales</strong>.</li>
<li>Son <strong>sistemas abiertos</strong>: nacen, crecen, se transforman y se dividen, en interacción con su entorno.</li>
<li>Cada una tiene características particulares, se aprecia desde distintos enfoques y participan en ella diferentes actores.</li>
</ul>
<h3>Niveles y actores</h3>
<table>
<thead><tr><th>Nivel</th><th>¿Qué hace?</th></tr></thead>
<tbody>
<tr><td><strong>Estratégico</strong></td><td>Formula los objetivos y las actividades estratégicas. Visualiza todo el panorama.</td></tr>
<tr><td><strong>Táctico</strong></td><td>Elabora planes y programas.</td></tr>
<tr><td><strong>Operacional</strong></td><td>Ejecuta rutinas y procedimientos, sin participar en la toma de decisiones.</td></tr>
</tbody>
</table>
<p>El éxito organizacional depende de los actores que intervienen: <strong>trabajadores, inversionistas, clientes y proveedores</strong>. Por eso hablamos de una <strong>lógica de sistema abierto</strong>: la organización no se explica solo desde adentro.</p>`,
        },
        {
          tipo: "ActividadHTML",
          title: "1.3 Actividad: ¿Recurso o capital humano?",
          duracion: 4,
          html: `<p>Lee cada situación y decide qué visión de las personas refleja o qué concepto aplica.</p>`,
          quiz: [
            { num: 1, preg: "Una empresa financia un diplomado a sus analistas para que asuman proyectos más complejos en los próximos años.", opA: "Visión de recurso humano: se maximiza su uso en la tarea actual", opB: "Visión de capital humano: se invierte para aumentar su valor en el largo plazo", opC: "No corresponde a ninguna de las dos visiones", ok: "B", fb: "Invertir en las personas para que crezcan dentro de la institución es la mirada de capital humano." },
            { num: 2, preg: "Cinco personas comparten oficina, pero cada una trabaja en un emprendimiento distinto y no tienen una meta en común. ¿Existe una organización?", opA: "Sí, porque hay más de dos personas que se comunican", opB: "Sí, porque comparten un espacio físico", opC: "No, porque falta un objetivo común y una acción conjunta", ok: "C", fb: "Una organización requiere personas que se comunican, dispuestas a contribuir con una acción conjunta para alcanzar un objetivo común." },
            { num: 3, preg: "La gerencia define entrar al mercado del norte del país; las jefaturas arman el plan comercial y los vendedores ejecutan las visitas. ¿Qué nivel elabora los planes y programas?", opA: "El nivel táctico", opB: "El nivel estratégico", opC: "El nivel operacional", ok: "A", fb: "El nivel táctico traduce los objetivos estratégicos en planes y programas que luego ejecuta el nivel operacional." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 2 ─────────────────────────
    {
      subgrupo: "Parte A: Las personas y las organizaciones",
      title: "Lección 2: El rol del gestor de Capital Humano",
      objetivo: "Explicar el rol del gestor de Capital Humano según distintos autores y aplicar el modelo de los 4 roles de Dave Ulrich.",
      items: [
        {
          tipo: "Video",
          title: "2.1 Cápsula: El rol del gestor y los 4 roles de Ulrich",
          duracion: 4,
          html: `<p>Las organizaciones trabajan de distinta manera y tienen distintos enfoques. Por eso, como gestores de capital humano debemos ser capaces de identificar distintas áreas para poder funcionar.</p>
<p>El modelo de <strong>Dave Ulrich</strong> ordena el rol del gestor en dos ejes: si el foco está en los <strong>procesos</strong> o en las <strong>personas</strong>, y si el horizonte es <strong>operativo</strong> o <strong>estratégico</strong>.</p>`,
        },
        {
          tipo: "Lectura",
          title: "2.2 Lectura: El modelo de los 4 roles de Dave Ulrich",
          duracion: 4,
          html: `<h2>¿Cómo entienden los autores el rol del gestor?</h2>
<table>
<thead><tr><th>Autor</th><th>Obra</th><th>Lo entienden como…</th></tr></thead>
<tbody>
<tr><td>Chiavenato</td><td>Administración de RR.HH.</td><td>Gestionar el capital humano (conocimientos, motivación, satisfacción) para mejorar la productividad.</td></tr>
<tr><td>Werther, Davis y Guzmán (2014)</td><td>Gestión del capital humano</td><td>Apoyo estratégico alineado con la ética y los resultados; catalizador del éxito organizacional.</td></tr>
<tr><td>Garduño Morales</td><td>Administración del capital humano</td><td>Coordinar personas hacia la calidad, la capacitación, la motivación y el clima organizacional.</td></tr>
<tr><td>Dave Ulrich</td><td>Modelo de 4 roles de RR.HH.</td><td>Socio estratégico, agente de cambio, experto en gestión y defensor de los trabajadores.</td></tr>
</tbody>
</table>
<h2>Los 4 roles</h2>
<table>
<thead><tr><th></th><th>Foco en PROCESOS</th><th>Foco en PERSONAS</th></tr></thead>
<tbody>
<tr><td><strong>ESTRATÉGICO</strong></td><td><strong>3. Socio estratégico</strong><br>Alinear la estrategia del personal con la de la empresa. Entender cómo funciona la organización y tener la capacidad de pensar y ver más allá de lo común.</td><td><strong>4. Agente de cambio</strong><br>Impulsar la cultura, la gestión del cambio y el aprendizaje de los equipos. Responder bien a los cambios, enfocándose en las personas.</td></tr>
<tr><td><strong>OPERATIVO</strong></td><td><strong>1. Experto en administración y gestión</strong><br>Operar las funciones básicas del personal y la administración de la empresa. Son las habilidades mínimas de un buen gestor.</td><td><strong>2. Líder de efectividad y socio de los trabajadores</strong><br>Gestionar el aporte de los trabajadores y aportar hacia ellos.</td></tr>
</tbody>
</table>
<blockquote>Un buen gestor no elige un solo rol: transita entre los cuatro según lo que la organización necesita en cada momento.</blockquote>
<p><em>Para profundizar:</em> Chiavenato, Administración de Recursos Humanos, capítulos 1 y 2; Ulrich, Modelo de los 4 roles de RH y sus 16 responsabilidades.</p>`,
        },
        {
          tipo: "ActividadHTML",
          title: "2.3 Actividad: ¿Qué rol está ejerciendo?",
          duracion: 4,
          html: `<p>Identifica qué rol del modelo de Ulrich ejerce el gestor de Capital Humano en cada situación.</p>`,
          quiz: [
            { num: 1, preg: "El gestor rediseña el proceso de pago de remuneraciones para que no haya errores ni atrasos.", opA: "Experto en administración y gestión", opB: "Agente de cambio", opC: "Socio estratégico", ok: "A", fb: "Operar con eficiencia las funciones básicas del personal es el rol operativo centrado en procesos." },
            { num: 2, preg: "La empresa decide abrir una nueva planta en tres años y el gestor proyecta qué perfiles y cuántas personas necesitará.", opA: "Líder de efectividad y socio de los trabajadores", opB: "Socio estratégico", opC: "Experto en administración y gestión", ok: "B", fb: "Alinear la estrategia del personal con la estrategia del negocio es el rol de socio estratégico." },
            { num: 3, preg: "Ante la llegada de un nuevo sistema digital, el gestor organiza talleres para que los equipos se adapten y aprendan juntos.", opA: "Agente de cambio", opB: "Experto en administración y gestión", opC: "Socio estratégico", ok: "A", fb: "Impulsar la cultura, el cambio y el aprendizaje de los equipos corresponde al agente de cambio." },
            { num: 4, preg: "El gestor crea un canal para escuchar las inquietudes de los operarios y lleva sus propuestas a la gerencia.", opA: "Socio estratégico", opB: "Agente de cambio", opC: "Líder de efectividad y socio de los trabajadores", ok: "C", fb: "Gestionar el aporte de los trabajadores y aportar hacia ellos es el rol operativo centrado en las personas." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 3 ─────────────────────────
    {
      subgrupo: "Parte B: Visión de las organizaciones",
      title: "Lección 3: Eras, propuesta de valor y la Quinta Disciplina",
      objetivo:
        "Describir la evolución de las organizaciones y de la administración de personas, y relacionar la propuesta de valor con la Quinta Disciplina de Peter Senge.",
      items: [
        {
          tipo: "Video",
          title: "3.1 Cápsula: Las eras de la organización",
          duracion: 3,
          html: `<p>Durante el siglo XX se identifican tres grandes etapas: la <strong>industrialización clásica</strong>, la <strong>industrialización neoclásica</strong> y la <strong>era de la información</strong>. En cada una cambia la estructura de las organizaciones y, sobre todo, la forma de ver a las personas.</p>`,
        },
        {
          tipo: "Lectura",
          title: "3.2 Lectura: De las relaciones industriales a la gestión del talento",
          duracion: 4,
          html: `<h2>Las eras de la organización</h2>
<table>
<thead><tr><th>Era</th><th>Contexto</th><th>Estructura</th><th>Las personas se ven como…</th></tr></thead>
<tbody>
<tr><td><strong>Industrialización clásica</strong><br>1900 – 1950</td><td>Revolución Industrial. Modelo burocrático y decisiones centralizadas en la dirección.</td><td>Funcional, piramidal y centralizada</td><td>Recursos de producción</td></tr>
<tr><td><strong>Industrialización neoclásica</strong><br>1950 – 1990</td><td>Segunda Guerra Mundial. Innovación, más dinamismo y transacciones comerciales expandidas.</td><td>Matricial y departamental</td><td>Recursos vivos</td></tr>
<tr><td><strong>Era de la información</strong><br>1990 – hoy</td><td>Cambios rápidos, imprevisibles e inesperados. Globalización tecnológica y económica, gran competitividad y alta influencia de la tecnología.</td><td>Por procesos, con funciones y áreas transitorias y equipos multidisciplinarios</td><td>Talento humano</td></tr>
</tbody>
</table>
<h2>La administración de personas también evolucionó</h2>
<p><strong>Relaciones industriales</strong> → <strong>Administración de recursos humanos</strong> → <strong>Gestión del talento humano</strong>.</p>
<blockquote>Cada era exige un gestor distinto: hoy ya no basta con administrar al personal, hay que desarrollar su talento.</blockquote>`,
        },
        {
          tipo: "Video",
          title: "3.3 Cápsula: La propuesta de valor",
          duracion: 3,
          html: `<p>Para diferenciarse, las organizaciones deben considerar en su <strong>propuesta de valor</strong> a sus trabajadores, y estos deben alinearse con la institución.</p>`,
        },
        {
          tipo: "Lectura",
          title: "3.4 Lectura: Los 6 principios y los 5 elementos de la propuesta de valor",
          duracion: 4,
          html: `<h2>Seis principios de la propuesta de valor</h2>
<ol>
<li>Las personas no comienzan con ellas mismas, sino con el <strong>negocio y su valor en él</strong>.</li>
<li>Las personas deben tener una <strong>línea de visión directa hacia el mercado</strong>.</li>
<li>Las personas deben ser reconocidas como una <strong>fuente de ventaja competitiva</strong>, fomentando capacidades diferenciadas.</li>
<li>Las personas deben <strong>alinear sus prácticas</strong> con los requisitos de las partes interesadas.</li>
<li>Las personas deben <strong>desarrollar conocimientos y habilidades</strong>.</li>
<li>Las personas deben ser capaces de <strong>aportar una perspectiva única</strong>.</li>
</ol>
<h2>Los 5 elementos del modelo</h2>
<table>
<thead><tr><th>Elemento</th><th>Incluye</th></tr></thead>
<tbody>
<tr><td><strong>1. Conocer las realidades comerciales externas</strong></td><td>Tecnología, economía, globalización y demografía.</td></tr>
<tr><td><strong>2. Garantizar la profesionalidad de RR.HH.</strong></td><td>Funciones, desarrollo profesional y competencias.</td></tr>
<tr><td><strong>3. Conocer a los clientes internos y externos</strong></td><td>Clientes, inversionistas, gerentes y empleados.</td></tr>
<tr><td><strong>4. Construir recursos humanos</strong></td><td>La organización y el área de RR.HH.</td></tr>
<tr><td><strong>5. Crear prácticas de RR.HH.</strong></td><td>Personas, rendimiento, información y trabajo.</td></tr>
</tbody>
</table>`,
        },
        {
          tipo: "Video",
          title: "3.5 Cápsula: La Quinta Disciplina",
          duracion: 3,
          html: `<p>Peter Senge describe las <strong>organizaciones inteligentes</strong>: aquellas que aprovechan la experiencia colectiva, los talentos y las capacidades de cada persona para aprender a triunfar en conjunto.</p>
<ul>
<li><strong>Dominio personal:</strong> el compromiso de cada persona con su propio aprendizaje.</li>
<li><strong>Modelos mentales:</strong> los supuestos que condicionan cómo vemos el mundo y actuamos.</li>
<li><strong>Visión compartida:</strong> una imagen del futuro que genera compromiso y no solo acatamiento.</li>
<li><strong>Aprendizaje en equipo:</strong> pensar y aprender juntos a partir del diálogo.</li>
<li><strong>Pensamiento sistémico:</strong> la quinta disciplina, que integra a las otras cuatro y permite ver el todo y sus interrelaciones.</li>
</ul>
<blockquote>La Quinta Disciplina entrega el marco del aprendizaje organizacional, y la propuesta de valor lo concreta al fortalecer el capital humano como eje transformador.</blockquote>
<p><em>Recuerda:</em> la lectura "La Quinta Disciplina" forma parte de la Evaluación 1.</p>`,
        },
        {
          tipo: "ActividadHTML",
          title: "3.6 Actividad: Eras, valor y aprendizaje",
          duracion: 4,
          quiz: [
            { num: 1, preg: "Una empresa trabaja con equipos multidisciplinarios que se arman y desarman según el proyecto, y habla de sus personas como talento. ¿A qué era corresponde?", opA: "Industrialización clásica", opB: "Industrialización neoclásica", opC: "Era de la información", ok: "C", fb: "Estructuras por procesos, áreas transitorias, equipos multidisciplinarios y personas como talento son propios de la era de la información." },
            { num: 2, preg: "Un banco capacita a sus ejecutivos para entender en detalle qué valoran sus clientes y cómo se mueve la competencia. ¿Qué principio de la propuesta de valor aplica?", opA: "Las personas deben tener una línea de visión directa hacia el mercado", opB: "Las personas deben alinear sus prácticas con el reglamento interno", opC: "Las personas comienzan con ellas mismas y luego con el negocio", ok: "A", fb: "La línea de visión hacia el mercado conecta el trabajo de cada persona con lo que valoran los clientes." },
            { num: 3, preg: "Según Senge, ¿qué disciplina integra a las demás y permite ver las interrelaciones del sistema completo?", opA: "La visión compartida", opB: "El pensamiento sistémico", opC: "El dominio personal", ok: "B", fb: "El pensamiento sistémico es la quinta disciplina: integra dominio personal, modelos mentales, visión compartida y aprendizaje en equipo." },
            { num: 4, preg: "Un equipo descubre que siempre rechaza las ideas de los practicantes porque supone que \"no tienen experiencia\". ¿Qué disciplina están trabajando al revisar ese supuesto?", opA: "Modelos mentales", opB: "Aprendizaje en equipo", opC: "Visión compartida", ok: "A", fb: "Revisar los supuestos que condicionan cómo vemos y actuamos es trabajar los modelos mentales." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 4 ─────────────────────────
    {
      subgrupo: "Parte B: Visión de las organizaciones",
      title: "Lección 4: Las organizaciones y sus personas",
      objetivo:
        "Reconocer los procesos y las variables de la conducta organizacional que afectan la productividad, y analizar una organización con el modelo de Jerry Porras.",
      items: [
        {
          tipo: "Video",
          title: "4.1 Cápsula: Procesos y conducta organizacional",
          duracion: 3,
          html: `<p>Toda organización se mueve entre su entorno (sociedad y mercado, inversionistas, usuarios o clientes, colaboradores y proveedores) y sus <strong>procesos estratégicos, operativos y de soporte</strong>. En el centro está la <strong>conducta organizacional</strong>, que determina la productividad.</p>`,
        },
        {
          tipo: "Lectura",
          title: "4.2 Lectura: Variables de la conducta organizacional",
          duracion: 3,
          html: `<h2>¿Qué variables afectan a la organización?</h2>
<p>La conducta organizacional es el resultado de muchas variables que se influyen entre sí:</p>
<ul>
<li><strong>De la persona:</strong> personalidad, patrones biográficos, temperamento, carácter, valores, actitud, motivación y satisfacción.</li>
<li><strong>Del grupo:</strong> trabajo en equipo, comunicación y manejo de conflictos.</li>
<li><strong>De la organización:</strong> clima laboral, cultura institucional, estructura organizacional, normas y políticas, y responsabilidad social.</li>
<li><strong>Resultados:</strong> productividad, rotación, ausentismo y satisfacción.</li>
</ul>
<blockquote>Comprender cómo las distintas variables organizacionales influyen en las personas es clave para potenciar su bienestar y, a la vez, maximizar la productividad.</blockquote>
<p><em>Para profundizar:</em> Robbins, Comportamiento Organizacional, capítulos 1 y 2.</p>`,
        },
        {
          tipo: "Video",
          title: "4.3 Cápsula: El modelo de Jerry Porras",
          duracion: 3,
          html: `<p>El modelo de Porras explica cómo el <strong>entorno de trabajo</strong> moldea el <strong>comportamiento individual</strong>, y cómo ese comportamiento produce los <strong>resultados organizacionales</strong>.</p>`,
        },
        {
          tipo: "Lectura",
          title: "4.4 Lectura: Modelo de análisis de Jerry Porras",
          duracion: 4,
          html: `<h2>Modelo de análisis de Jerry Porras</h2>
<p><strong>Entorno de trabajo</strong> → <strong>Comportamiento individual</strong> → <strong>Resultados organizacionales</strong></p>
<h3>El entorno de trabajo tiene cuatro componentes</h3>
<table>
<thead><tr><th>Componente</th><th>Incluye</th></tr></thead>
<tbody>
<tr><td><strong>Funcionamiento organizacional</strong></td><td>Estructura, roles, procesos formales, políticas, metas, sistemas de recompensas, indicadores, presupuesto y gobierno corporativo.</td></tr>
<tr><td><strong>Factores sociales</strong></td><td>Liderazgo, cultura, normas de equipo, confianza, comunicación, manejo de conflictos, estilos de poder y redes informales.</td></tr>
<tr><td><strong>Tecnología del trabajo</strong></td><td>Diseño de tareas, flujos de proceso, métodos, herramientas, información, sistemas TI, automatización y estándares de calidad.</td></tr>
<tr><td><strong>Entorno físico</strong></td><td>Layout, espacio, ergonomía, condiciones ambientales (luz, ruido, temperatura), señalética y seguridad.</td></tr>
</tbody>
</table>
<p>El <strong>comportamiento individual</strong> se expresa en la personalidad, la actitud, la motivación y la satisfacción. Los <strong>resultados organizacionales</strong> se miden en productividad, calidad, servicio, seguridad, clima, costos e innovación.</p>
<h3>Para reflexionar</h3>
<p>Uno de los desafíos más importantes de las organizaciones actuales es adaptarse a personas diferentes a uno: grupos heterogéneos en raza, género, edad, etnia, cultura, profesión, capacidades e intereses.</p>
<blockquote>"Valorar la diferencia como un potencial".</blockquote>`,
        },
        {
          tipo: "ActividadHTML",
          title: "4.5 Actividad: Clasifica con el modelo de Porras",
          duracion: 4,
          html: `<p>Clasifica cada situación en el componente del entorno de trabajo que mejor la explica.</p>`,
          quiz: [
            { num: 1, preg: "En la bodega hay poca luz y mucho ruido, y los operarios se quejan de dolores de espalda.", opA: "Factores sociales", opB: "Entorno físico", opC: "Funcionamiento organizacional", ok: "B", fb: "Luz, ruido y ergonomía son condiciones del entorno físico." },
            { num: 2, preg: "El sistema de bonos premia solo las metas individuales, así que nadie quiere ayudar a sus compañeros.", opA: "Funcionamiento organizacional", opB: "Tecnología del trabajo", opC: "Entorno físico", ok: "A", fb: "Los sistemas de recompensas y las metas forman parte del funcionamiento organizacional." },
            { num: 3, preg: "Las decisiones reales se toman en conversaciones de pasillo entre un grupo cercano a la jefatura.", opA: "Tecnología del trabajo", opB: "Funcionamiento organizacional", opC: "Factores sociales", ok: "C", fb: "Las redes informales y los estilos de poder son factores sociales." },
            { num: 4, preg: "Cada ejecutivo registra los pedidos en una planilla distinta y la información se pierde entre turnos.", opA: "Tecnología del trabajo", opB: "Factores sociales", opC: "Entorno físico", ok: "A", fb: "Los métodos, las herramientas y los sistemas de información son parte de la tecnología del trabajo." },
          ],
        },
      ],
    },
    // ───────────────────────── Lección 5: Desafío ─────────────────────────
    {
      subgrupo: "Parte C: Desafío del Módulo 1",
      title: "Lección 5: Desafío final · El gestor en acción",
      objetivo:
        "Aplicar los conceptos del Módulo 1 (capital humano, organización, roles de Ulrich, eras, propuesta de valor, Quinta Disciplina y modelo de Porras) al análisis de un caso.",
      items: [
        {
          tipo: "Lectura",
          title: "5.1 Caso: Logística Puerto Norte",
          duracion: 4,
          html: `<h2>Caso: Logística Puerto Norte</h2>
<p><strong>Logística Puerto Norte</strong> es una empresa de 120 personas que opera bodegas y transporte para exportadores de la Región de Coquimbo. Nació hace 30 años como una empresa familiar: el dueño tomaba todas las decisiones, los cargos estaban definidos por un organigrama piramidal y se hablaba del personal como "la mano de obra".</p>
<p>Hace dos años llegó una nueva gerenta general. Su estrategia es crecer con servicios digitales para clientes internacionales. Para eso armó equipos mixtos de bodega, transporte y tecnología que cambian según cada cliente.</p>
<p>Sin embargo, aparecen problemas:</p>
<ul>
<li>Los bonos premian solo el volumen despachado por cada persona, así que los operarios compiten entre sí y no se ayudan.</li>
<li>Las bodegas antiguas tienen poca ventilación y la rotación de operarios llega al 30% anual.</li>
<li>Muchos supervisores creen que "a los operarios no les interesa aprender", por lo que no los invitan a las capacitaciones.</li>
<li>El área de personas se dedica casi solo a pagar sueldos y controlar asistencia. Nadie traduce la nueva estrategia en perfiles, capacitación o carreras.</li>
</ul>
<p>La gerenta te contrata como <strong>gestor o gestora de Capital Humano</strong> para ordenar la situación. Lee el caso con atención: el desafío que sigue se responde a partir de él.</p>`,
        },
        {
          tipo: "ActividadHTML",
          title: "5.2 Desafío final del Módulo 1",
          duracion: 8,
          html: `<p>Responde aplicando los conceptos del Módulo 1 al caso <strong>Logística Puerto Norte</strong>.</p>`,
          quiz: [
            { num: 1, preg: "Hablar del personal como \"la mano de obra\" y no invitar a los operarios a capacitarse refleja principalmente…", opA: "Una visión de capital humano de largo plazo", opB: "Una visión de recurso humano, enfocada en usar a la persona en la tarea", opC: "Una visión de talento humano propia de la era de la información", ok: "B", fb: "Tratar a las personas como algo que se usa en la tarea, sin invertir en su desarrollo, es la mirada de recurso." },
            { num: 2, preg: "El origen de la empresa (dueño que decide todo, organigrama piramidal, personal como mano de obra) se parece más a…", opA: "La era de la industrialización clásica", opB: "La era de la información", opC: "La era de la industrialización neoclásica", ok: "A", fb: "Decisiones centralizadas, estructura piramidal y personas como recurso de producción caracterizan la industrialización clásica." },
            { num: 3, preg: "Para que el área de personas traduzca la estrategia de crecimiento digital en perfiles, capacitación y carreras, el gestor debe asumir el rol de…", opA: "Experto en administración y gestión", opB: "Líder de efectividad y socio de los trabajadores", opC: "Socio estratégico", ok: "C", fb: "Alinear la estrategia del personal con la estrategia de la empresa es el rol de socio estratégico." },
            { num: 4, preg: "Según el modelo de Porras, el sistema de bonos que premia solo el volumen individual pertenece a…", opA: "El funcionamiento organizacional", opB: "El entorno físico", opC: "La tecnología del trabajo", ok: "A", fb: "Los sistemas de recompensas y las metas forman parte del funcionamiento organizacional." },
            { num: 5, preg: "Según el modelo de Porras, la poca ventilación de las bodegas pertenece a…", opA: "Los factores sociales", opB: "El entorno físico", opC: "El funcionamiento organizacional", ok: "B", fb: "Las condiciones ambientales del lugar de trabajo son parte del entorno físico." },
            { num: 6, preg: "La creencia de los supervisores de que \"a los operarios no les interesa aprender\" es, según Senge, un problema de…", opA: "Dominio personal", opB: "Pensamiento sistémico", opC: "Modelos mentales", ok: "C", fb: "Es un supuesto no revisado que condiciona cómo actúan los supervisores: un modelo mental." },
            { num: 7, preg: "¿Qué acción refleja mejor la propuesta de valor hacia los trabajadores en este caso?", opA: "Subir los bonos por volumen individual para aumentar el despacho", opB: "Mostrar a cada equipo cómo su trabajo impacta en los clientes internacionales y desarrollar sus competencias", opC: "Mantener el área de personas enfocada en sueldos y asistencia", ok: "B", fb: "La propuesta de valor pide una línea de visión hacia el mercado y desarrollar conocimientos y habilidades." },
          ],
        },
      ],
    },
  ],
};
