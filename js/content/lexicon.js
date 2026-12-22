// Contenidos léxicos: sinónimos, antónimos, definiciones y analogías.
// Formato compacto "palabra|respuesta|categoría gramatical|dificultad(1-3)".

const parse = s => s.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  const [w, a, pos, d] = l.split('|'); return { id: w, word: w, answer: a, pos, d: Number(d) };
});

export const SYNONYMS = parse(`
rápido|veloz|adj|1
feliz|contento|adj|1
empezar|comenzar|v|1
terminar|acabar|v|1
bonito|hermoso|adj|1
enorme|gigantesco|adj|1
hablar|conversar|v|1
mirar|observar|v|1
casa|hogar|n|1
fácil|sencillo|adj|1
difícil|complicado|adj|1
alumno|estudiante|n|1
enfadado|enojado|adj|1
regalo|obsequio|n|1
cara|rostro|n|1
cabello|pelo|n|1
antiguo|viejo|adj|1
delgado|flaco|adj|1
miedo|temor|n|1
error|fallo|n|1
lugar|sitio|n|1
ayudar|auxiliar|v|1
elegir|escoger|v|1
contestar|responder|v|1
lanzar|arrojar|v|1
sosegado|tranquilo|adj|2
efímero|pasajero|adj|2
pericia|destreza|n|2
insólito|inusual|adj|2
perspicaz|sagaz|adj|2
apacible|sereno|adj|2
vestigio|rastro|n|2
tenaz|perseverante|adj|2
ímpetu|impulso|n|2
diáfano|transparente|adj|2
lóbrego|sombrío|adj|2
inerme|indefenso|adj|2
vehemente|apasionado|adj|2
sucinto|breve|adj|2
ocaso|atardecer|n|2
pulcro|aseado|adj|2
mitigar|aliviar|v|2
anhelar|ansiar|v|2
eludir|evitar|v|2
vislumbrar|entrever|v|2
exiguo|escaso|adj|3
abyecto|vil|adj|3
inefable|indescriptible|adj|3
conspicuo|ilustre|adj|3
ignoto|desconocido|adj|3
nimio|insignificante|adj|3
perentorio|apremiante|adj|3
acrimonia|aspereza|n|3
inocuo|inofensivo|adj|3
prolegómeno|preámbulo|n|3
pusilánime|cobarde|adj|3
dilucidar|esclarecer|v|3
denuesto|insulto|n|3
soslayar|esquivar|v|3
baladí|trivial|adj|3
óbice|obstáculo|n|3
fútil|frívolo|adj|3
ufano|orgulloso|adj|3
vetusto|anticuado|adj|3
proscribir|prohibir|v|3
`);

export const ANTONYMS = parse(`
alto|bajo|adj|1
frío|caliente|adj|1
abrir|cerrar|v|1
subir|bajar|v|1
ganar|perder|v|1
lleno|vacío|adj|1
rico|pobre|adj|1
claro|oscuro|adj|1
dulce|amargo|adj|1
ruidoso|silencioso|adj|1
entrada|salida|n|1
amor|odio|n|1
duro|blando|adj|1
ancho|estrecho|adj|1
encender|apagar|v|1
recordar|olvidar|v|1
comprar|vender|v|1
temprano|tarde|adv|1
generoso|tacaño|adj|2
optimista|pesimista|adj|2
escaso|abundante|adj|2
humilde|soberbio|adj|2
construir|destruir|v|2
aceptar|rechazar|v|2
valiente|cobarde|adj|2
permitir|prohibir|v|2
sencillo|complejo|adj|2
aumentar|disminuir|v|2
ordenado|caótico|adj|2
nítido|borroso|adj|2
alabar|criticar|v|2
diurno|nocturno|adj|2
locuaz|taciturno|adj|3
efímero|perenne|adj|3
pródigo|avaro|adj|3
diligente|negligente|adj|3
prolijo|conciso|adj|3
afable|arisco|adj|3
exhaustivo|somero|adj|3
benévolo|malévolo|adj|3
acrecentar|mermar|v|3
ensalzar|denigrar|v|3
dócil|indómito|adj|3
precario|estable|adj|3
inicuo|justo|adj|3
loar|vituperar|v|3
sagaz|obtuso|adj|3
`);

/** Grupos de palabras de significado cercano: nunca se usan como distractor
 *  de una respuesta del mismo grupo (evita dos opciones correctas). */
export const NEAR_GROUPS = [
  ['tranquilo', 'sereno', 'sosegado', 'apacible'], ['pasajero', 'breve', 'efímero', 'sucinto'], ['frívolo', 'trivial', 'insignificante', 'nimio', 'fútil', 'baladí'],
  ['anticuado', 'viejo', 'antiguo', 'vetusto'], ['esquivar', 'evitar', 'eludir', 'soslayar'], ['apremiante', 'urgente'], ['ilustre', 'conspicuo'],
  ['tacaño', 'avaro'], ['conciso', 'somero', 'breve'], ['criticar', 'denigrar', 'vituperar'], ['taciturno', 'silencioso', 'callado'],
  ['disminuir', 'mermar'], ['prohibir', 'rechazar'], ['borroso', 'oscuro'], ['cobarde', 'pusilánime'], ['complejo', 'complicado', 'difícil'],
  ['escaso', 'exiguo'], ['vil', 'abyecto'], ['sagaz', 'perspicaz'], ['obstáculo', 'óbice'], ['orgulloso', 'ufano', 'soberbio'], ['sencillo', 'fácil']
];
export function near(a, b) {
  if (a === b) return true;
  return NEAR_GROUPS.some(g => g.includes(a) && g.includes(b));
}

/** Definiciones: el usuario debe identificar la palabra. */
export const DEFINITIONS = parse(`
biblioteca|Lugar donde se guardan y consultan libros.|n|1
puntual|Que llega a la hora acordada.|adj|1
cosecha|Conjunto de frutos que se recogen de la tierra.|n|1
humilde|Que no presume de sus logros.|adj|1
olvidar|Dejar de tener algo en la memoria.|v|1
semáforo|Aparato que regula el tráfico con luces.|n|1
madrugar|Levantarse muy temprano.|v|1
huérfano|Persona que ha perdido a sus padres.|n|1
tímido|Que siente vergüenza al relacionarse con otros.|adj|1
brújula|Instrumento que indica el norte magnético.|n|1
efímero|Que dura muy poco tiempo.|adj|2
ambiguo|Que puede entenderse de varias maneras.|adj|2
ecuánime|Que juzga con imparcialidad y serenidad.|adj|2
procrastinar|Aplazar tareas que deberían hacerse.|v|2
altruismo|Preocupación desinteresada por el bien ajeno.|n|2
anacronismo|Algo que no corresponde a la época en que se sitúa.|n|2
elocuente|Que se expresa con fluidez y capacidad de persuadir.|adj|2
reticente|Que se muestra reacio o desconfiado.|adj|2
ubicuo|Que está o parece estar en todas partes.|adj|2
empatía|Capacidad de ponerse en el lugar de otra persona.|n|2
paradoja|Idea que parece contradictoria pero puede ser cierta.|n|2
resiliencia|Capacidad de adaptarse y superar situaciones adversas.|n|2
pragmático|Que da prioridad a lo práctico y útil.|adj|2
inexorable|Que no se puede evitar ni detener.|adj|3
idiosincrasia|Rasgos propios y distintivos de una persona o colectivo.|n|3
sinecura|Empleo bien retribuido que exige poco trabajo.|n|3
perogrullada|Verdad tan evidente que resulta ridículo decirla.|n|3
filantropía|Amor al género humano manifestado en ayuda a los demás.|n|3
hermético|Cerrado de tal modo que no deja pasar nada.|adj|3
lacónico|Que se expresa con muy pocas palabras.|adj|3
melifluo|Excesivamente dulce o delicado en el trato o al hablar.|adj|3
vilipendiar|Despreciar o tratar con desdén a alguien.|v|3
epítome|Resumen o ejemplo que reúne lo esencial de algo.|n|3
quimera|Aquello que se desea pero es imposible o irreal.|n|3
inane|Vano, fútil, sin sustancia.|adj|3
pleonasmo|Uso de palabras innecesarias que refuerzan lo ya dicho.|n|3
abstemio|Que no toma bebidas alcohólicas.|adj|2
misántropo|Persona que rehúye el trato con los demás.|n|3
inopia|Gran pobreza o escasez.|n|3
`);

/** Analogías: [A, B, C, respuesta, [distractores], explicación, dificultad] */
export const ANALOGIES = [
  ['pájaro', 'nido', 'abeja', 'colmena', ['flor', 'miel', 'enjambre'], 'Es el lugar donde vive.', 1],
  ['mano', 'guante', 'pie', 'calcetín', ['zapato', 'dedo', 'tobillo'], 'Prenda que lo cubre directamente.', 1],
  ['día', 'sol', 'noche', 'luna', ['estrella', 'oscuridad', 'sueño'], 'Astro que se asocia a cada momento.', 1],
  ['pez', 'agua', 'ave', 'aire', ['nido', 'pluma', 'árbol'], 'Medio en el que se desplaza.', 1],
  ['libro', 'leer', 'canción', 'escuchar', ['cantar', 'música', 'escribir'], 'Acción con la que se disfruta.', 1],
  ['frío', 'invierno', 'calor', 'verano', ['sol', 'fuego', 'otoño'], 'Estación que lo caracteriza.', 1],
  ['pintor', 'pincel', 'escritor', 'pluma', ['libro', 'novela', 'tinta'], 'Instrumento de trabajo.', 1],
  ['perro', 'ladrar', 'gato', 'maullar', ['ronronear', 'arañar', 'saltar'], 'Sonido característico.', 1],
  ['cuchillo', 'cortar', 'escoba', 'barrer', ['limpiar', 'suelo', 'fregar'], 'Función principal.', 1],
  ['ojo', 'ver', 'nariz', 'oler', ['respirar', 'cara', 'oír'], 'Sentido asociado.', 1],
  ['semilla', 'árbol', 'huevo', 'pollo', ['gallina', 'nido', 'cáscara'], 'Lo que llega a ser.', 2],
  ['capitán', 'barco', 'piloto', 'avión', ['aeropuerto', 'vuelo', 'cabina'], 'Quien lo dirige.', 2],
  ['hambre', 'comer', 'sed', 'beber', ['agua', 'sudar', 'dormir'], 'Acción que lo satisface.', 2],
  ['termómetro', 'temperatura', 'báscula', 'peso', ['kilo', 'altura', 'balanza'], 'Magnitud que mide.', 2],
  ['minuto', 'hora', 'mes', 'año', ['semana', 'día', 'siglo'], 'Unidad que lo contiene (60 y 12 veces).', 2],
  ['lento', 'tortuga', 'rápido', 'guepardo', ['caracol', 'perro', 'carrera'], 'Animal que lo simboliza.', 2],
  ['autor', 'novela', 'compositor', 'sinfonía', ['orquesta', 'director', 'piano'], 'Obra que crea.', 2],
  ['grano', 'arena', 'gota', 'lluvia', ['nube', 'mar', 'charco'], 'Unidad mínima del conjunto.', 2],
  ['arquitecto', 'plano', 'músico', 'partitura', ['concierto', 'nota', 'instrumento'], 'Documento en el que plasma su obra.', 2],
  ['oveja', 'rebaño', 'lobo', 'manada', ['bosque', 'cachorro', 'aullido'], 'Nombre del grupo.', 2],
  ['abierto', 'cerrado', 'diurno', 'nocturno', ['solar', 'mañana', 'despierto'], 'Relación de opuestos.', 2],
  ['kilo', 'gramo', 'kilómetro', 'metro', ['distancia', 'centímetro', 'milla'], 'Mil unidades de la medida base.', 2],
  ['sequía', 'agua', 'apagón', 'electricidad', ['luz', 'oscuridad', 'tormenta'], 'Lo que falta.', 3],
  ['prólogo', 'libro', 'obertura', 'ópera', ['música', 'telón', 'final'], 'Parte inicial de una obra.', 3],
  ['astrónomo', 'estrellas', 'entomólogo', 'insectos', ['plantas', 'fósiles', 'aves'], 'Lo que estudia.', 3],
  ['efímero', 'eterno', 'locuaz', 'callado', ['hablador', 'rápido', 'sabio'], 'Relación de opuestos.', 3],
  ['erosión', 'roca', 'óxido', 'hierro', ['agua', 'color', 'tiempo'], 'Proceso que desgasta un material.', 3],
  ['bisturí', 'cirujano', 'cincel', 'escultor', ['mármol', 'carpintero', 'estatua'], 'Herramienta propia del oficio.', 3],
  ['miope', 'lejos', 'sordo', 'sonidos', ['oído', 'cerca', 'gritos'], 'Lo que percibe con dificultad.', 3],
  ['acelerador', 'velocidad', 'termostato', 'temperatura', ['calefacción', 'frío', 'grado'], 'Lo que regula.', 3],
  ['hipótesis', 'experimento', 'acusación', 'juicio', ['abogado', 'condena', 'delito'], 'Procedimiento que la pone a prueba.', 3],
  ['archipiélago', 'islas', 'constelación', 'estrellas', ['planetas', 'galaxia', 'cielo'], 'Conjunto formado por ellas.', 3],
  ['catalizador', 'reacción', 'lubricante', 'movimiento', ['aceite', 'motor', 'fricción'], 'Lo que facilita.', 3],
  ['sinopsis', 'película', 'resumen', 'texto', ['libro', 'título', 'índice'], 'Versión breve de su contenido.', 3]
];
