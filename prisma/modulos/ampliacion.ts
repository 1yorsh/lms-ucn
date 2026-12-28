/**
 * Ampliación semanal del curso (diciembre 2026).
 * Cada lección de los módulos equivale a una semana del semestre y suma:
 *  - una lectura complementaria (con guía de La Quinta Disciplina cuando corresponde,
 *    preguntas para mirar una organización conocida y un «prompt de la semana» para usar IA con criterio);
 *  - una actividad interactiva en /public/actividades (se completa sola y guarda la nota);
 *  - en la última lección de cada módulo, el trabajo aplicado en equipo, sobre un caso ficticio.
 * Los videos no se tocan.
 */
import { CASO_FRUTICOLA, CASO_PACIFICO, CASO_SIGMA } from "./casos";
import type { ItemDef } from "./tipos";

/** Recuadro de uso guiado de IA (lo pidió la mayoría de los estudiantes en la encuesta). */
const ia = (prompt: string, verificar: string) => `<h3>🤖 Prompt de la semana</h3>
<p>Usa la IA como un compañero de estudio, no como quien hace la tarea. Prueba este prompt en el asistente que prefieras:</p>
<blockquote>${prompt}</blockquote>
<p><strong>Antes de confiar en la respuesta:</strong> ${verificar} Si la usas en una entrega, decláralo en la sección «Uso de IA».</p>`;

const preguntas = (lista: string[]) => `<h3>Para conversar en equipo</h3>
<p>Piensen en una organización que conozcan o en el caso del trabajo aplicado. No se entrega: les sirve de práctica para los bootcamps.</p>
<ol>${lista.map((p) => `<li>${p}</li>`).join("")}</ol>`;

const senge = (capitulo: string, foco: string, preguntasGuia: string[]) => `<h3>📖 Lectura guiada: <em>La Quinta Disciplina</em> (Senge)</h3>
<p><strong>${capitulo}.</strong> ${foco}</p>
<p>Mientras lees, responde:</p>
<ul>${preguntasGuia.map((p) => `<li>${p}</li>`).join("")}</ul>`;

/** Guía para las lecturas de autor de la planificación 2027. El texto lo entrega el equipo docente. */
const guia = (autor: string, foco: string, preguntasGuia: string[]) => `
<h3>📖 Lectura de la semana: ${autor}</h3>
<p>${foco} El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul>${preguntasGuia.map((x) => `<li>${x}</li>`).join("")}</ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>`;

const GUIAS: Record<string, string> = {
  "2.3 Lectura complementaria: Un día en la vida del gestor": guia("Ulrich (1995), los roles de recursos humanos", "Fíjate en qué entrega cada rol a la organización, más que en las tareas que hace.", [
    "¿Qué diferencia a un rol operativo de uno estratégico?",
    "¿Qué rol está más débil en el caso Frutícola Valle del Elqui? ¿Qué dato lo muestra?",
  ]),
  "3.5 Lectura complementaria: Las cinco disciplinas de Senge": guia("Ulrich (1995), propuesta de valor", "Busca qué reciben de la gestión de personas los clientes, la organización y los trabajadores.", [
    "¿Para quién crea valor el área de personas?",
    "¿Qué dejaría de funcionar si esa área sólo hiciera trámites?",
  ]),
  "Lectura complementaria: Planificar el levantamiento de información": guia("Rodríguez (2004), diagnóstico organizacional", "Lee pensando en qué hace que un diagnóstico sea confiable.", [
    "¿Qué diferencia hay entre describir una organización y diagnosticarla?",
    "¿Qué cambia cuando el diagnóstico lo hace alguien de adentro o alguien de afuera?",
  ]),
  "Lectura complementaria: Errores frecuentes al construir la Matriz de Vester": guia("Rodríguez (2004), análisis causal", "Concéntrate en cómo se pasa de un síntoma visible a la causa que lo produce.", [
    "¿Cómo distingues una causa de un síntoma?",
    "En el caso Centro de Distribución Pacífico, ¿qué problema produce a otros?",
  ]),
  "Lectura complementaria: Del árbol de problemas al de objetivos": guia("Rodríguez (2004), del problema al objetivo", "Observa cómo un problema bien planteado orienta la solución.", [
    "¿Qué le falta a un objetivo que sólo dice «mejorar la comunicación»?",
    "¿Qué objetivo se desprende del problema central que elegiste?",
  ]),
  "2.4 Lectura complementaria: Los subsistemas como un ciclo de vida": guia("Chiavenato (2011), funciones y subsistemas", "Sigue cómo una decisión en un subsistema afecta a los demás.", [
    "¿Qué subsistema se resiente primero cuando la selección es mala?",
    "¿En qué subsistema se origina el problema de Producciones Sigma?",
  ]),
  "3.2 Lectura complementaria: La entrevista por competencias": guia("Le Boterf (2001), competencias", "Atiende a la diferencia entre tener conocimientos y actuar con competencia en una situación real.", [
    "¿Por qué saber algo no basta para ser competente?",
    "¿Qué evidencia le pedirías a un postulante para creer que tiene una competencia?",
  ]),
  "1.4 Lectura complementaria: Diseñar trabajos que motiven": guia("Robbins (2009), motivación, cultura y clima", "Relaciona cada concepto con algo que se pueda observar en un equipo.", [
    "¿En qué se diferencian el clima y la cultura?",
    "¿Qué explica mejor la rotación en Producciones Sigma: la motivación, el clima o la cultura?",
  ]),
  "3.4 Lectura complementaria: El campo de fuerzas en la práctica": guia("Robbins (2009), cambio organizacional", "Busca por qué las personas se resisten y qué puede hacer quien lidera el cambio.", [
    "¿Qué resistencias nacen de la persona y cuáles de la organización?",
    "¿Qué harías primero con los mandos medios de Producciones Sigma?",
  ]),
};

const lectura = (title: string, html: string, duracion = 8): ItemDef => ({ title, tipo: "Lectura", duracion, html: html + (GUIAS[title] ?? ""), nueva: true });
const actividad = (title: string, archivo: string, intro: string, duracion = 10): ItemDef => ({
  title,
  tipo: "ActividadHTML",
  duracion,
  actividad: `/actividades/${archivo}.html`,
  html: `<p>${intro}</p>`,
  nueva: true,
});

/** Rúbrica única de los 4 trabajos aplicados (planificación 2027 de la profesora). */
const RUBRICA_TA = [
  { criterio: "Análisis", puntos: 40, descripcion: "Llega a la causa y la respalda con datos del caso.", medio: "Llega a una causa, con poco respaldo.", bajo: "Describe síntomas." },
  { criterio: "Personas", puntos: 20, descripcion: "Dice a quiénes afecta y qué les pasa.", medio: "Nombra a los afectados sin explicar cómo.", bajo: "No considera a las personas." },
  { criterio: "Uso de la herramienta", puntos: 20, descripcion: "La aplica bien y la usa para decidir.", medio: "La aplica con errores menores.", bajo: "La presenta sin usarla." },
  { criterio: "Uso de IA declarado", puntos: 20, descripcion: "Dice qué usó, qué verificó y qué descartó.", medio: "Dice qué usó, sin mostrar qué revisó.", bajo: "No lo declara." },
];

/** Trabajo aplicado en equipo sobre un caso ficticio: pregunta, caso, pasos, entrega y rúbrica. */
const trabajo = (t: {
  prefijo?: string;
  num: number;
  titulo: string;
  pregunta: string;
  /** Fecha límite (UTC): las 23:59 de Chile del día indicado en `hasta`. */
  limite: string;
  hasta: string;
  caso: string;
  nombreCaso: string;
  extra?: string;
  pasos: string[];
  subir: string;
  bootcamp: string;
}): ItemDef => ({
  ...lectura(`${t.prefijo ? `${t.prefijo} ` : ""}Trabajo aplicado ${t.num}: ${t.titulo}`, `<h2>Trabajo aplicado ${t.num}: ${t.titulo}</h2>
<p>Se hace <strong>en equipo</strong> y se sube hasta el <strong>${t.hasta}</strong>. Está abierto desde el inicio del módulo: avancen a medida que completan las lecciones.</p>
<blockquote><strong>Pregunta que deben responder:</strong> ${t.pregunta}</blockquote>
<h3>El caso: ${t.nombreCaso}</h3>
<p><em>Caso ficticio con fines formativos.</em></p>
${t.caso}
${t.extra ? `${t.extra}\n` : ""}<h3>Qué hacer</h3>
<ol>${t.pasos.map((x) => `<li>${x}</li>`).join("")}</ol>
<h3>Qué subir</h3>
<p>${t.subir} Agreguen al final la sección «Uso de IA»: qué herramienta usaron, qué verificaron y qué descartaron. Usar IA está permitido; ocultarlo no.</p>
<h3>Cómo se evalúa (100 puntos)</h3>
<table>
<thead><tr><th>Criterio</th><th>Logrado</th><th>Medianamente logrado</th><th>No logrado</th></tr></thead>
<tbody>${RUBRICA_TA.map((c) => `<tr><td><strong>${c.criterio}</strong> (${c.puntos})</td><td>${c.descripcion}</td><td>${c.medio}</td><td>${c.bajo}</td></tr>`).join("")}</tbody>
</table>
<p><strong>Para qué te prepara:</strong> ${t.bootcamp}</p>`, 10),
  entrega: { rubrica: RUBRICA_TA.map(({ criterio, descripcion, puntos }) => ({ criterio, descripcion, puntos })), fechaLimite: t.limite },
});

// =====================================================================  MÓDULO 1
export const M1 = {
  l1: {
    lectura: lectura("1.4 Lectura complementaria: El capital humano en una organización real", `<h2>El capital humano en una organización real</h2>
<p>Hablar de <strong>capital humano</strong> es reconocer que el conocimiento, las habilidades, la experiencia y la motivación de las personas son un activo: se puede invertir en él, crece con el uso y se pierde cuando alguien se va.</p>
<h3>Tres señales para reconocerlo</h3>
<ul>
<li><strong>Lo que se va con la persona.</strong> Cuando renuncia un trabajador con experiencia, ¿qué deja de saber la organización? Ese conocimiento era capital.</li>
<li><strong>Cómo se habla del gasto en personas.</strong> Si la capacitación se discute sólo como costo, predomina la visión de recurso. Si se discute su retorno, la de capital.</li>
<li><strong>Quién propone mejoras.</strong> En las organizaciones que valoran el capital humano, las ideas también vienen de quienes hacen el trabajo.</li>
</ul>
<h3>¿Cuándo existe una organización?</h3>
<p>Recuerda que hay organización cuando hay <strong>personas</strong> que se comunican, que <strong>quieren contribuir</strong> y que persiguen un <strong>objetivo común</strong>. Un grupo de personas en una misma oficina no basta: sin objetivo compartido y sin coordinación, no hay organización.</p>
<h3>Ejemplo</h3>
<p>Una panadería de barrio con 12 trabajadores pierde a su maestro panadero. Las recetas «estaban en su cabeza». Durante dos meses baja la calidad y se pierden clientes. La dueña aprende la lección: ahora documenta las recetas, rota a los ayudantes por distintas tareas y paga un curso de pastelería a dos de ellos. Pasó de administrar un costo a <strong>cuidar un capital</strong>.</p>
${preguntas([
  "¿Qué conocimiento clave de la organización está concentrado en una o dos personas?",
  "¿Cómo se habla de la capacitación: como gasto o como inversión? Busquen una frase textual.",
  "¿Se cumplen los tres elementos de una organización (personas que se comunican, que quieren contribuir y un objetivo común)?",
])}
${ia(
  "«Soy estudiante de Gestión de Capital Humano. Dame 5 preguntas para entrevistar a la dueña de una pyme de 15 personas y descubrir si ve a sus trabajadores como recurso o como capital. Explica qué revela cada pregunta.»",
  "revisa que las preguntas sean abiertas, que no induzcan la respuesta y que se adapten al rubro real de su organización.",
)}`),
    actividad: actividad("1.5 Actividad interactiva: ¿Recurso o capital humano?", "m1-recurso-o-capital", "Clasifica 10 decisiones de gestión según la visión que reflejan. La actividad se completa sola al terminar y tu nota queda guardada."),
  },
  l2: {
    lectura: lectura("2.3 Lectura complementaria: Un día en la vida del gestor", `<h2>Un día en la vida del gestor de Capital Humano</h2>
<p>El modelo de Ulrich se entiende mejor cuando se mira una agenda real. Este es el día de Fernanda, jefa de personas de una empresa constructora de 120 trabajadores en La Serena.</p>
<table>
<thead><tr><th>Hora</th><th>Actividad</th><th>Rol de Ulrich</th></tr></thead>
<tbody>
<tr><td>08:30</td><td>Revisa que las liquidaciones de sueldo estén listas y corrige un error en las horas extra.</td><td>Experto en administración</td></tr>
<tr><td>10:00</td><td>Se reúne con el sindicato para conversar sobre la ropa de seguridad en las obras.</td><td>Socio de los trabajadores</td></tr>
<tr><td>12:00</td><td>Participa en el comité de gerencia: la empresa ganará dos proyectos en Ovalle y necesitará 40 personas más.</td><td>Socio estratégico</td></tr>
<tr><td>15:00</td><td>Prepara con los jefes de obra cómo implementar el nuevo sistema de reportes digitales.</td><td>Agente de cambio</td></tr>
<tr><td>17:00</td><td>Conversa con un capataz que tiene conflictos con su cuadrilla.</td><td>Socio de los trabajadores</td></tr>
</tbody>
</table>
<h3>Lo que muestra la agenda</h3>
<ul>
<li>Ningún rol se ejerce solo: el día mezcla lo operativo y lo estratégico.</li>
<li>Si la parte operativa falla (sueldos con errores), el gestor pierde la confianza que necesita para los roles estratégicos.</li>
<li>Muchas áreas de personas pasan el 80 % del tiempo en lo operativo. El desafío es <strong>ganar espacio para lo estratégico</strong> sin descuidar lo básico.</li>
</ul>
${preguntas([
  "¿Quién cumple el rol de gestor de personas en su organización? Puede ser el dueño, una jefatura o una empresa externa.",
  "Pídanle que describa una semana típica. ¿Qué roles de Ulrich aparecen y cuáles no?",
  "¿Qué rol falta y qué consecuencias tiene esa ausencia?",
])}
${ia(
  "«Te voy a describir las tareas semanales del encargado de personas de una pyme. Clasifícalas según los 4 roles de Dave Ulrich y dime qué rol está más débil. Tareas: [pega aquí las tareas reales].»",
  "contrasta la clasificación con la tabla del modelo (procesos o personas, operativo o estratégico). La IA suele confundir «socio estratégico» con «agente de cambio».",
)}`),
    actividad: actividad("2.4 Actividad interactiva: Los 4 roles de Ulrich en acción", "m1-roles-ulrich", "Ubica 8 tareas reales del área de Capital Humano en el rol de Ulrich que les corresponde."),
  },
  l3: {
    lectura: lectura("3.5 Lectura complementaria: Las cinco disciplinas de Senge", `<h2>Las cinco disciplinas de la organización que aprende</h2>
<p>Peter Senge plantea que las organizaciones que prosperan son las que <strong>aprenden</strong>, y que para eso necesitan cinco disciplinas. La «quinta», el pensamiento sistémico, integra a las otras cuatro.</p>
<table>
<thead><tr><th>Disciplina</th><th>En simple</th><th>Señal en una organización</th></tr></thead>
<tbody>
<tr><td><strong>Dominio personal</strong></td><td>Aclarar lo que de verdad nos importa y comprometernos a aprender toda la vida.</td><td>Las personas tienen metas de desarrollo propias, no sólo metas impuestas.</td></tr>
<tr><td><strong>Modelos mentales</strong></td><td>Supuestos arraigados que influyen en cómo vemos y actuamos.</td><td>Se pueden cuestionar las «verdades» de siempre sin castigo.</td></tr>
<tr><td><strong>Visión compartida</strong></td><td>Una imagen del futuro que las personas sienten propia.</td><td>La gente se compromete, no sólo acata.</td></tr>
<tr><td><strong>Aprendizaje en equipo</strong></td><td>Pensar juntos a través del diálogo.</td><td>El equipo logra más que la suma de sus miembros.</td></tr>
<tr><td><strong>Pensamiento sistémico</strong></td><td>Ver las relaciones y los patrones, no sólo los hechos aislados.</td><td>Se buscan causas de fondo y no culpables.</td></tr>
</tbody>
</table>
${senge("Capítulos 1 y 2", "Lee el capítulo 1 (las cinco disciplinas) y el capítulo 2, «¿Su organización tiene una discapacidad para el aprendizaje?». Senge describe siete discapacidades, entre ellas «yo soy mi puesto», «el enemigo externo» y «la parábola de la rana hervida».", [
  "¿Cuál de las siete discapacidades has visto en un trabajo, en tu familia o en un equipo de la universidad?",
  "¿Por qué Senge dice que «la ilusión de que se aprende con la experiencia» es peligrosa?",
  "¿Qué relación hay entre la rana hervida y los cambios lentos, como el deterioro del clima laboral?",
])}
${preguntas([
  "¿Qué discapacidad para el aprendizaje reconocen en esa organización? Den un ejemplo concreto.",
  "¿Existe una visión compartida o sólo una misión escrita en la pared?",
])}
${ia(
  "«Explícame la discapacidad de aprendizaje “el enemigo externo” de Peter Senge con un ejemplo de una pyme chilena de servicios. Luego hazme 3 preguntas para comprobar si la entendí, sin darme las respuestas.»",
  "compara el ejemplo con lo que dice el capítulo 2 del libro. Si la IA inventa citas textuales de Senge, descártalas.",
)}`, 12),
    actividad: actividad("3.6 Actividad interactiva: Laboratorio de pensamiento sistémico", "m1-pensamiento-sistemico", "Dirige una bodega durante 8 meses y descubre en el gráfico por qué «la cura puede ser peor que la enfermedad». Al final responderás 3 preguntas.", 12),
  },
  l4: {
    lectura: lectura("4.4 Lectura complementaria: Modelos mentales y conducta organizacional", `<h2>Modelos mentales: lo que creemos también es parte del entorno</h2>
<p>El modelo de Porras explica que el <strong>entorno de trabajo</strong> moldea el comportamiento. Senge agrega una capa invisible: los <strong>modelos mentales</strong>, los supuestos que cada persona y cada organización da por ciertos.</p>
<h3>Ejemplos de modelos mentales en las organizaciones</h3>
<ul>
<li>«Los jóvenes no duran en ningún trabajo». Consecuencia: no se invierte en ellos y, efectivamente, se van.</li>
<li>«Si no los controlo, no trabajan». Consecuencia: supervisión excesiva, poca iniciativa y más control.</li>
<li>«Aquí siempre se ha hecho así». Consecuencia: los cambios se resisten antes de evaluarlos.</li>
</ul>
<p>Fíjate en que varios de estos supuestos <strong>se cumplen solos</strong>: la conducta que generan produce justamente la evidencia que los confirma.</p>
<h3>Cómo trabajarlos</h3>
<ol>
<li><strong>Hacerlos visibles:</strong> preguntar «¿qué estamos suponiendo?» cuando se toma una decisión sobre personas.</li>
<li><strong>Contrastarlos con datos:</strong> ¿cuánto duran realmente los jóvenes? ¿Qué pasó cuando se dio autonomía?</li>
<li><strong>Cambiar el entorno, no sólo el discurso:</strong> si el sistema de recompensas premia el control, el modelo mental seguirá vivo.</li>
</ol>
${senge("Capítulo 3: el juego de la cerveza", "En la simulación, cada jugador culpa a los demás por los resultados, aunque todos siguen la misma estructura. Senge concluye que «la estructura influye sobre la conducta».", [
  "¿Por qué personas distintas producen resultados parecidos en el mismo sistema?",
  "¿Qué tiene que ver esta idea con el modelo de Porras (entorno → conducta → resultados)?",
])}
${preguntas([
  "Identifiquen dos frases que repitan las jefaturas sobre los trabajadores. ¿Qué modelo mental revelan?",
  "Clasifiquen los síntomas que han observado según los componentes del entorno de Porras.",
])}
${ia(
  "«Estas son frases que escuché en una empresa: [pega 3 frases]. ¿Qué modelos mentales podrían estar detrás de cada una? Para cada uno, propón una pregunta que ayude a cuestionarlo con datos.»",
  "las hipótesis de la IA son sólo eso: hipótesis. Confírmalas conversando con personas de la organización.",
)}`),
    actividad: actividad("4.5 Actividad interactiva: El entorno de trabajo según Porras", "m1-entorno-porras", "Clasifica 10 síntomas de una empresa según el componente del entorno de trabajo que los origina."),
    trabajo: trabajo({
      prefijo: "4.7",
      num: 1,
      titulo: "Rol del gestor y primer diagnóstico",
      pregunta: "¿Qué está pasando y qué debería hacer el gestor?",
      limite: "2027-03-30T02:59:00.000Z",
      hasta: "lunes 29 de marzo",
      nombreCaso: "Frutícola Valle del Elqui",
      caso: CASO_FRUTICOLA,
      pasos: [
        "<strong>Separen hechos, síntomas y causas.</strong> Un hecho está en el caso; un síntoma es lo que se nota; una causa explica por qué ocurre.",
        "<strong>Ubiquen qué rol del gestor está débil</strong>, según los 4 roles de Ulrich.",
        "<strong>Propongan por dónde partir</strong> y expliquen por qué.",
      ],
      subir: "<strong>1 página</strong> con el mapa de hechos, síntomas y causas.",
      bootcamp: "el Bootcamp 1, donde analizarán rápido un caso.",
    }),
  },
};

// =====================================================================  MÓDULO 2 (se agrega al final de cada lección)
export const M2_AMPLIACIONES: { leccion: string; items: ItemDef[] }[] = [
  {
    leccion: "Lección 1: El Diagnóstico en Gestión de Capital Humano",
    items: [
      lectura("Lectura complementaria: Planificar el levantamiento de información", `<h2>Planificar el levantamiento de información</h2>
<p>Un diagnóstico es tan bueno como la información que lo sostiene. Antes de salir a terreno, el equipo debe decidir <strong>qué necesita saber, a quién preguntar y con qué herramienta</strong>.</p>
<h3>Las cuatro herramientas principales</h3>
<table>
<thead><tr><th>Herramienta</th><th>Sirve para</th><th>Cuidado con</th></tr></thead>
<tbody>
<tr><td><strong>Encuestas</strong></td><td>Llegar a muchas personas, rápido y con anonimato.</td><td>Preguntas ambiguas o que inducen la respuesta.</td></tr>
<tr><td><strong>Entrevistas</strong></td><td>Profundizar en causas, historias y temas sensibles.</td><td>Escuchar sólo a la jefatura.</td></tr>
<tr><td><strong>Observación</strong></td><td>Ver el trabajo como ocurre, no como se cuenta.</td><td>Que las personas cambien su conducta al sentirse observadas.</td></tr>
<tr><td><strong>Actividades lúdicas</strong></td><td>Que el grupo construya ideas en conjunto.</td><td>Que hablen sólo los más extrovertidos.</td></tr>
</tbody>
</table>
<h3>Plan mínimo de levantamiento</h3>
<ol>
<li>Definir 3 a 5 preguntas de diagnóstico (lo que queremos entender).</li>
<li>Elegir al menos <strong>dos herramientas</strong> para contrastar fuentes.</li>
<li>Escuchar a distintos niveles: jefatura, mandos medios y base.</li>
<li>Asegurar confianza, confidencialidad, objetividad, profesionalismo y resultados.</li>
<li>Registrar todo: fecha, fuente y lo que se observó.</li>
</ol>
${preguntas([
  "Escriban 3 preguntas de diagnóstico para esa organización.",
  "¿Qué dos herramientas usarán y a quiénes aplicarán cada una?",
  "¿Cómo garantizarán la confidencialidad de lo que les cuenten?",
])}
${ia(
  "«Ayúdame a redactar una encuesta de 10 preguntas (escala 1 a 5) para diagnosticar una pyme de 20 personas. Revisa que ninguna pregunta sea doble ni induzca la respuesta, y explica por qué.»",
  "lean cada pregunta en voz alta pensando en un trabajador real de la organización. Quiten la jerga y prueben la encuesta con una persona antes de aplicarla.",
)}`),
      actividad("Actividad interactiva: ¿Con qué herramienta levanto la información?", "m2-herramientas-levantamiento", "Elige la herramienta de levantamiento más adecuada para 8 necesidades de información."),
    ],
  },
  {
    leccion: "Lección 2: Modelos de Análisis Organizacional",
    items: [
      lectura("Lectura complementaria: Combinar modelos de diagnóstico", `<h2>Combinar modelos: del panorama a la causa raíz</h2>
<p>Ningún modelo lo explica todo. En la práctica se usan <strong>en secuencia</strong>: primero uno que dé el panorama general y luego uno que encuentre las causas.</p>
<table>
<thead><tr><th>Modelo</th><th>Pregunta que responde</th><th>Producto</th></tr></thead>
<tbody>
<tr><td><strong>FODA</strong></td><td>¿Cómo estamos frente al entorno?</td><td>Lista de fortalezas, oportunidades, debilidades y amenazas.</td></tr>
<tr><td><strong>7S de McKinsey</strong></td><td>¿Son coherentes nuestras piezas internas?</td><td>Mapa de incoherencias entre estrategia, estructura, sistemas, estilo, personal, habilidades y valores.</td></tr>
<tr><td><strong>Balanced Scorecard</strong></td><td>¿Cómo medimos si avanzamos?</td><td>Objetivos e indicadores en 4 perspectivas.</td></tr>
<tr><td><strong>Matriz de Vester</strong></td><td>¿Qué problema causa a los demás?</td><td>Problemas clasificados en críticos, activos, pasivos e indiferentes.</td></tr>
</tbody>
</table>
<h3>Secuencia recomendada para el trabajo aplicado</h3>
<p><strong>Levantamiento → FODA o 7S → lista de problemas → Matriz de Vester → Árbol de Problemas.</strong></p>
${senge("Capítulo 4: las leyes de la quinta disciplina", "Senge enumera once leyes, como «los problemas de hoy derivan de las soluciones de ayer» y «la causa y el efecto no están próximos en el tiempo y el espacio».", [
  "Elige dos leyes y piensa en un problema de una organización que conozcas que las ilustre.",
  "¿Qué ley explica por qué conviene usar Vester antes de proponer soluciones?",
])}
${preguntas([
  "¿Qué modelo usarán para el panorama general de su organización y por qué?",
  "Hagan una primera lista de problemas del caso Centro de Distribución Pacífico (Trabajo aplicado 2).",
])}
${ia(
  "«Con esta información de una organización [pega un resumen anónimo], propón un FODA preliminar. Marca con (?) lo que sea una suposición tuya y no un dato que yo te di.»",
  "eliminen todo lo marcado con (?) que no puedan respaldar con su levantamiento. Nunca peguen nombres ni datos personales de trabajadores.",
)}`),
      actividad("Actividad interactiva: ¿Qué modelo de diagnóstico uso?", "m2-modelos-diagnostico", "Elige el modelo de diagnóstico que mejor aborda cada situación."),
    ],
  },
  {
    leccion: "Lección 3: Matriz de Vester — Caso Facultad",
    items: [
      lectura("Lectura complementaria: Errores frecuentes al construir la Matriz de Vester", `<h2>Errores frecuentes al construir la Matriz de Vester</h2>
<p>La matriz es simple de calcular, pero fácil de llenar mal. Estos son los errores que más se repiten en los trabajos.</p>
<ol>
<li><strong>Problemas mal redactados.</strong> «Falta de capacitación» esconde la solución. Redacta situaciones negativas: «Operarios nuevos sin conocimiento del proceso».</li>
<li><strong>Problemas repetidos o demasiado amplios.</strong> «Mala gestión» abarca todo y se cruza con todo. Divídelo en problemas concretos.</li>
<li><strong>Puntuar la gravedad en vez de la influencia.</strong> La pregunta es: <em>¿cuánto influye directamente el problema de la fila sobre el de la columna?</em> (0 nada, 1 débil, 2 media, 3 fuerte).</li>
<li><strong>Puntuar influencias indirectas.</strong> Si A influye en B sólo a través de C, el cruce A→B es bajo.</li>
<li><strong>Llenar la matriz una sola persona.</strong> Se completa en equipo, discutiendo cada cruce: la conversación es parte del diagnóstico.</li>
</ol>
<h3>Recordatorio de los cuadrantes</h3>
<table>
<thead><tr><th>Cuadrante</th><th>Influencia</th><th>Dependencia</th><th>Qué hacer</th></tr></thead>
<tbody>
<tr><td><strong>Crítico</strong></td><td>Alta</td><td>Alta</td><td>Candidato a problema central.</td></tr>
<tr><td><strong>Activo</strong></td><td>Alta</td><td>Baja</td><td>Causa clave: actuar aquí mueve el sistema.</td></tr>
<tr><td><strong>Pasivo</strong></td><td>Baja</td><td>Alta</td><td>Efecto: sirve como indicador.</td></tr>
<tr><td><strong>Indiferente</strong></td><td>Baja</td><td>Baja</td><td>Baja prioridad.</td></tr>
</tbody>
</table>
${preguntas([
  "Revisen su lista de problemas con los 5 errores. ¿Cuántos tuvieron que reescribir?",
  "Completen la matriz en equipo y anoten los cruces en que no se pusieron de acuerdo.",
])}
${ia(
  "«Revisa esta lista de problemas para una Matriz de Vester y dime cuáles están mal formulados (esconden una solución, son muy amplios o están repetidos). Propón una redacción mejor: [pega la lista].»",
  "la IA puede ayudar con la redacción, pero los puntajes de influencia los decide el equipo con los datos del caso.",
)}`),
      actividad("Actividad interactiva: Simulador de la Matriz de Vester", "simulador-vester", "Practica la Matriz de Vester paso a paso con el simulador.", 15),
    ],
  },
  {
    leccion: "Lección 4: Árbol de Problemas y Jerarquía de Objetivos",
    items: [
      lectura("Lectura complementaria: Del árbol de problemas al de objetivos", `<h2>Del árbol de problemas al árbol de objetivos</h2>
<p>El árbol de problemas ordena lo que encontraron: <strong>raíces</strong> (causas), <strong>tronco</strong> (problema central) y <strong>ramas</strong> (efectos). El árbol de objetivos lo da vuelta: cada situación negativa se transforma en una positiva alcanzable.</p>
<table>
<thead><tr><th>Árbol de problemas</th><th>Árbol de objetivos</th></tr></thead>
<tbody>
<tr><td>Causa: Jefaturas sin formación en liderazgo</td><td>Medio: Jefaturas formadas en liderazgo</td></tr>
<tr><td>Problema central: Alta rotación del personal de atención</td><td>Objetivo general: Baja rotación del personal de atención</td></tr>
<tr><td>Efecto: Clientes insatisfechos</td><td>Fin: Clientes satisfechos con la atención</td></tr>
</tbody>
</table>
<h3>Chequeo de calidad</h3>
<ul>
<li>Cada causa responde a «¿por qué ocurre el problema?».</li>
<li>Cada efecto responde a «¿qué provoca el problema?».</li>
<li>Ningún enunciado empieza con «falta de», «necesidad de» o un verbo de acción.</li>
<li>El problema central viene del cuadrante crítico de la Matriz de Vester.</li>
</ul>
${senge("Capítulo 5: un cambio de enfoque", "Senge propone ver «círculos de causalidad» en vez de cadenas lineales. Un árbol es una simplificación útil, pero en la realidad muchos efectos vuelven a alimentar las causas.", [
  "En el árbol de tu equipo, ¿algún efecto refuerza una causa? Por ejemplo, la sobrecarga (efecto) que aumenta la rotación (problema).",
  "¿Qué se gana y qué se pierde al dibujar el problema como árbol en vez de como círculo?",
])}
${preguntas([
  "Construyan el árbol del Trabajo aplicado 2 con el problema central que eligieron en Vester.",
  "Transfórmenlo en árbol de objetivos y elijan 2 medios por los que partirían.",
])}
${ia(
  "«Convierte este árbol de problemas en un árbol de objetivos, manteniendo la misma estructura y redactando cada objetivo como situación positiva alcanzada: [pega el árbol].»",
  "comprueben que cada objetivo sea realista para una organización de su tamaño. La IA tiende a proponer objetivos demasiado ambiciosos.",
)}`),
      actividad("Actividad interactiva: Arma el Árbol de Problemas", "m2-arbol-problemas", "Ubica 10 enunciados en las raíces, el tronco o las ramas del árbol, y detecta los mal formulados."),
      trabajo({
        num: 2,
        titulo: "Análisis del caso",
        pregunta: "¿Cuál es el problema central y a quiénes afecta?",
        limite: "2027-05-01T03:59:00.000Z",
        hasta: "viernes 30 de abril",
        nombreCaso: "Centro de Distribución Pacífico",
        caso: CASO_PACIFICO,
        pasos: [
          "<strong>Listen los problemas</strong> del caso, redactados como situaciones negativas.",
          "<strong>Construyan la matriz de Vester</strong> y ubiquen cada problema en su cuadrante.",
          "<strong>Armen el árbol de problemas</strong> a partir del problema central.",
          "<strong>Identifiquen a las personas afectadas</strong> y qué le pasa a cada grupo.",
        ],
        subir: "La <strong>matriz</strong>, el <strong>árbol</strong> y <strong>media página</strong> que explica el problema central.",
        bootcamp: "el Bootcamp 2, donde defenderán un diagnóstico y lo corregirán.",
      }),
    ],
  },
];

// =====================================================================  MÓDULO 4
export const M4 = {
  l1: {
    lectura: lectura("1.4 Lectura complementaria: Diseñar trabajos que motiven", `<h2>Diseñar trabajos que motiven</h2>
<p>Las teorías de la motivación no son sólo para el examen: sirven para <strong>diagnosticar</strong> por qué un equipo está desmotivado y para <strong>diseñar</strong> mejores puestos de trabajo.</p>
<h3>Una pregunta por teoría</h3>
<table>
<thead><tr><th>Teoría</th><th>Pregunta de diagnóstico</th></tr></thead>
<tbody>
<tr><td><strong>Maslow</strong></td><td>¿Qué necesidades básicas (sueldo, seguridad, pertenencia) no están cubiertas?</td></tr>
<tr><td><strong>Herzberg</strong></td><td>¿El malestar viene de factores higiénicos (condiciones) o falta motivación (logro, reconocimiento)?</td></tr>
<tr><td><strong>McClelland</strong></td><td>¿Qué mueve a cada persona: logro, afiliación o poder?</td></tr>
<tr><td><strong>Vroom</strong></td><td>¿Las personas creen que su esfuerzo lleva a un resultado y que ese resultado será recompensado?</td></tr>
<tr><td><strong>Locke</strong></td><td>¿Las metas son claras, desafiantes y conocidas por todos?</td></tr>
<tr><td><strong>McGregor y Ouchi</strong></td><td>¿Qué supone la jefatura sobre las personas: control (X), autodirección (Y) o compromiso de largo plazo (Z)?</td></tr>
</tbody>
</table>
<h3>Ejemplo</h3>
<p>En un call center los sueldos están al día y las instalaciones son buenas, pero la rotación es alta. Las entrevistas muestran que nadie sabe cómo se calcula el bono y que las metas cambian cada semana. El problema no es higiénico: es de <strong>expectativas (Vroom)</strong> y de <strong>metas poco claras (Locke)</strong>. Subir el sueldo no lo resolvería.</p>
${senge("Capítulo 1: dominio personal", "Senge describe el dominio personal como la disciplina de aclarar lo que de verdad nos importa y aprender continuamente. Las organizaciones sólo aprenden a través de personas que aprenden.", [
  "¿Qué diferencia hay entre una persona motivada por una recompensa y una persona con alto dominio personal?",
  "¿Qué puede hacer una organización para fomentar el dominio personal sin imponerlo?",
])}
${preguntas([
  "Elijan dos teorías y úsenlas para explicar un síntoma de motivación de su organización.",
  "¿Los factores higiénicos están cubiertos? ¿Qué evidencia tienen?",
])}
${ia(
  "«Te describo una situación de desmotivación en un equipo: [describe la situación sin nombres]. Analízala con la teoría de Herzberg y con la de Vroom, y dime qué información adicional necesitaría para confirmar cada explicación.»",
  "fíjense especialmente en la información adicional que la IA pide: son buenas preguntas para una entrevista real.",
)}`),
    actividad: actividad("1.5 Actividad interactiva: Higiénicos o motivadores (Herzberg)", "m3-herzberg", "Clasifica 10 factores del trabajo según la teoría de los dos factores de Herzberg."),
  },
  l2: {
    lectura: lectura("2.4 Lectura complementaria: Medir el clima laboral", `<h2>Cómo medir el clima laboral</h2>
<p>El clima es la <strong>percepción compartida</strong> sobre el ambiente de trabajo. Como es una percepción, se mide preguntando a las personas, con cuidado y con garantías de anonimato.</p>
<h3>Dimensiones habituales</h3>
<ul>
<li><strong>Comunicación:</strong> la información llega a tiempo y por canales claros.</li>
<li><strong>Liderazgo:</strong> las jefaturas orientan, escuchan y son justas.</li>
<li><strong>Reconocimiento:</strong> el buen trabajo se nota y se valora.</li>
<li><strong>Condiciones de trabajo:</strong> espacio, herramientas, seguridad y horarios.</li>
<li><strong>Trabajo en equipo:</strong> colaboración y apoyo entre compañeros.</li>
<li><strong>Autonomía:</strong> margen para decidir cómo hacer el propio trabajo.</li>
</ul>
<h3>Pasos para una medición breve</h3>
<ol>
<li>Redactar 2 o 3 afirmaciones por dimensión (escala 1 a 5, de «muy en desacuerdo» a «muy de acuerdo»).</li>
<li>Explicar el propósito y garantizar que las respuestas son anónimas.</li>
<li>Reportar promedios por dimensión, nunca respuestas individuales. Con menos de 5 personas por grupo, no separar resultados.</li>
<li>Complementar con entrevistas para entender el <em>porqué</em> de los puntajes más bajos.</li>
<li>Devolver los resultados al equipo y acordar acciones.</li>
</ol>
<blockquote>Clima y cultura no son lo mismo: el clima es cómo nos sentimos hoy y cambia más rápido; la cultura son los valores y supuestos que explican cómo hacemos las cosas, y cambia lento.</blockquote>
${senge("Capítulo 1: visión compartida", "Senge explica que una visión compartida genera compromiso y no sólo acatamiento. Es difícil construirla en un clima de desconfianza.", [
  "¿Qué dimensiones del clima facilitan o impiden construir una visión compartida?",
  "¿Cuál es la diferencia entre compromiso y acatamiento según Senge?",
])}
${preguntas([
  "Diseñen una encuesta breve de clima (12 a 18 afirmaciones) para su organización.",
  "¿Cómo asegurarán el anonimato si la organización es pequeña?",
])}
${ia(
  "«Redacta 3 afirmaciones (escala 1 a 5) para medir la dimensión “reconocimiento” del clima laboral en una pyme de 15 personas. Evita afirmaciones dobles y lenguaje técnico.»",
  "prueben las afirmaciones con una persona fuera del curso: si tiene que preguntar qué significa algo, reescríbanlo.",
)}`),
    actividad: actividad("2.5 Actividad interactiva: Termómetro de clima laboral", "m3-termometro-clima", "Evalúa el clima de una clínica a partir de testimonios, compáralo con la encuesta y elige qué dimensión priorizar.", 12),
  },
  l3: {
    lectura: lectura("3.4 Lectura complementaria: El campo de fuerzas en la práctica", `<h2>El campo de fuerzas en la práctica</h2>
<p>El diagrama de Kurt Lewin muestra que toda situación se mantiene porque las <strong>fuerzas impulsoras</strong> (que empujan el cambio) y las <strong>restrictivas</strong> (que lo frenan) están en equilibrio. Para cambiar, hay que romper ese equilibrio.</p>
<h3>Cómo construirlo paso a paso</h3>
<ol>
<li>Escribir el <strong>cambio deseado</strong> en una frase, en el centro.</li>
<li>Listar las fuerzas impulsoras y restrictivas con el equipo (lluvia de ideas).</li>
<li>Asignar a cada fuerza una intensidad de 1 a 5 y dibujarla como una flecha de ese largo.</li>
<li>Revisar el balance: ¿ganan las impulsoras o las restrictivas?</li>
<li>Diseñar acciones, <strong>de preferencia para debilitar las restrictivas</strong>.</li>
</ol>
<h3>¿Por qué atacar primero las restrictivas?</h3>
<p>Lewin observó que aumentar las fuerzas impulsoras (más presión, más incentivos, más órdenes) suele generar <strong>más tensión y más resistencia</strong>. Reducir las restrictivas (explicar, capacitar, dar garantías) mueve el equilibrio con menos conflicto.</p>
<h3>Conexión con la resistencia al cambio</h3>
<table>
<thead><tr><th>Tipo de resistencia</th><th>Fuerza restrictiva típica</th><th>Acción</th></tr></thead>
<tbody>
<tr><td>No conocer</td><td>Nadie explicó el porqué del cambio.</td><td>Comunicar e involucrar.</td></tr>
<tr><td>No poder</td><td>Falta de habilidades o recursos.</td><td>Capacitar y acompañar.</td></tr>
<tr><td>No querer</td><td>Miedo a perder algo (empleo, estatus, comodidad).</td><td>Escuchar, negociar y dar garantías.</td></tr>
</tbody>
</table>
${senge("Capítulo 4: «cuanto más se presiona, más presiona el sistema»", "Senge llama «realimentación compensadora» a la reacción del sistema que neutraliza nuestros esfuerzos. Es la misma intuición de Lewin.", [
  "Da un ejemplo en que más presión produjo más resistencia.",
  "¿Qué fuerza restrictiva sería el «punto de apalancamiento» en el cambio que propone tu equipo?",
])}
${preguntas([
  "Escriban el cambio que necesita Producciones Sigma (Trabajo aplicado 4).",
  "Construyan su diagrama de campo de fuerzas con al menos 4 fuerzas de cada tipo.",
])}
${ia(
  "«Para este cambio en una organización [describe el cambio], propón fuerzas impulsoras y restrictivas posibles. Luego hazme preguntas para que yo decida cuáles existen realmente en mi caso.»",
  "sólo dejen en el diagrama las fuerzas que puedan respaldar con datos del caso.",
)}`),
    actividad: actividad("3.5 Actividad interactiva: Campo de fuerzas de Lewin", "m3-campo-fuerzas", "Arma el campo de fuerzas de un Cesfam que digitaliza su agenda y elige la estrategia para desbloquear el cambio. Al final podrás armar el de tu organización.", 15),
  },
  l4: {
    lectura: lectura("4.3 Lectura complementaria: Comunicar el cambio", `<h2>Comunicar el cambio: el corazón del plan</h2>
<p>La mayoría de los cambios no fracasa por una mala idea, sino porque <strong>las personas no entendieron el porqué, no supieron qué se esperaba de ellas o no fueron escuchadas</strong>. Por eso la comunicación aparece ya en el descongelamiento.</p>
<h3>Matriz de comunicación</h3>
<table>
<thead><tr><th>Audiencia</th><th>Qué necesita saber</th><th>Canal</th><th>Quién comunica</th><th>Cuándo</th></tr></thead>
<tbody>
<tr><td>Gerencia</td><td>Objetivos, costos y riesgos</td><td>Reunión de comité</td><td>Agente de cambio</td><td>Antes de empezar</td></tr>
<tr><td>Jefaturas</td><td>Su rol en el cambio y cómo apoyar a su equipo</td><td>Taller</td><td>Gerencia y agente de cambio</td><td>Antes que los equipos</td></tr>
<tr><td>Equipos</td><td>Por qué cambiamos, qué cambia para mí y qué no</td><td>Reunión presencial y preguntas abiertas</td><td>Su jefatura directa</td><td>Al inicio y cada etapa</td></tr>
</tbody>
</table>
<h3>Cinco reglas prácticas</h3>
<ol>
<li>Explicar <strong>el porqué antes que el qué</strong>.</li>
<li>Decir también <strong>lo que no cambiará</strong>: reduce el miedo.</li>
<li>Que comunique la <strong>jefatura directa</strong>, no sólo un correo de la gerencia.</li>
<li>Abrir canales para <strong>preguntas y dudas</strong>, y responderlas.</li>
<li>Comunicar los <strong>avances y los logros tempranos</strong> para sostener el impulso.</li>
</ol>
${senge("Capítulo 1: aprendizaje en equipo", "Senge distingue el «diálogo», donde el grupo explora juntos, de la «discusión», donde cada uno defiende su postura. El cambio se sostiene mejor cuando se construye en diálogo.", [
  "¿En qué momentos de un plan de cambio conviene el diálogo y en cuáles la discusión?",
  "¿Cómo podría el agente de cambio fomentar el diálogo en las reuniones con los equipos?",
])}
${preguntas([
  "Armen la matriz de comunicación de su plan de cambio.",
  "¿Qué es lo que NO cambiará para las personas de Producciones Sigma? Escríbanlo.",
])}
${ia(
  "«Redacta un mensaje de 150 palabras que una jefatura pueda decir en voz alta a su equipo para anunciar este cambio: [describe el cambio]. Debe explicar el porqué, qué cambia, qué no cambia y cómo hacer preguntas.»",
  "léanlo en voz alta: si suena a comunicado corporativo, reescríbanlo con las palabras que usa la organización.",
)}`),
    actividad: actividad("4.4 Actividad interactiva: Ordena el plan de gestión del cambio", "m3-plan-cambio", "Ordena las 10 fases del plan de gestión del cambio según las etapas de Lewin."),
    trabajo: trabajo({
      prefijo: "4.6",
      num: 4,
      titulo: "Plan de cambio centrado en las personas",
      pregunta: "¿Cómo hacemos el cambio cuidando a las personas?",
      limite: "2027-06-27T03:59:00.000Z",
      hasta: "sábado 26 de junio",
      nombreCaso: "Producciones Sigma (continúa)",
      caso: CASO_SIGMA,
      extra: `<h3>Las 8 partes del plan</h3>
<table>
<thead><tr><th>Parte</th><th>Pregunta que responde</th></tr></thead>
<tbody>
<tr><td>1. Problema</td><td>¿Qué pasa y qué lo demuestra?</td></tr>
<tr><td>2. Objetivo</td><td>¿Qué queremos lograr y para cuándo?</td></tr>
<tr><td>3. Personas</td><td>¿A quién afecta y quién se puede resistir?</td></tr>
<tr><td>4. Acciones</td><td>¿Qué se hace, quién y cuándo, con el equipo que ya existe?</td></tr>
<tr><td>5. Comunicación</td><td>¿Qué se dice, a quién y cómo?</td></tr>
<tr><td>6. Riesgos</td><td>¿Qué puede fallar y qué haremos?</td></tr>
<tr><td>7. Indicadores</td><td>¿Cómo sabremos que funciona?</td></tr>
<tr><td>8. Primeros 30 días</td><td>¿Qué puede empezar el lunes?</td></tr>
</tbody>
</table>`,
      pasos: [
        "<strong>Anticipen quién se puede resistir</strong> y por qué.",
        "<strong>Armen el campo de fuerzas</strong> del cambio (pueden usar la actividad 3.5 y guardarlo como PDF).",
        "<strong>Definan acciones, responsables, plazos e indicadores.</strong>",
      ],
      subir: "El <strong>plan de cambio en 2 páginas</strong>, con las 8 partes.",
      bootcamp: "el Bootcamp 4, donde entregarán un plan completo en 6 horas.",
    }),
  },
};

// =====================================================================  MÓDULO 3
export const M3 = {
  l1: {
    lectura: lectura("1.3 Lectura complementaria: El estilo de administración se nota en los detalles", `<h2>El estilo de administración se nota en los detalles</h2>
<p>Ninguna empresa escribe «somos teoría X» en su página web. El estilo de administración se descubre en <strong>las prácticas cotidianas</strong>.</p>
<table>
<thead><tr><th>Práctica</th><th>Señal de estilo X</th><th>Señal de estilo Y o Z</th></tr></thead>
<tbody>
<tr><td>Control de horario</td><td>Reloj control estricto y descuentos por minutos.</td><td>Flexibilidad con foco en resultados.</td></tr>
<tr><td>Decisiones</td><td>Sólo decide la jefatura.</td><td>El equipo participa o decide por consenso.</td></tr>
<tr><td>Errores</td><td>Se busca al culpable y se sanciona.</td><td>Se analiza la causa y se aprende.</td></tr>
<tr><td>Información</td><td>Se comparte lo mínimo.</td><td>Se comparten los resultados del negocio.</td></tr>
<tr><td>Carrera</td><td>Puestos estancos y poca movilidad.</td><td>Rotación por áreas y desarrollo de largo plazo (Z).</td></tr>
</tbody>
</table>
<h3>Los sistemas de Likert</h3>
<p>Likert describe un continuo de cuatro sistemas: <strong>autoritario coercitivo, autoritario benevolente, consultivo y participativo</strong>. La mayoría de las organizaciones reales está en algún punto intermedio, y el estilo puede variar entre áreas de una misma empresa.</p>
<h3>¿Hay un estilo correcto?</h3>
<p>No hay un estilo único para todo, pero el estilo debe ser <strong>coherente</strong> con el tipo de trabajo y con lo que la organización quiere lograr. Pedir innovación con un estilo X es una contradicción que el equipo nota de inmediato.</p>
${preguntas([
  "Usen la tabla para ubicar a su organización. ¿Qué estilo predomina y en qué prácticas se nota?",
  "¿Ese estilo ayuda o frena a las personas? Den un ejemplo.",
])}
${ia(
  "«Te describo 5 prácticas de gestión de una empresa [descríbelas]. ¿Qué estilo de administración reflejan según McGregor, Ouchi y Likert? Justifica cada clasificación y dime cuál es más dudosa.»",
  "pongan atención en la clasificación «más dudosa»: es la que deben discutir en equipo con más evidencia.",
)}`),
    actividad: actividad("1.4 Actividad interactiva: Estilos de administración X, Y o Z", "m4-estilos-xyz", "Clasifica 9 prácticas de gestión según la teoría que las inspira."),
  },
  l2: {
    lectura: lectura("2.4 Lectura complementaria: Los subsistemas como un ciclo de vida", `<h2>Los subsistemas como el ciclo de vida de una persona en la organización</h2>
<p>Una forma práctica de entender los cinco subsistemas es seguir a una persona desde que postula hasta que se va.</p>
<table>
<thead><tr><th>Momento</th><th>Subsistema</th><th>Pregunta clave</th></tr></thead>
<tbody>
<tr><td>Postula y es seleccionada</td><td><strong>Integración</strong></td><td>¿Elegimos a la persona adecuada?</td></tr>
<tr><td>Llega, conoce su cargo y es evaluada</td><td><strong>Organización</strong></td><td>¿Sabe qué se espera de ella y cómo lo está haciendo?</td></tr>
<tr><td>Recibe su sueldo, beneficios y condiciones seguras</td><td><strong>Retención</strong></td><td>¿Tiene razones para quedarse?</td></tr>
<tr><td>Se capacita y crece</td><td><strong>Desarrollo</strong></td><td>¿Está aprendiendo y avanzando?</td></tr>
<tr><td>Se registran indicadores de toda su trayectoria</td><td><strong>Auditoría</strong></td><td>¿Sabemos qué está pasando con las personas?</td></tr>
</tbody>
</table>
<h3>Indicadores básicos para la auditoría</h3>
<ul>
<li><strong>Rotación:</strong> personas que salen en el período ÷ dotación promedio × 100.</li>
<li><strong>Ausentismo:</strong> días perdidos ÷ días programados × 100.</li>
<li><strong>Horas de capacitación por persona</strong> al año.</li>
<li><strong>Tiempo para cubrir una vacante</strong> (en días).</li>
</ul>
<blockquote>Los subsistemas están conectados: una inducción deficiente (organización) aumenta la rotación (retención) y obliga a reclutar otra vez (integración).</blockquote>
${preguntas([
  "¿Qué subsistemas existen formalmente en su organización y cuáles se hacen «a la rápida»?",
  "Calculen al menos un indicador (rotación o ausentismo) con datos de la organización.",
])}
${ia(
  "«En una empresa de 25 personas salieron 6 personas este año y la dotación promedio fue de 24. Explícame paso a paso cómo calcular la rotación y qué preguntas debería hacer para interpretar el resultado.»",
  "rehagan el cálculo a mano. La IA puede equivocarse en la aritmética.",
)}`),
    actividad: actividad("2.5 Actividad interactiva: ¿A qué subsistema pertenece?", "m4-subsistemas", "Clasifica 12 prácticas de gestión de personas en los cinco subsistemas."),
  },
  l3: {
    lectura: lectura("3.2 Lectura complementaria: La entrevista por competencias", `<h2>La entrevista por competencias</h2>
<p>Para medir una competencia no basta con preguntar «¿usted trabaja bien en equipo?». La entrevista por competencias busca <strong>conductas pasadas concretas</strong>, porque son el mejor predictor de las conductas futuras.</p>
<h3>El método STAR</h3>
<table>
<thead><tr><th>Letra</th><th>Significa</th><th>Pregunta de apoyo</th></tr></thead>
<tbody>
<tr><td><strong>S</strong></td><td>Situación</td><td>¿Cuál era el contexto?</td></tr>
<tr><td><strong>T</strong></td><td>Tarea</td><td>¿Cuál era tu responsabilidad?</td></tr>
<tr><td><strong>A</strong></td><td>Acción</td><td>¿Qué hiciste tú, concretamente?</td></tr>
<tr><td><strong>R</strong></td><td>Resultado</td><td>¿Qué pasó? ¿Qué aprendiste?</td></tr>
</tbody>
</table>
<h3>Ejemplo para «Liderazgo de equipos»</h3>
<blockquote>«Cuéntame de una vez en que tuviste que lograr que tu equipo cumpliera una meta difícil. ¿Qué hiciste tú para conseguirlo?»</blockquote>
<p>Señales de nivel alto: describe acciones propias («yo organicé», «yo conversé con…»), reconoce el aporte del equipo y explica qué aprendió. Señales de nivel bajo: respuestas generales («siempre motivo a mi equipo») o en plural sin acciones concretas.</p>
<h3>Del nivel observado a la brecha</h3>
<p>Con la entrevista, las pruebas y las referencias se asigna un nivel (1 a 4) a cada competencia y se calcula la brecha: <strong>nivel requerido − nivel observado</strong>. Primero se miran las competencias <strong>críticas</strong>.</p>
${senge("Capítulo 1: dominio personal", "Las personas con alto dominio personal ven la brecha entre su visión y su realidad como una «tensión creativa» que las impulsa a aprender.", [
  "¿Cómo cambia la conversación sobre brechas si la persona la ve como tensión creativa y no como un defecto?",
  "¿Qué preguntas harías en una entrevista para detectar el dominio personal de un candidato?",
])}
${preguntas([
  "Elijan un cargo de su organización y definan 4 o 5 competencias con su nivel requerido.",
  "Escriban una pregunta STAR para cada competencia crítica.",
])}
${ia(
  "«Escribe 2 preguntas de entrevista con método STAR para evaluar la competencia “orientación al cliente” en un cargo de vendedor de tienda. Para cada una, describe cómo sería una respuesta de nivel 1 y una de nivel 4.»",
  "revisen que las preguntas pidan hechos pasados y no hipótesis («¿qué harías si…?»).",
)}`),
    actividad: actividad("3.3 Actividad interactiva: Calculadora de brechas de competencias", "m4-brecha-competencias", "Calcula las brechas de tres postulantes a Coordinador(a) de Turno, decide a quién contratar y arma su plan de capacitación.", 12),
    miniCaso: lectura("3.5 Mini caso: Dos postulantes, una vacante", `<h2>Dos postulantes, una vacante</h2>
<p><em>Caso ficticio. Se resuelve por tu cuenta; las dudas se ven en clase.</em></p>
<p>En <strong>Frigorífico Puerto Claro</strong> renunciaron 5 de 18 personas de un turno. Dijeron que la supervisión las trataba mal. Hoy buscan a alguien para supervisar ese turno.</p>
<table>
<thead><tr><th>Competencia (niveles de 1 a 5)</th><th>Pide el cargo</th><th>Carla</th><th>Andrés</th></tr></thead>
<tbody>
<tr><td>Comunicación con el equipo</td><td>4</td><td>4</td><td>2</td></tr>
<tr><td>Organización de turnos</td><td>4</td><td>3</td><td>4</td></tr>
<tr><td>Conocimiento del proceso</td><td>3</td><td>2</td><td>5</td></tr>
<tr><td>Uso de planillas</td><td>3</td><td>3</td><td>4</td></tr>
</tbody>
</table>
<blockquote><strong>Tu decisión:</strong> calcula la brecha de cada postulante. ¿A quién eliges y qué harías en su primer mes? Escríbelo antes de seguir leyendo.</blockquote>
<h3>Cuando ya hayas decidido</h3>
<p><strong>Dato nuevo:</strong> la capacitación en el proceso dura 2 semanas. La empresa no tiene un programa de comunicación para jefaturas. ¿Cambia tu decisión?</p>
<p>Anota tus dudas en «Tu semana» para conversarlas en clase.</p>`, 15),
  },
  l4: {
    lectura: lectura("4.3 Lectura complementaria: Redactar un buen descriptor de cargo", `<h2>Redactar un buen descriptor de cargo</h2>
<p>El descriptor es la base de casi todos los subsistemas: con él se recluta, se selecciona, se induce, se capacita y se evalúa. Por eso vale la pena redactarlo bien.</p>
<h3>Reglas de redacción</h3>
<ul>
<li><strong>Funciones con verbo en infinitivo + objeto + finalidad:</strong> «Registrar la asistencia diaria del personal para calcular las remuneraciones».</li>
<li><strong>Frecuencia explícita:</strong> diaria, semanal, mensual, anual o esporádica.</li>
<li><strong>Requisitos verificables:</strong> «2 años de experiencia en bodega», no «experiencia suficiente».</li>
<li><strong>Competencias con nivel:</strong> cada una con su nivel requerido según el diccionario de competencias.</li>
<li><strong>Sin sesgos:</strong> no incluir edad, género ni características que no sean necesarias para el cargo.</li>
</ul>
<h3>Errores frecuentes</h3>
<table>
<thead><tr><th>Mal</th><th>Mejor</th></tr></thead>
<tbody>
<tr><td>«Encargarse de la bodega»</td><td>«Controlar el inventario semanal de la bodega para evitar quiebres de stock»</td></tr>
<tr><td>«Persona proactiva y con buena presencia»</td><td>«Iniciativa: nivel 3. Propone mejoras al proceso sin que se las pidan»</td></tr>
<tr><td>«Otras funciones que le asigne la jefatura» como función principal</td><td>Dejarla, si se usa, sólo al final y como función esporádica</td></tr>
</tbody>
</table>
${senge("Capítulo 2: «yo soy mi puesto»", "Senge advierte que cuando las personas se definen sólo por su puesto, pierden de vista cómo su trabajo afecta al resto. Un buen descriptor incluye las relaciones con otras áreas.", [
  "¿Cómo puede un descriptor de cargo reforzar o combatir la discapacidad «yo soy mi puesto»?",
  "¿Qué sección del descriptor muestra cómo el cargo se conecta con el resto de la organización?",
])}
${preguntas([
  "Redacten el perfil del cargo clave del Trabajo aplicado 3 (pueden usar el armador de la actividad 4.4 y guardarlo como PDF).",
  "Intercambien el borrador con otro equipo. ¿Entienden lo mismo al leerlo?",
])}
${ia(
  "«Revisa este borrador de descriptor de cargo y señala: funciones sin verbo o sin frecuencia, requisitos no verificables y posibles sesgos. No lo reescribas completo, sólo marca los problemas: [pega el borrador].»",
  "pedirle que marque y no que reescriba los obliga a corregir ustedes, que es donde está el aprendizaje.",
)}`),
    actividad: actividad("4.4 Actividad interactiva: Armador de descriptor de cargo", "m4-armador-descriptor", "Ubica 10 datos en las secciones correctas del descriptor y luego arma el descriptor de un cargo de tu organización.", 15),
    trabajo: trabajo({
      prefijo: "4.6",
      num: 3,
      titulo: "Subsistemas, perfil de cargo y brechas",
      pregunta: "¿Qué subsistema falla y qué cargo se necesita?",
      limite: "2027-06-01T03:59:00.000Z",
      hasta: "lunes 31 de mayo",
      nombreCaso: "Producciones Sigma",
      caso: CASO_SIGMA,
      extra: `<h3>Dos postulantes al cargo clave</h3>
<p>La empresa ya entrevistó a dos personas. Ustedes definen el nivel que exige el cargo (escala 1 a 4) y lo comparan con el nivel observado:</p>
<table>
<thead><tr><th>Competencia</th><th>Postulante 1: Marcela</th><th>Postulante 2: Rodrigo</th></tr></thead>
<tbody>
<tr><td>Liderazgo de equipos</td><td>3</td><td>2</td></tr>
<tr><td>Comunicación y retroalimentación</td><td>4</td><td>2</td></tr>
<tr><td>Conocimiento del proceso productivo</td><td>2</td><td>4</td></tr>
<tr><td>Herramientas digitales</td><td>2</td><td>3</td></tr>
</tbody>
</table>
<p>Marcela dirigió equipos en una empresa de alimentos y no conoce la industria automotriz. Rodrigo lleva 8 años en la planta de Sigma y nunca ha tenido personas a cargo.</p>`,
      pasos: [
        "<strong>Ubiquen el subsistema que falla</strong> y muestren qué dato del caso lo respalda.",
        "<strong>Redacten el perfil del cargo clave</strong>, con sus competencias y el nivel requerido (pueden usar el armador de la actividad 4.4).",
        "<strong>Calculen las brechas de los 2 postulantes</strong> y decidan a quién elegir y cómo cerrar sus brechas.",
      ],
      subir: "El <strong>perfil de cargo</strong>, la <strong>tabla de brechas</strong> y la <strong>decisión fundamentada</strong>.",
      bootcamp: "el Bootcamp 3, donde propondrán una solución a un cliente.",
    }),
  },
};
