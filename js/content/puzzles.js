// Acertijos lógicos, pensamiento lateral y propuestas creativas.
// En `options`, la primera es la correcta.

export const RIDDLES = [
  { id: 'r1', d: 1, q: 'Un granjero tiene 17 ovejas. Todas menos 9 se escapan. ¿Cuántas le quedan?', options: ['9', '8', '17', '0'], exp: '«Todas menos 9» significa que 9 no se escapan.' },
  { id: 'r2', d: 1, q: 'Si 5 máquinas fabrican 5 piezas en 5 minutos, ¿cuánto tardan 100 máquinas en fabricar 100 piezas?', options: ['5 minutos', '100 minutos', '20 minutos', '1 minuto'], exp: 'Cada máquina fabrica una pieza en 5 minutos, en paralelo.' },
  { id: 'r3', d: 1, q: 'Un bate y una pelota cuestan 1,10 €. El bate cuesta 1 € más que la pelota. ¿Cuánto cuesta la pelota?', options: ['0,05 €', '0,10 €', '0,15 €', '0,01 €'], exp: 'Pelota = x, bate = x + 1 → 2x + 1 = 1,10 → x = 0,05.' },
  { id: 'r4', d: 1, q: 'El padre de Ana tiene cinco hijas: Lala, Lele, Lili, Lolo y…', options: ['Ana', 'Lulu', 'Lula', 'No se puede saber'], exp: 'La quinta hija es la propia Ana.' },
  { id: 'r5', d: 1, q: 'En una carrera adelantas al que va segundo. ¿En qué posición estás ahora?', options: ['Segundo', 'Primero', 'Tercero', 'Depende'], exp: 'Ocupas su lugar: la segunda posición.' },
  { id: 'r6', d: 2, q: 'Unos nenúfares duplican su superficie cada día y cubren el lago en 48 días. ¿Cuándo cubrían la mitad?', options: ['El día 47', 'El día 24', 'El día 46', 'El día 36'], exp: 'Si se duplica cada día, la víspera había la mitad.' },
  { id: 'r7', d: 2, q: 'Tienes tres cajas mal etiquetadas: «manzanas», «naranjas» y «mezcla». Todas las etiquetas son falsas. ¿De cuál sacarías una sola fruta para etiquetarlas todas?', options: ['De la etiquetada «mezcla»', 'De la de «manzanas»', 'De la de «naranjas»', 'Es imposible con una sola fruta'], exp: 'La de «mezcla» contiene solo un tipo; sabido ese, las otras dos se deducen.' },
  { id: 'r8', d: 2, q: 'Todos los zorps son lops. Algunos lops son tins. ¿Qué se puede afirmar con seguridad?', options: ['Ninguna de las otras afirmaciones es segura', 'Algunos zorps son tins', 'Todos los tins son zorps', 'Ningún zorp es tin'], exp: 'Los lops que son tins podrían no ser zorps.' },
  { id: 'r9', d: 2, q: 'Un reloj tarda 5 segundos en dar las 6 campanadas. ¿Cuánto tarda en dar las 12?', options: ['11 segundos', '10 segundos', '12 segundos', '9 segundos'], exp: '6 campanadas = 5 intervalos de 1 s; 12 campanadas = 11 intervalos.' },
  { id: 'r10', d: 2, q: 'Si ayer fue el día después del lunes, ¿qué día será pasado mañana?', options: ['Viernes', 'Jueves', 'Miércoles', 'Sábado'], exp: 'Ayer fue martes → hoy es miércoles → pasado mañana, viernes.' },
  { id: 'r11', d: 2, q: 'Una botella y su tapón pesan 110 g. La botella pesa 100 g más que el tapón. ¿Cuánto pesa el tapón?', options: ['5 g', '10 g', '15 g', '1 g'], exp: 't + (t + 100) = 110 → t = 5.' },
  { id: 'r12', d: 2, q: 'En un cajón hay calcetines negros y blancos sueltos. A oscuras, ¿cuántos debes sacar para asegurar un par del mismo color?', options: ['3', '2', '4', '5'], exp: 'Con dos colores, al tercer calcetín se repite uno.' },
  { id: 'r13', d: 2, q: 'Si tres gatos cazan tres ratones en tres minutos, ¿cuántos gatos hacen falta para cazar 60 ratones en 30 minutos?', options: ['6', '60', '3', '30'], exp: 'Cada gato caza 1 ratón cada 3 min → 10 en 30 min. 60 / 10 = 6.' },
  { id: 'r14', d: 3, q: 'Ana dice: «Benito miente». Benito dice: «Carla miente». Carla dice: «Ana y Benito mienten». ¿Quién dice la verdad?', options: ['Solo Benito', 'Solo Ana', 'Solo Carla', 'Ana y Carla'], exp: 'Si Benito dice la verdad, Carla miente y Ana miente: es coherente. Las demás opciones generan contradicción.' },
  { id: 'r15', d: 3, q: 'Tienes 8 monedas iguales y una pesa algo más. Con una balanza de platillos, ¿cuántas pesadas necesitas como mínimo para encontrarla con seguridad?', options: ['2', '3', '1', '4'], exp: 'Divide en 3-3-2: una pesada reduce a 3 o 2 monedas; otra la identifica.' },
  { id: 'r16', d: 3, q: 'Un caracol sube 3 m por el día y resbala 2 m por la noche en un pozo de 10 m. ¿En qué día sale?', options: ['El día 8', 'El día 10', 'El día 7', 'El día 9'], exp: 'Tras 7 días está a 7 m; el octavo día sube 3 m y sale antes de resbalar.' },
  { id: 'r17', d: 3, q: 'La edad de un padre es hoy el triple que la de su hijo. Dentro de 12 años será el doble. ¿Cuántos años tiene el hijo?', options: ['12', '10', '14', '16'], exp: '3h + 12 = 2(h + 12) → h = 12.' },
  { id: 'r18', d: 3, q: 'Una cuerda rodea la Tierra por el ecuador. Si la alargas 6,28 m y la separas por igual del suelo, ¿a qué altura queda aproximadamente?', options: ['A 1 metro', 'A 1 milímetro', 'A 1 centímetro', 'A 6 metros'], exp: '2π·Δr = 6,28 → Δr ≈ 1 m, sin importar el tamaño del círculo.' },
  { id: 'r19', d: 3, q: 'Si algunos artistas son ingenieros y ningún ingeniero es impuntual, ¿qué es seguro?', options: ['Algunos artistas no son impuntuales', 'Ningún artista es impuntual', 'Todos los ingenieros son artistas', 'Algunos impuntuales son ingenieros'], exp: 'Los artistas que son ingenieros no son impuntuales.' },
  { id: 'r20', d: 3, q: 'En una fila de 5 personas, Eva está justo en el centro. Luis está a la izquierda de Eva, pero no en un extremo. ¿En qué posición está Luis contando desde la izquierda?', options: ['Segunda', 'Primera', 'Cuarta', 'Tercera'], exp: 'Eva ocupa la 3.ª; a su izquierda sin ser extremo solo queda la 2.ª.' },
  { id: 'r21', d: 1, q: '¿Qué pesa más: un kilo de plumas o un kilo de hierro?', options: ['Pesan lo mismo', 'El hierro', 'Las plumas', 'Depende del volumen'], exp: 'Ambos pesan un kilo.' },
  { id: 'r22', d: 1, q: 'Un médico te da 3 pastillas y te dice que tomes una cada media hora. ¿Cuánto tardas en tomarlas todas?', options: ['1 hora', '1 hora y media', '30 minutos', '2 horas'], exp: 'Una al inicio, otra a los 30 min y la última a los 60 min.' },
  { id: 'r23', d: 2, q: 'Cuatro amigos se dan la mano una vez cada uno con cada otro. ¿Cuántos apretones hay?', options: ['6', '8', '12', '4'], exp: 'Combinaciones de 4 elementos tomados de 2 en 2: 4·3/2 = 6.' },
  { id: 'r24', d: 3, q: 'Un tren de 200 m cruza un túnel de 800 m a 72 km/h. ¿Cuánto tarda desde que entra la locomotora hasta que sale el último vagón?', options: ['50 segundos', '40 segundos', '10 segundos', '60 segundos'], exp: '72 km/h = 20 m/s. Recorre 800 + 200 = 1.000 m → 50 s.' },
  { id: 'r25', d: 2, q: 'Si en 2 días 3 pintores pintan 3 vallas, ¿cuántas vallas pintan 6 pintores en 4 días?', options: ['12', '6', '9', '24'], exp: 'El doble de pintores y el doble de días: 3 · 2 · 2 = 12.' },
  { id: 'r26', d: 3, q: 'Una prueba tiene preguntas que valen +4 si aciertas y −1 si fallas. Respondes 20 y obtienes 55 puntos. ¿Cuántas acertaste?', options: ['15', '14', '16', '13'], exp: '4a − (20 − a) = 55 → 5a = 75 → a = 15.' }
];

export const LATERAL = [
  { id: 'l1', d: 1, q: '¿Qué tiene agujas pero no pincha?', options: ['Un reloj', 'Un cactus', 'Un erizo', 'Un pino'], exp: 'Las agujas del reloj marcan la hora.' },
  { id: 'l2', d: 1, q: 'Un hombre empuja su coche hasta un hotel y anuncia que está arruinado. ¿Qué ocurre?', options: ['Está jugando a un juego de mesa', 'Ha tenido una avería', 'Le han robado', 'Es el dueño del hotel'], exp: 'En ciertos juegos de mesa, caer en un hotel ajeno puede arruinarte.' },
  { id: 'l3', d: 1, q: 'Cuanto más le quitas, más grande se hace. ¿Qué es?', options: ['Un agujero', 'Una deuda', 'Una sombra', 'Una montaña'], exp: 'Al quitar tierra, el agujero crece.' },
  { id: 'l4', d: 2, q: 'Una mujer dispara a su marido, lo mantiene bajo el agua cinco minutos y después lo cuelga. Media hora después cenan juntos. ¿Cómo es posible?', options: ['Ella es fotógrafa y revela una foto', 'Era un actor', 'Fue un sueño', 'Era un muñeco'], exp: 'Dispara la cámara, revela la foto en líquido y la cuelga a secar.' },
  { id: 'l5', d: 2, q: 'Un hombre vive en el piso 10. Cada mañana baja en ascensor, pero al volver sube hasta el 7 y luego va andando, salvo los días de lluvia. ¿Por qué?', options: ['Es de baja estatura y con el paraguas alcanza el botón del 10', 'Hace ejercicio', 'El ascensor está averiado', 'Visita a un vecino del 7'], exp: 'Con el paraguas llega al botón más alto.' },
  { id: 'l6', d: 2, q: 'Dos padres y dos hijos van de pesca. Pescan tres peces y cada uno se lleva uno. ¿Cómo es posible?', options: ['Son abuelo, padre e hijo', 'Uno no quería pez', 'Pescaron otro después', 'Compartieron uno'], exp: 'Tres personas: el padre es a la vez padre e hijo.' },
  { id: 'l7', d: 2, q: 'Un hombre entra en un bar y pide un vaso de agua. El camarero le apunta con una pistola de juguete. El hombre da las gracias y se va. ¿Qué pasaba?', options: ['Tenía hipo y el susto se lo quitó', 'Era un atraco', 'Se conocían', 'El agua estaba agotada'], exp: 'El camarero le quitó el hipo con un susto.' },
  { id: 'l8', d: 1, q: '¿Qué se rompe al nombrarlo?', options: ['El silencio', 'Un espejo', 'Una promesa', 'El cristal'], exp: 'Al pronunciar «silencio», dejas de estar en silencio.' },
  { id: 'l9', d: 2, q: 'Un pastor tiene un lobo, una cabra y una col, y una barca donde solo cabe él y una cosa. ¿Qué debe cruzar primero?', options: ['La cabra', 'El lobo', 'La col', 'Nada: debe cruzar solo'], exp: 'Lobo y col pueden quedarse juntos; la cabra no puede quedarse con ninguno.' },
  { id: 'l10', d: 3, q: 'Una mujer tuvo dos hijos el mismo día, a la misma hora, del mismo año, pero no son gemelos. ¿Cómo?', options: ['Son parte de unos trillizos', 'Uno es adoptado', 'Nacieron en países distintos', 'Es imposible'], exp: 'Dos de tres trillizos no son «gemelos».' },
  { id: 'l11', d: 3, q: 'Un hombre murió en un campo, junto a un paquete sin abrir. No hay huellas alrededor. ¿Qué es el paquete más probable?', options: ['Un paracaídas que no se abrió', 'Comida en mal estado', 'Un regalo', 'Una bomba'], exp: 'Cayó desde el aire: el paquete era su paracaídas.' },
  { id: 'l12', d: 1, q: 'Tiene dientes pero no come. ¿Qué es?', options: ['Un peine', 'Un tiburón', 'Una sierra eléctrica', 'Un bebé'], exp: 'Las púas del peine se llaman dientes.' },
  { id: 'l13', d: 2, q: 'Hay una habitación con tres interruptores fuera y una bombilla dentro. Solo puedes entrar una vez. ¿Cómo sabes cuál la enciende?', options: ['Enciendes uno un rato, lo apagas, enciendes otro y tocas la bombilla', 'Pruebas uno por uno', 'Miras por la cerradura', 'Es imposible saberlo'], exp: 'Encendida = segundo; apagada y caliente = primero; fría = tercero.' },
  { id: 'l14', d: 3, q: 'Un hombre es encontrado muerto en una habitación cerrada con un charco de agua y serrín en el suelo. ¿Qué ocurrió?', options: ['Se subió a un bloque de hielo que se derritió', 'Lo envenenaron', 'Se inundó la habitación', 'Fue un accidente doméstico eléctrico'], exp: 'El hielo, conservado en serrín, se derritió y dejó el charco.' },
  { id: 'l15', d: 2, q: '¿Qué puede llenar una habitación sin ocupar espacio?', options: ['La luz', 'El aire', 'El agua', 'El sonido de un piano'], exp: 'La luz no ocupa volumen.' },
  { id: 'l16', d: 3, q: 'Un camión queda atascado bajo un puente, a pocos centímetros de pasar. ¿Qué es lo más rápido para liberarlo?', options: ['Desinflar un poco los neumáticos', 'Romper el puente', 'Descargar la mercancía', 'Llamar a una grúa'], exp: 'Al desinflar, el camión baja unos centímetros.' },
  { id: 'l17', d: 1, q: 'Si me nombras, desaparezco; si no, existo. Pero no soy el silencio. Soy un…', options: ['Secreto', 'Fantasma', 'Sueño', 'Recuerdo'], exp: 'Un secreto deja de serlo al contarlo.' },
  { id: 'l18', d: 2, q: 'Un hombre afeitándose 20 veces al día sigue teniendo barba. ¿Por qué?', options: ['Es barbero', 'Usa una cuchilla mala', 'Tiene una enfermedad', 'Nunca se mira al espejo'], exp: 'Afeita a otros, no a sí mismo.' }
];

/** Usos alternativos: objeto + usos habituales (para estimar originalidad). */
export const ALT_USES = [
  { id: 'u-ladrillo', obj: 'un ladrillo', common: ['construir', 'pared', 'muro', 'pisapapeles', 'tope', 'puerta', 'arma', 'peso', 'escalon', 'calzar', 'romper', 'casa'] },
  { id: 'u-clip', obj: 'un clip', common: ['papel', 'sujetar', 'ganzua', 'abrir', 'cerradura', 'reset', 'sim', 'pendiente', 'gancho', 'limpiar', 'unas'] },
  { id: 'u-periodico', obj: 'un periódico', common: ['leer', 'envolver', 'limpiar', 'cristales', 'abanico', 'gorro', 'barco', 'papiroflexia', 'fuego', 'encender', 'suelo', 'pintar', 'mosca'] },
  { id: 'u-cuchara', obj: 'una cuchara', common: ['comer', 'remover', 'medir', 'cavar', 'catapulta', 'espejo', 'tambor', 'abrir', 'lata', 'musica'] },
  { id: 'u-botella', obj: 'una botella vacía', common: ['florero', 'jarron', 'maceta', 'regar', 'lampara', 'vela', 'mensaje', 'rodillo', 'hucha', 'agua', 'juego'] },
  { id: 'u-calcetin', obj: 'un calcetín', common: ['marioneta', 'titere', 'limpiar', 'trapo', 'guardar', 'funda', 'monedero', 'guante', 'polvo', 'saquito'] },
  { id: 'u-neumatico', obj: 'un neumático viejo', common: ['columpio', 'maceta', 'asiento', 'flotador', 'reciclar', 'sandalias', 'parque', 'barrera', 'mesa', 'entrenar'] },
  { id: 'u-cuerda', obj: 'una cuerda', common: ['atar', 'saltar', 'escalar', 'tender', 'ropa', 'columpio', 'medir', 'tirar', 'nudo', 'cinturon', 'correa'] },
  { id: 'u-lata', obj: 'una lata vacía', common: ['lapicero', 'maceta', 'telefono', 'hucha', 'farolillo', 'vela', 'zanco', 'tambor', 'diana', 'guardar'] },
  { id: 'u-percha', obj: 'una percha de alambre', common: ['colgar', 'ropa', 'abrir', 'coche', 'gancho', 'antena', 'burbujas', 'desatascar', 'movil', 'marshmallow'] },
  { id: 'u-paraguas', obj: 'un paraguas', common: ['lluvia', 'sol', 'baston', 'defensa', 'alcanzar', 'gancho', 'lampara', 'colgar', 'sombrilla'] },
  { id: 'u-sabana', obj: 'una sábana', common: ['cama', 'disfraz', 'fantasma', 'cortina', 'cabana', 'mantel', 'picnic', 'vela', 'hamaca', 'cuerda', 'pantalla'] },
  { id: 'u-tenedor', obj: 'un tenedor', common: ['comer', 'peinar', 'batir', 'marcar', 'galletas', 'jardin', 'rastrillo', 'pinchar', 'soporte'] },
  { id: 'u-caja', obj: 'una caja de cartón', common: ['guardar', 'mudanza', 'casa', 'gato', 'juguete', 'nave', 'coche', 'mesa', 'disfraz', 'trineo', 'reciclar'] },
  { id: 'u-vela', obj: 'una vela', common: ['luz', 'iluminar', 'aroma', 'cera', 'sellar', 'cumpleanos', 'cajon', 'lubricar', 'relajar', 'decorar'] },
  { id: 'u-gafas', obj: 'unas gafas rotas', common: ['lupa', 'fuego', 'arte', 'decorar', 'disfraz', 'reparar', 'pendientes', 'escultura'] },
  { id: 'u-globo', obj: 'un globo', common: ['decorar', 'fiesta', 'jugar', 'agua', 'antiestres', 'electricidad', 'pelo', 'tambor', 'molde', 'pinata'] },
  { id: 'u-corcho', obj: 'un tapón de corcho', common: ['tapar', 'flotador', 'tablero', 'chinchetas', 'posavasos', 'sello', 'pesca', 'llavero', 'proteger'] }
];

/** Problemas abiertos para generar soluciones. */
export const OPEN_PROBLEMS = [
  { id: 'p1', prompt: '¿Cómo podría un barrio reducir el ruido nocturno sin prohibir nada?' },
  { id: 'p2', prompt: '¿Cómo animarías a la gente a subir por las escaleras en lugar de usar el ascensor?' },
  { id: 'p3', prompt: 'Una biblioteca municipal casi no recibe visitas. Propón ideas para revitalizarla.' },
  { id: 'p4', prompt: '¿Cómo podrían reducirse los desperdicios de comida en un restaurante?' },
  { id: 'p5', prompt: '¿Cómo harías que una reunión de trabajo de una hora durase la mitad?' },
  { id: 'p6', prompt: 'Una ciudad quiere que más personas vayan en bicicleta. ¿Qué medidas propondrías?' },
  { id: 'p7', prompt: '¿Cómo podrías ayudar a una persona mayor del vecindario que vive sola, sin invadir su intimidad?' },
  { id: 'p8', prompt: '¿Cómo podría un colegio reducir el uso de papel?' },
  { id: 'p9', prompt: 'Tienes que mantener una casa fresca en verano sin aire acondicionado. ¿Qué harías?' },
  { id: 'p10', prompt: '¿Cómo conseguirías que un grupo de desconocidos se conozca rápidamente en un evento?' },
  { id: 'p11', prompt: 'Un pueblo pierde población cada año. Propón ideas para atraer nuevos habitantes.' },
  { id: 'p12', prompt: '¿Cómo reducirías las colas en un supermercado a la hora punta?' },
  { id: 'p13', prompt: '¿Cómo recordarías regar tus plantas si siempre se te olvida?' },
  { id: 'p14', prompt: 'Se ha ido la luz durante un día entero en tu casa. ¿Cómo te organizarías?' }
];

/** «¿Qué pasaría si…?» (consecuencias). */
export const WHAT_IFS = [
  { id: 'w1', prompt: '¿Qué pasaría si las personas no necesitaran dormir?' },
  { id: 'w2', prompt: '¿Qué pasaría si todos los relojes del mundo se detuvieran a la vez?' },
  { id: 'w3', prompt: '¿Qué pasaría si los animales pudieran votar?' },
  { id: 'w4', prompt: '¿Qué pasaría si de repente la gravedad fuese la mitad?' },
  { id: 'w5', prompt: '¿Qué pasaría si nadie pudiera mentir?' },
  { id: 'w6', prompt: '¿Qué pasaría si el dinero desapareciera mañana?' },
  { id: 'w7', prompt: '¿Qué pasaría si pudiéramos recordar absolutamente todo?' },
  { id: 'w8', prompt: '¿Qué pasaría si los días durasen 30 horas?' },
  { id: 'w9', prompt: '¿Qué pasaría si las plantas crecieran diez veces más rápido?' },
  { id: 'w10', prompt: '¿Qué pasaría si todos habláramos el mismo idioma desde mañana?' },
  { id: 'w11', prompt: '¿Qué pasaría si los colores dejaran de existir?' },
  { id: 'w12', prompt: '¿Qué pasaría si se pudiera viajar a cualquier lugar en un segundo?' }
];

/** Comienzos de historia. */
export const STORY_STARTS = [
  { id: 's1', text: 'Al abrir el buzón, Clara encontró una carta con su propia letra, fechada dentro de diez años.' },
  { id: 's2', text: 'El último tren de la noche se detuvo en una estación que no aparecía en ningún mapa.' },
  { id: 's3', text: 'Aquella mañana, todos los perros de la ciudad empezaron a caminar en la misma dirección.' },
  { id: 's4', text: 'El viejo relojero aseguraba que uno de sus relojes no medía el tiempo, sino otra cosa.' },
  { id: 's5', text: 'Cuando la marea bajó más que nunca, apareció una puerta de madera en mitad de la playa.' },
  { id: 's6', text: 'La biblioteca tenía una norma extraña: nadie podía leer el libro del último estante.' },
  { id: 's7', text: 'Durante el apagón, Javier oyó que alguien llamaba a la puerta desde dentro del armario.' },
  { id: 's8', text: 'El pueblo celebraba cada año una fiesta en honor a un vecino del que nadie recordaba el nombre.' },
  { id: 's9', text: 'La científica revisó los datos tres veces: la montaña había crecido un metro en una noche.' },
  { id: 's10', text: 'En el desván de su abuela, Leo encontró un mapa con una cruz en su propio dormitorio.' },
  { id: 's11', text: 'El robot de limpieza dejó de limpiar y empezó a dibujar en el suelo del museo.' },
  { id: 's12', text: 'Cada vez que llovía, en el jardín aparecía una silla que nadie había puesto allí.' }
];

/** Pares de conceptos lejanos para asociación de ideas. */
export const IDEA_PAIRS = [
  ['océano', 'biblioteca'], ['reloj', 'bosque'], ['música', 'cocina'], ['puente', 'amistad'], ['nieve', 'ordenador'],
  ['abeja', 'ciudad'], ['espejo', 'tiempo'], ['tren', 'memoria'], ['semilla', 'escuela'], ['faro', 'teléfono'],
  ['mapa', 'emoción'], ['volcán', 'conversación'], ['hilo', 'historia'], ['luna', 'mercado'], ['llave', 'canción'],
  ['desierto', 'museo'], ['paraguas', 'idea'], ['ajedrez', 'jardín']
];
