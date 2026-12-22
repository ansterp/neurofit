// Bancos de palabras y estímulos. Ampliables: basta con añadir entradas.

export const WORD_CATEGORIES = {
  animales: { label: 'animal', plural: 'animales', words: ['perro', 'gato', 'caballo', 'vaca', 'oveja', 'cerdo', 'conejo', 'tigre', 'león', 'elefante', 'jirafa', 'cebra', 'lobo', 'zorro', 'oso', 'ardilla', 'ratón', 'delfín', 'ballena', 'tiburón', 'águila', 'búho', 'loro', 'pingüino', 'tortuga', 'serpiente', 'rana', 'abeja', 'hormiga', 'mariposa', 'camello', 'canguro', 'gorila', 'pato', 'gallina'] },
  frutas: { label: 'fruta', plural: 'frutas', words: ['manzana', 'pera', 'plátano', 'naranja', 'limón', 'fresa', 'uva', 'cereza', 'melocotón', 'sandía', 'melón', 'piña', 'kiwi', 'mango', 'ciruela', 'higo', 'granada', 'frambuesa', 'mandarina', 'coco', 'albaricoque', 'papaya'] },
  verduras: { label: 'verdura u hortaliza', plural: 'verduras y hortalizas', words: ['zanahoria', 'lechuga', 'cebolla', 'patata', 'pimiento', 'pepino', 'calabacín', 'berenjena', 'espinaca', 'brócoli', 'coliflor', 'ajo', 'puerro', 'apio', 'guisante', 'alcachofa', 'rábano', 'acelga'] },
  herramientas: { label: 'herramienta', plural: 'herramientas', words: ['martillo', 'destornillador', 'sierra', 'alicates', 'taladro', 'clavo', 'tornillo', 'pala', 'rastrillo', 'hacha', 'cincel', 'tijeras', 'brocha', 'serrucho', 'llave inglesa', 'tenazas', 'lija'] },
  muebles: { label: 'mueble', plural: 'muebles', words: ['mesa', 'silla', 'sofá', 'armario', 'cama', 'estantería', 'cómoda', 'sillón', 'escritorio', 'taburete', 'mesita', 'perchero', 'vitrina', 'aparador', 'banqueta'] },
  ropa: { label: 'prenda de ropa', plural: 'prendas de ropa', words: ['camisa', 'pantalón', 'falda', 'abrigo', 'chaqueta', 'jersey', 'bufanda', 'guante', 'sombrero', 'calcetín', 'zapato', 'bota', 'cinturón', 'corbata', 'vestido', 'gorra', 'chaleco', 'pijama'] },
  transportes: { label: 'medio de transporte', plural: 'medios de transporte', words: ['coche', 'autobús', 'tren', 'avión', 'barco', 'bicicleta', 'moto', 'camión', 'metro', 'tranvía', 'helicóptero', 'taxi', 'velero', 'patinete', 'furgoneta', 'submarino', 'globo aerostático'] },
  profesiones: { label: 'profesión', plural: 'profesiones', words: ['médico', 'maestra', 'bombero', 'piloto', 'cocinero', 'abogada', 'carpintero', 'enfermera', 'panadero', 'periodista', 'arquitecta', 'fontanero', 'jardinero', 'músico', 'pintor', 'electricista', 'farmacéutica', 'veterinario'] },
  instrumentos: { label: 'instrumento musical', plural: 'instrumentos musicales', words: ['guitarra', 'piano', 'violín', 'flauta', 'tambor', 'trompeta', 'arpa', 'saxofón', 'clarinete', 'violonchelo', 'acordeón', 'triángulo', 'gaita', 'oboe', 'xilófono'] },
  cuerpo: { label: 'parte del cuerpo', plural: 'partes del cuerpo', words: ['mano', 'pie', 'brazo', 'pierna', 'cabeza', 'rodilla', 'codo', 'hombro', 'cuello', 'dedo', 'oreja', 'nariz', 'boca', 'ojo', 'espalda', 'tobillo', 'muñeca', 'frente'] },
  naturaleza: { label: 'elemento del paisaje', plural: 'elementos del paisaje', words: ['río', 'montaña', 'lago', 'bosque', 'playa', 'desierto', 'isla', 'valle', 'volcán', 'cueva', 'cascada', 'colina', 'selva', 'pradera', 'acantilado', 'glaciar'] },
  cocina: { label: 'utensilio de cocina', plural: 'utensilios de cocina', words: ['sartén', 'olla', 'cuchara', 'tenedor', 'cuchillo', 'plato', 'vaso', 'taza', 'jarra', 'colador', 'bandeja', 'cazo', 'rallador', 'batidora', 'cucharón', 'tetera'] },
  colores: { label: 'color', plural: 'colores', words: ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'rosa', 'gris', 'negro', 'blanco', 'marrón', 'turquesa', 'beige', 'granate', 'ocre'] },
  paises: { label: 'país', plural: 'países', words: ['España', 'Francia', 'Italia', 'Portugal', 'Alemania', 'Japón', 'China', 'Brasil', 'México', 'Argentina', 'Chile', 'Perú', 'Egipto', 'Canadá', 'India', 'Grecia', 'Suecia', 'Noruega', 'Marruecos', 'Colombia'] },
  deportes: { label: 'deporte', plural: 'deportes', words: ['fútbol', 'tenis', 'baloncesto', 'natación', 'ciclismo', 'golf', 'rugby', 'boxeo', 'esquí', 'voleibol', 'atletismo', 'remo', 'judo', 'balonmano', 'surf', 'escalada'] }
};

/** Sustantivos concretos aptos para listas de memoria (sin colores ni países). */
export const MEMORY_WORDS = Object.entries(WORD_CATEGORIES)
  .filter(([k]) => !['colores', 'paises', 'profesiones', 'deportes'].includes(k))
  .flatMap(([, c]) => c.words.filter(w => !w.includes(' ')));

/** Palabras abstractas o neutras (para pares asociados y señuelos). */
export const PAIR_WORDS = ['puente', 'carta', 'sal', 'invierno', 'espejo', 'música', 'arena', 'nube', 'papel', 'cuerda', 'jardín', 'moneda', 'puerta', 'hielo', 'cristal', 'ventana', 'madera', 'ciudad', 'sombra', 'viento', 'fuego', 'ruido', 'silencio', 'mapa', 'hilo', 'pluma', 'piedra', 'lluvia', 'domingo', 'verano', 'secreto', 'tormenta', 'castillo', 'escalera', 'mercado', 'faro', 'túnel', 'plaza', 'museo', 'teatro', 'reloj', 'botón', 'ancla', 'canción', 'huella', 'promesa', 'frontera', 'orilla', 'semilla', 'cometa'];

/** Objetos representados con emoji (posiciones, asociaciones). */
export const EMOJI_ITEMS = [
  ['🍎', 'manzana'], ['🔑', 'llave'], ['🎸', 'guitarra'], ['⚓', 'ancla'], ['🌵', 'cactus'], ['🕯️', 'vela'], ['📚', 'libros'], ['🎈', 'globo'],
  ['🧭', 'brújula'], ['⏰', 'despertador'], ['🚲', 'bicicleta'], ['🌂', 'paraguas'], ['🎩', 'sombrero'], ['🦉', 'búho'], ['🐢', 'tortuga'], ['🐙', 'pulpo'],
  ['🍄', 'seta'], ['🌙', 'luna'], ['⭐', 'estrella'], ['🔔', 'campana'], ['🧲', 'imán'], ['💡', 'bombilla'], ['✂️', 'tijeras'], ['🎲', 'dado'],
  ['🦋', 'mariposa'], ['🍋', 'limón'], ['🍇', 'uvas'], ['🥕', 'zanahoria'], ['🌻', 'girasol'], ['🐝', 'abeja'], ['🦊', 'zorro'], ['🐳', 'ballena'],
  ['🚀', 'cohete'], ['⛵', 'velero'], ['🔭', 'telescopio'], ['🎻', 'violín'], ['🥁', 'tambor'], ['🧸', 'osito'], ['🐌', 'caracol'], ['🎁', 'regalo'],
  ['📷', 'cámara'], ['🍐', 'pera'], ['🌈', 'arcoíris'], ['🐧', 'pingüino'], ['🦀', 'cangrejo'], ['🍉', 'sandía'], ['🧀', 'queso'], ['🎺', 'trompeta']
];

/** Palabras con una forma incorrecta frecuente: [correcta, incorrecta]. */
export const MISSPELLINGS = [
  ['bombilla', 'bonbilla'], ['ambulancia', 'anbulancia'], ['hervir', 'herbir'], ['jirafa', 'girafa'], ['cerveza', 'cerbeza'], ['excelente', 'exelente'],
  ['explicar', 'esplicar'], ['extraño', 'estraño'], ['viaje', 'viage'], ['examen', 'exámen'], ['joven', 'jóven'], ['también', 'tamvién'],
  ['caballo', 'cavallo'], ['avión', 'abión'], ['bicicleta', 'vicicleta'], ['vacuna', 'bacuna'], ['desayuno', 'desalluno'], ['gente', 'jente'],
  ['mágico', 'májico'], ['tijeras', 'tigeras'], ['objeto', 'obgeto'], ['exacto', 'esacto'], ['sencillo', 'sensillo'], ['proceso', 'procezo'],
  ['aprobar', 'aprovar'], ['árbol', 'arbol'], ['lápiz', 'lapiz'], ['fácil', 'facil'], ['móvil', 'movil'], ['débil', 'debil'],
  ['hacer', 'aser'], ['llave', 'yave'], ['vaso', 'baso'], ['hormiga', 'ormiga'], ['ahorro', 'aorro'], ['zanahoria', 'zanaoria'],
  ['vegetal', 'bejetal'], ['enhorabuena', 'enorabuena'], ['observar', 'ovservar'], ['subir', 'suvir'], ['escribir', 'escrivir'], ['nuevo', 'nuebo'],
  ['cocina', 'cozina'], ['cerebro', 'serebro'], ['diferencia', 'diferenzia'], ['silencio', 'silenzio'], ['hielo', 'ielo'], ['prohibir', 'proibir']
];
