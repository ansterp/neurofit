// Explicaciones sencillas de cada ejercicio, paso a paso, y para qué sirve en
// el día a día. Escritas para que cualquiera las entienda a la primera, sin
// jerga ni teclas (los atajos de teclado se indican aparte).
// «use» describe qué se practica; no promete mejoras fuera de la aplicación.

export const GUIDES = {
  /* ---------- Memoria ---------- */
  'lista-palabras': {
    steps: ['Aparecen unas palabras. Léelas con calma e intenta recordarlas.', 'Cuando desaparezcan, escribe una palabra y pulsa «Añadir».', 'Sigue con todas las que recuerdes, en el orden que quieras.', 'Cuando no recuerdes más, pulsa «He terminado».'],
    use: 'Practicas recordar listas, como la compra o los recados del día.'
  },
  'reconocer-palabras': {
    steps: ['Aparecen unas palabras. Intenta recordarlas.', 'Después verás más palabras mezcladas: unas estaban y otras son nuevas.', 'Toca solo las que habías visto antes.', 'Pulsa «Comprobar». Ojo: tocar una nueva cuenta como fallo.'],
    use: 'Practicas reconocer lo que ya has visto, como saber si ya leíste una noticia.'
  },
  'span-digitos': {
    steps: ['Aparecen números de uno en uno. Míralos con atención.', 'Cuando terminen, escríbelos en el mismo orden.', 'Pulsa «Aceptar». Si aciertas, la siguiente serie será un poco más larga.'],
    use: 'Practicas retener datos un momento, como un número de teléfono o un código.'
  },
  'span-inverso': {
    steps: ['Aparecen números de uno en uno.', 'Cuando terminen, escríbelos al revés: empieza por el último.', 'Ejemplo: si ves 3 – 8 – 1, escribe 183.'],
    use: 'Practicas manejar información en la cabeza, no solo recordarla.'
  },
  'patrones-visuales': {
    steps: ['Se iluminan algunas casillas de una cuadrícula. Fíjate en cuáles son.', 'La cuadrícula se apaga.', 'Toca las casillas que estaban iluminadas y pulsa «Comprobar».'],
    use: 'Practicas la memoria visual, como recordar dónde dejaste las cosas.'
  },
  'secuencia-espacial': {
    steps: ['Las casillas se iluminan de una en una. Fíjate en el orden.', 'Cuando terminen, tócalas en el mismo orden en que se encendieron.'],
    use: 'Practicas recordar recorridos y orden de pasos, como un camino nuevo.'
  },
  'posiciones-objetos': {
    steps: ['Verás varios objetos colocados en una cuadrícula. Fíjate dónde está cada uno.', 'Después desaparecen.', 'Te preguntaremos por cada objeto: toca la casilla donde estaba.'],
    use: 'Practicas recordar dónde están las cosas: llaves, gafas o el coche en el aparcamiento.'
  },
  'historia': {
    steps: ['Lee la historia con calma. Cuando la tengas, pulsa «Ya lo tengo».', 'La historia desaparece.', 'Responde las preguntas eligiendo la opción correcta.'],
    use: 'Practicas recordar lo que lees o lo que te cuentan.'
  },
  'pares-asociados': {
    steps: ['Verás parejas: un dibujo y una palabra. Intenta recordar qué va con qué.', 'Después verás solo el dibujo.', 'Elige la palabra que lo acompañaba.', 'Estas parejas volverán otro día para repasarlas.'],
    use: 'Practicas unir datos, como recordar el nombre de una persona al ver su cara.'
  },
  'n-back': {
    steps: ['Aparecen letras de una en una.', 'Pulsa «Coincide» si la letra es la misma que salió unas posiciones antes (el número te lo indica arriba).', 'Si no coincide, no pulses nada.', 'Ejemplo con 1: si sale A y luego otra A, pulsa.'],
    use: 'Practicas mantener información fresca mientras llega información nueva.'
  },
  'letras-numeros': {
    steps: ['Aparecen letras y números mezclados, de uno en uno.', 'Escribe primero los números, de menor a mayor.', 'Después las letras, en orden alfabético.', 'Ejemplo: si ves B 3 A 1, escribe 13AB.'],
    use: 'Practicas ordenar información en la cabeza.'
  },
  'suma-acumulada': {
    steps: ['Empiezas con un número.', 'Después aparecen sumas y restas de una en una: ve haciendo la cuenta de cabeza.', 'Al final escribe el total.'],
    use: 'Practicas llevar la cuenta, como al sumar lo que vas echando al carro.'
  },
  'eval-memoria-inmediata': {
    steps: ['Aparecen unas palabras. Léelas con calma.', 'Cuando desaparezcan, escribe todas las que recuerdes, en cualquier orden.', 'Más tarde te las volveremos a pedir.'],
    use: 'Sirve para conocer tu punto de partida en memoria.'
  },
  'recuerdo-diferido': {
    steps: ['Al principio de la sesión verás una lista de palabras: intenta recordarlas.', 'Harás otros ejercicios entre medias.', 'Al final de la sesión escribe todas las palabras que recuerdes.'],
    use: 'Practicas recordar algo un rato después, no solo en el momento.'
  },
  'memoria-largo-plazo': {
    steps: ['Verás dibujos de parejas que aprendiste otro día.', 'Elige la palabra que iba con cada dibujo.'],
    use: 'Practicas recuperar lo aprendido días atrás.'
  },

  /* ---------- Lógica ---------- */
  'series-numericas': {
    steps: ['Mira la serie de números y busca qué cambia de uno a otro.', 'Ejemplo: 2, 4, 6, 8… suma 2 cada vez, así que sigue el 10.', 'Toca el número que continúa la serie.'],
    use: 'Practicas encontrar patrones y reglas.'
  },
  'series-letras': {
    steps: ['Mira la serie de letras. Arriba tienes el abecedario como ayuda.', 'Cuenta cuántas letras salta cada vez.', 'Ejemplo: A, C, E… salta una letra, así que sigue la G.', 'Toca la letra que continúa.'],
    use: 'Practicas encontrar patrones y reglas.'
  },
  'matrices': {
    steps: ['Verás una tabla de dibujos con un hueco.', 'Mira qué cambia en cada fila y columna: la forma, el color o la cantidad.', 'Toca el dibujo que completa la tabla.'],
    use: 'Practicas razonar con lo que ves.'
  },
  'acertijos': {
    steps: ['Lee el acertijo despacio. No hay prisa.', 'Cuidado: la primera respuesta que se te ocurre a veces es la trampa.', 'Elige la respuesta o escríbela. Después verás la explicación.'],
    use: 'Practicas pensar con calma antes de responder.'
  },
  'deduccion': {
    steps: ['Lee las pistas sobre varias personas o cosas.', 'Ordénalas en tu cabeza (o con los dedos) según las pistas.', 'Responde la pregunta.'],
    use: 'Practicas sacar conclusiones a partir de datos.'
  },
  'problemas-matematicos': {
    steps: ['Lee el problema con calma.', 'Piensa qué cuentas hay que hacer.', 'Escribe el resultado y pulsa «Responder».'],
    use: 'Practicas resolver cuentas de la vida diaria: precios, repartos, tiempos.'
  },
  'pensamiento-lateral': {
    steps: ['Lee la situación: parece imposible o rara.', 'Piensa qué estás dando por supuesto sin motivo.', 'Elige la explicación. Después verás la solución.'],
    use: 'Practicas mirar un problema desde otro ángulo.'
  },
  'silogismos': {
    steps: ['Lees dos frases que se dan por ciertas, con palabras inventadas.', 'Decide si la conclusión se deduce de ellas.', 'Responde «Sí» o «No». No importa si las palabras tienen sentido: solo la lógica.'],
    use: 'Practicas razonar sin dejarte llevar por lo que parece.'
  },
  'balanza': {
    steps: ['Te dicen cuánto pesan unas figuras comparadas con otras.', 'Ejemplo: si 1 ▲ pesa como 2 ■, entonces 3 ▲ pesan como 6 ■.', 'Elige cuántas figuras hacen falta para equilibrar.'],
    use: 'Practicas el razonamiento con cantidades.'
  },
  'codigo-secreto': {
    steps: ['Verás una palabra y su versión en clave.', 'Compara letra a letra para descubrir cómo se cambia.', 'Escribe en clave la palabra nueva.'],
    use: 'Practicas descubrir reglas y aplicarlas.'
  },

  /* ---------- Velocidad ---------- */
  'calculo-rapido': {
    steps: ['Aparece una operación sencilla.', 'Toca el resultado correcto lo antes que puedas.', 'Tienes 1 minuto. Mejor acertar que correr: los fallos restan.'],
    use: 'Practicas la agilidad con los números.'
  },
  'comparar-simbolos': {
    steps: ['Aparecen dos filas de símbolos.', 'Si son exactamente iguales, pulsa «Iguales».', 'Si hay alguna diferencia, pulsa «Diferentes».', 'Tienes 1 minuto.'],
    use: 'Practicas fijarte en los detalles rápidamente.'
  },
  'numero-mayor': {
    steps: ['Arriba pone MAYOR o MENOR.', 'Toca el número más grande o el más pequeño, según lo que pida.', 'Tienes 1 minuto.'],
    use: 'Practicas reaccionar rápido sin equivocarte.'
  },
  'categorias-rapidas': {
    steps: ['Arriba ves un grupo, por ejemplo «frutas».', 'Aparece una palabra: pulsa «Sí» si es de ese grupo y «No» si no lo es.', 'Tienes 1 minuto.'],
    use: 'Practicas encontrar palabras y su significado con rapidez.'
  },
  'verificar-operaciones': {
    steps: ['Aparece una cuenta ya hecha, por ejemplo 7 + 5 = 12.', 'Pulsa «Correcta» si el resultado está bien e «Incorrecta» si no.', 'Tienes 1 minuto.'],
    use: 'Practicas revisar cuentas rápidamente, como un tique de compra.'
  },
  'diferente-rapido': {
    steps: ['Verás varios símbolos iguales y uno distinto.', 'Toca el que es diferente.', 'Tienes 1 minuto.'],
    use: 'Practicas encontrar rápido lo que no encaja.'
  },
  'clave-simbolos': {
    steps: ['Arriba tienes una clave: cada símbolo va con un número.', 'Aparece un símbolo: búscalo en la clave.', 'Toca su número.', 'Tienes poco más de 1 minuto.'],
    use: 'Practicas la rapidez al consultar y emparejar información.'
  },

  /* ---------- Atención ---------- */
  'buscar-simbolo': {
    steps: ['Arriba ves el símbolo que tienes que buscar.', 'Toca cada vez que aparezca en el tablero.', 'Cuando no encuentres más, pulsa «No encuentro más».', 'Tocar uno que no es cuenta como fallo.'],
    use: 'Practicas buscar algo entre muchas cosas, como un producto en una estantería.'
  },
  'encontrar-diferencias': {
    steps: ['Verás dos dibujos casi iguales.', 'Busca lo que ha cambiado en la copia.', 'Toca cada cambio en la copia.'],
    use: 'Practicas fijarte con detalle.'
  },
  'detectar-errores': {
    steps: ['Verás una serie de números o de palabras.', 'Hay justo un error: un número que no sigue el orden o una palabra mal escrita.', 'Tócalo.'],
    use: 'Practicas revisar con atención, como al repasar una factura o un texto.'
  },
  'stroop': {
    steps: ['Aparece el nombre de un color, pero pintado de otro color.', 'Toca el color de la TINTA, no lo que pone.', 'Ejemplo: si pone «ROJO» en letras azules, toca azul.', 'Tienes 1 minuto.'],
    use: 'Practicas no dejarte llevar por el primer impulso.'
  },
  'vigilancia': {
    steps: ['Aparecen letras de una en una.', 'Pulsa «Ahora» solo cuando salga una X justo después de una A.', 'Con cualquier otra letra, no pulses.'],
    use: 'Practicas mantener la atención un rato seguido.'
  },
  'flancos': {
    steps: ['Verás una fila de flechas.', 'Fíjate solo en la flecha del CENTRO.', 'Toca hacia dónde apunta, aunque las de los lados apunten a otro sitio.', 'Tienes 1 minuto.'],
    use: 'Practicas concentrarte en lo importante e ignorar lo que distrae.'
  },
  'contar-simbolos': {
    steps: ['Arriba ves el símbolo que tienes que contar.', 'Cuenta cuántas veces aparece en el tablero.', 'Escribe el número antes de que acabe el tiempo.'],
    use: 'Practicas la concentración y la precisión.'
  },

  /* ---------- Cálculo ---------- */
  'calculo-mental': {
    steps: ['Aparece una operación.', 'Calcula de cabeza, sin papel.', 'Recuerda: las multiplicaciones y divisiones van antes que las sumas y restas.', 'Escribe el resultado y pulsa «Responder».'],
    use: 'Practicas las cuentas del día a día sin calculadora.'
  },
  'estimacion': {
    steps: ['Aparece una operación difícil y tienes pocos segundos.', 'No hace falta el resultado exacto: redondea los números.', 'Elige la opción que más se acerque.'],
    use: 'Practicas calcular «a ojo», como saber si te llega el dinero.'
  },
  'porcentajes': {
    steps: ['Lee la pregunta (descuentos, mitades, cuartos…).', 'Calcula de cabeza.', 'Escribe el resultado. Si tiene decimales, usa la coma.'],
    use: 'Practicas entender descuentos, propinas y ofertas.'
  },
  'cadena-operaciones': {
    steps: ['Empiezas con un número.', 'Aplica cada operación una detrás de otra, en orden.', 'Escribe el resultado final.'],
    use: 'Practicas hacer cuentas por pasos sin perder el hilo.'
  },

  /* ---------- Creatividad ---------- */
  'usos-alternativos': {
    steps: ['Te proponemos un objeto corriente.', 'Escribe usos distintos al normal, uno cada vez, y pulsa «Añadir».', 'Cuantas más ideas y más variadas, mejor. No hay respuestas malas.', 'Cuando acabes, pulsa «He terminado».'],
    use: 'Practicas buscar soluciones nuevas a cosas de siempre.'
  },
  'asociacion-ideas': {
    steps: ['Verás dos cosas que parecen no tener relación.', 'Escribe todo lo que las une: algo en común, una historia, un uso…', 'Una idea cada vez. Pulsa «He terminado» al acabar.'],
    use: 'Practicas relacionar ideas distintas.'
  },
  'continuar-historia': {
    steps: ['Lee el comienzo de la historia.', 'Escribe cómo sigue, usando las palabras que se piden.', 'No importa la ortografía perfecta: importa que se entienda.', 'Pulsa «He terminado» al acabar.'],
    use: 'Practicas expresarte y ordenar ideas por escrito.'
  },
  'problemas-abiertos': {
    steps: ['Lee el problema.', 'Escribe todas las soluciones que se te ocurran, una cada vez.', 'Prueba ideas de tipos distintos. Pulsa «He terminado» al acabar.'],
    use: 'Practicas buscar varias salidas a un mismo problema.'
  },
  'consecuencias': {
    steps: ['Lee la situación imaginaria («¿Qué pasaría si…?»).', 'Escribe consecuencias, una cada vez: cercanas, lejanas, curiosas…', 'Pulsa «He terminado» al acabar.'],
    use: 'Practicas imaginar y anticipar.'
  },

  /* ---------- Flexibilidad ---------- */
  'cambio-tareas': {
    steps: ['Aparece un número y arriba una pregunta.', 'Si pregunta PAR o IMPAR, responde eso (par: 2, 4, 6, 8).', 'Si pregunta MAYOR o MENOR, compáralo con 5.', 'La pregunta cambia a veces: léela siempre.'],
    use: 'Practicas cambiar de tarea sin liarte.'
  },
  'reglas-cambiantes': {
    steps: ['Verás una carta y cuatro cartas de muestra.', 'Toca la muestra que creas que va con ella: por color, por forma o por cantidad.', 'Nadie te dice la regla: te decimos si aciertas y tú la descubres.', 'De vez en cuando la regla cambia sin avisar.'],
    use: 'Practicas adaptarte cuando las normas cambian.'
  },
  'stroop-alterno': {
    steps: ['Aparece el nombre de un color pintado de otro color.', 'Si arriba pone PALABRA, toca lo que está escrito.', 'Si pone TINTA, toca el color de las letras.'],
    use: 'Practicas cambiar de criterio rápidamente.'
  },
  'clasificacion-alterna': {
    steps: ['Aparece una palabra y una pregunta arriba.', '«¿Ser vivo?»: responde si la palabra es un animal o planta.', '«¿Más de 5 letras?»: cuenta sus letras.', 'La pregunta cambia: léela siempre.'],
    use: 'Practicas cambiar de forma de pensar.'
  },

  /* ---------- Lenguaje ---------- */
  'sinonimos': {
    steps: ['Verás una palabra.', 'Toca la opción que significa lo mismo (o casi lo mismo).', 'Ejemplo: «contento» → «alegre».'],
    use: 'Practicas el vocabulario y encontrar la palabra justa.'
  },
  'antonimos': {
    steps: ['Verás una palabra.', 'Toca la opción que significa lo contrario.', 'Ejemplo: «alto» → «bajo». Cuidado: a veces hay un sinónimo como trampa.'],
    use: 'Practicas el vocabulario.'
  },
  'definiciones': {
    steps: ['Lee la explicación.', 'Toca la palabra que corresponde.'],
    use: 'Practicas encontrar la palabra que tienes «en la punta de la lengua».'
  },
  'analogias': {
    steps: ['Lees algo como: «Perro es a ladrar como gato es a…».', 'Piensa qué relación hay entre las dos primeras palabras.', 'Busca la que tiene la misma relación: «maullar».'],
    use: 'Practicas encontrar relaciones entre ideas.'
  },
  'comprension-lectora': {
    steps: ['Lee el texto con calma. Se queda a la vista.', 'Responde las preguntas. Puedes volver a leer siempre que quieras.'],
    use: 'Practicas entender bien lo que lees.'
  },
  'anagramas': {
    steps: ['Verás letras desordenadas y una pista de su tema.', 'Ordénalas para formar una palabra.', 'Escríbela y pulsa «Responder». Si no la ves, pulsa «No lo sé».'],
    use: 'Practicas el vocabulario y la agilidad con las palabras.'
  },
  'palabra-intrusa': {
    steps: ['Verás cinco palabras.', 'Cuatro son del mismo grupo y una no.', 'Toca la que no encaja.'],
    use: 'Practicas agrupar ideas.'
  },
  'fluidez-verbal': {
    steps: ['Te damos una letra.', 'Escribe palabras que empiecen por ella, una cada vez, y pulsa «Añadir».', 'Sin nombres propios. Tienes poco más de 1 minuto.'],
    use: 'Practicas encontrar palabras con facilidad al hablar.'
  },
  'ortografia': {
    steps: ['Verás varias formas de escribir una palabra.', 'Toca la que está bien escrita.', 'Fíjate en b/v, g/j, la h y las tildes.'],
    use: 'Practicas la ortografía y la atención al detalle.'
  }
};

export const guideFor = id => GUIDES[id] || null;
