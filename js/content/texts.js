// Textos originales para memoria de historias y comprensión lectora.
// En cada pregunta, la primera opción es la correcta (se barajan al mostrarse).

export const STORIES = [
  {
    id: 'st-faro', d: 1, title: 'El faro',
    text: 'Marta trabajaba como farera en una pequeña isla del norte. Cada tarde, a las siete, subía los 114 escalones del faro con un termo de té de menta. Un martes de octubre, una tormenta apagó la luz principal. Marta encendió la lámpara de reserva y avisó por radio al puerto de Ribamar. Gracias a ella, un pesquero llamado «Gaviota» pudo regresar sin problemas.',
    questions: [
      { q: '¿Cuántos escalones tenía el faro?', options: ['114', '141', '104', '120'] },
      { q: '¿Qué bebida llevaba Marta?', options: ['Té de menta', 'Café', 'Chocolate caliente', 'Té verde'] },
      { q: '¿Qué día ocurrió la tormenta?', options: ['Un martes de octubre', 'Un jueves de noviembre', 'Un martes de septiembre', 'Un lunes de octubre'] },
      { q: '¿Cómo se llamaba el pesquero?', options: ['Gaviota', 'Ribamar', 'Estrella', 'Marea'] },
      { q: '¿A qué puerto avisó Marta?', options: ['Ribamar', 'Gaviota', 'Puerto Norte', 'Riba del Mar'] }
    ]
  },
  {
    id: 'st-mercado', d: 1, title: 'El mercado',
    text: 'El sábado, Andrés fue al mercado con una lista de cinco cosas: tomates, pan integral, queso de cabra, dos kilos de naranjas y café. Gastó 23 euros. En el puesto de la fruta se encontró con su antigua profesora de piano, Elena, que le regaló un ramo de lavanda. Al volver a casa se dio cuenta de que había olvidado el café.',
    questions: [
      { q: '¿Qué día fue Andrés al mercado?', options: ['El sábado', 'El domingo', 'El viernes', 'El lunes'] },
      { q: '¿Cuánto dinero gastó?', options: ['23 euros', '32 euros', '25 euros', '20 euros'] },
      { q: '¿Qué se le olvidó comprar?', options: ['Café', 'Pan integral', 'Queso de cabra', 'Tomates'] },
      { q: '¿Qué le regaló Elena?', options: ['Un ramo de lavanda', 'Un ramo de rosas', 'Una bolsa de naranjas', 'Un libro de partituras'] },
      { q: '¿De qué había sido profesora Elena?', options: ['De piano', 'De violín', 'De matemáticas', 'De canto'] }
    ]
  },
  {
    id: 'st-tren', d: 2, title: 'El tren nocturno',
    text: 'Lucía tomó el tren nocturno de las 22:40 hacia Lisboa. Viajaba en el vagón 7, litera 23, con una maleta verde y un cuaderno de dibujo. Su compañero de compartimento, un ingeniero llamado Tomás, le contó que iba a inaugurar un puente. A las tres de la madrugada el tren se detuvo cuarenta minutos por un ciervo en la vía. Llegaron a las 9:15, con media hora de retraso.',
    questions: [
      { q: '¿A qué hora salía el tren?', options: ['22:40', '23:40', '22:15', '21:40'] },
      { q: '¿En qué vagón viajaba Lucía?', options: ['7', '23', '17', '3'] },
      { q: '¿De qué color era su maleta?', options: ['Verde', 'Azul', 'Roja', 'Negra'] },
      { q: '¿Por qué se detuvo el tren?', options: ['Por un ciervo en la vía', 'Por una avería', 'Por la nieve', 'Por un cambio de locomotora'] },
      { q: '¿Qué iba a hacer Tomás?', options: ['Inaugurar un puente', 'Diseñar una estación', 'Visitar a su hermana', 'Dar una conferencia'] },
      { q: '¿Cuánto tiempo duró la parada?', options: ['Cuarenta minutos', 'Media hora', 'Una hora', 'Quince minutos'] }
    ]
  },
  {
    id: 'st-huerto', d: 1, title: 'El huerto comunitario',
    text: 'En el barrio de San Lorenzo, doce vecinos crearon un huerto en un solar abandonado. Plantaron calabazas, judías y fresas. El más mayor, Ramón, de 81 años, se encargaba del riego cada mañana a las ocho. En junio celebraron la primera cosecha con una comida en la que cada vecino preparó un plato con lo recogido. La receta más votada fue una crema de calabaza.',
    questions: [
      { q: '¿Cuántos vecinos crearon el huerto?', options: ['Doce', 'Diez', 'Veinte', 'Ocho'] },
      { q: '¿Cuántos años tenía Ramón?', options: ['81', '78', '18', '85'] },
      { q: '¿Qué cultivo NO se menciona?', options: ['Tomates', 'Calabazas', 'Judías', 'Fresas'] },
      { q: '¿En qué mes celebraron la cosecha?', options: ['Junio', 'Julio', 'Mayo', 'Septiembre'] },
      { q: '¿Cuál fue la receta más votada?', options: ['Crema de calabaza', 'Tarta de fresas', 'Ensalada de judías', 'Pastel de calabaza'] }
    ]
  },
  {
    id: 'st-museo', d: 2, title: 'El cuadro desaparecido',
    text: 'El jueves por la mañana, la directora del museo, Inés Ferrer, descubrió que faltaba un pequeño cuadro de la sala 4: un paisaje de 1887 con tres molinos. El vigilante nocturno, Julián, aseguró que a las dos de la madrugada seguía en su sitio. Las cámaras mostraron a una persona con abrigo amarillo a las 6:20. Al final se supo que el cuadro había sido retirado por un restaurador que olvidó registrar la salida.',
    questions: [
      { q: '¿Cómo se llamaba la directora?', options: ['Inés Ferrer', 'Inés Fuentes', 'Elena Ferrer', 'Isabel Ferrer'] },
      { q: '¿En qué sala estaba el cuadro?', options: ['Sala 4', 'Sala 3', 'Sala 7', 'Sala 1'] },
      { q: '¿Qué aparecía en el cuadro?', options: ['Tres molinos', 'Dos barcos', 'Un faro', 'Tres caballos'] },
      { q: '¿De qué año era el cuadro?', options: ['1887', '1878', '1897', '1788'] },
      { q: '¿De qué color era el abrigo de la grabación?', options: ['Amarillo', 'Rojo', 'Gris', 'Verde'] },
      { q: '¿Quién se había llevado el cuadro?', options: ['Un restaurador', 'El vigilante', 'La directora', 'Un visitante'] }
    ]
  },
  {
    id: 'st-carrera', d: 2, title: 'La carrera de montaña',
    text: 'Sofía se inscribió en una carrera de montaña de 21 kilómetros con el dorsal 356. Salió a las ocho y media con una mochila azul y dos barritas de dátiles. En el kilómetro 12 ayudó a un corredor que se había torcido el tobillo y lo acompañó hasta el puesto de la Cruz Roja. Aun así, terminó en 2 horas y 47 minutos, puesto 58 de 240 participantes.',
    questions: [
      { q: '¿Cuántos kilómetros tenía la carrera?', options: ['21', '12', '42', '24'] },
      { q: '¿Qué dorsal llevaba Sofía?', options: ['356', '365', '58', '240'] },
      { q: '¿En qué kilómetro ayudó al corredor?', options: ['12', '21', '10', '15'] },
      { q: '¿Qué llevaba para comer?', options: ['Barritas de dátiles', 'Plátanos', 'Frutos secos', 'Geles energéticos'] },
      { q: '¿En qué puesto terminó?', options: ['58', '85', '56', '240'] },
      { q: '¿Cuánto tardó?', options: ['2 h 47 min', '2 h 37 min', '3 h 07 min', '2 h 57 min'] }
    ]
  },
  {
    id: 'st-libreria', d: 1, title: 'La librería',
    text: 'La librería «El Búho» abrió en 1962 en la calle Olmo, número 9. Hoy la lleva Pablo, nieto del fundador. Tiene un gato negro llamado Kafka que duerme sobre la sección de poesía. Los miércoles organizan un club de lectura de quince personas. Este mes leen una novela sobre una expedición al Polo Sur.',
    questions: [
      { q: '¿Cómo se llama la librería?', options: ['El Búho', 'El Olmo', 'Kafka', 'La Lechuza'] },
      { q: '¿En qué año abrió?', options: ['1962', '1926', '1972', '1952'] },
      { q: '¿Dónde duerme el gato?', options: ['Sobre la sección de poesía', 'En el escaparate', 'Junto a la caja', 'En la sección de novela'] },
      { q: '¿Qué día es el club de lectura?', options: ['Los miércoles', 'Los jueves', 'Los martes', 'Los viernes'] },
      { q: '¿Sobre qué trata la novela de este mes?', options: ['Una expedición al Polo Sur', 'Un viaje en tren', 'Una librería antigua', 'Una isla desierta'] }
    ]
  },
  {
    id: 'st-concierto', d: 3, title: 'El concierto',
    text: 'La orquesta juvenil de Valdemar ofreció su concierto de primavera el 14 de abril en el auditorio Miramar. Interpretaron tres obras; la segunda, una suite para cuerda, la dirigió por primera vez una violinista de 19 años, Clara Ibáñez, porque el director titular tenía fiebre. Asistieron 640 personas y la recaudación, 3.200 euros, se destinó a reparar el tejado de la escuela de música.',
    questions: [
      { q: '¿En qué fecha fue el concierto?', options: ['14 de abril', '4 de abril', '14 de mayo', '24 de abril'] },
      { q: '¿Cómo se llamaba el auditorio?', options: ['Miramar', 'Valdemar', 'Ibáñez', 'Primavera'] },
      { q: '¿Qué obra dirigió Clara?', options: ['La segunda, una suite para cuerda', 'La primera, una sinfonía', 'La tercera, un concierto', 'La segunda, una obertura'] },
      { q: '¿Qué edad tenía Clara?', options: ['19 años', '17 años', '21 años', '16 años'] },
      { q: '¿Cuántas personas asistieron?', options: ['640', '460', '600', '3.200'] },
      { q: '¿A qué se destinó la recaudación?', options: ['Reparar el tejado de la escuela de música', 'Comprar instrumentos', 'Un viaje de la orquesta', 'Becas para estudiantes'] }
    ]
  },
  {
    id: 'st-mudanza', d: 3, title: 'La mudanza',
    text: 'Héctor y Nuria se mudaron el 3 de marzo a un quinto piso sin ascensor en la calle Laurel. Contrataron a dos operarios, pero el camión llegó con dos horas de retraso por una manifestación. Subieron 38 cajas; la número 17, con la vajilla de la abuela de Nuria, llegó con un solo plato roto. Esa noche cenaron pizza sentados en el suelo porque el sofá no cabía por la puerta.',
    questions: [
      { q: '¿Qué día se mudaron?', options: ['El 3 de marzo', 'El 13 de marzo', 'El 3 de mayo', 'El 30 de marzo'] },
      { q: '¿En qué piso viven?', options: ['Quinto', 'Cuarto', 'Tercero', 'Sexto'] },
      { q: '¿Por qué se retrasó el camión?', options: ['Por una manifestación', 'Por una avería', 'Por un atasco en la autopista', 'Por la lluvia'] },
      { q: '¿Cuántas cajas subieron?', options: ['38', '83', '17', '28'] },
      { q: '¿Qué había en la caja 17?', options: ['La vajilla de la abuela de Nuria', 'Libros de Héctor', 'Ropa de invierno', 'Herramientas'] },
      { q: '¿Por qué cenaron en el suelo?', options: ['El sofá no cabía por la puerta', 'No tenían mesa', 'Se rompió una silla', 'Estaban demasiado cansados'] }
    ]
  },
  {
    id: 'st-observatorio', d: 3, title: 'El observatorio',
    text: 'A 2.400 metros de altitud, el observatorio de Peña Alta recibe cada viernes a un grupo de 25 visitantes. La astrónoma Laia Soler explica primero las fases de la Luna y después enseña Saturno con un telescopio de 60 centímetros. En la última visita, una niña de nueve años detectó un satélite artificial que cruzaba el campo de visión. La visita cuesta 18 euros y termina con chocolate caliente.',
    questions: [
      { q: '¿A qué altitud está el observatorio?', options: ['2.400 metros', '4.200 metros', '2.000 metros', '1.400 metros'] },
      { q: '¿Cuántos visitantes recibe cada vez?', options: ['25', '20', '52', '18'] },
      { q: '¿Qué planeta enseña la astrónoma?', options: ['Saturno', 'Júpiter', 'Marte', 'Venus'] },
      { q: '¿Qué detectó la niña?', options: ['Un satélite artificial', 'Una estrella fugaz', 'Un cometa', 'Una luna de Saturno'] },
      { q: '¿Cuánto cuesta la visita?', options: ['18 euros', '25 euros', '15 euros', '9 euros'] },
      { q: '¿Qué explica primero Laia?', options: ['Las fases de la Luna', 'Los anillos de Saturno', 'Cómo funciona el telescopio', 'Las constelaciones'] }
    ]
  }
];

export const READINGS = [
  {
    id: 'rd-sueno', d: 1, title: 'El descanso',
    text: 'Durante el sueño, el cerebro no se apaga: reorganiza lo aprendido durante el día. Diversos estudios han observado que las personas que duermen después de estudiar recuerdan mejor la información que quienes permanecen despiertos el mismo tiempo. Por eso, trasnochar antes de un examen puede resultar contraproducente: se gana tiempo de estudio, pero se pierde parte de la consolidación.',
    questions: [
      { q: '¿Cuál es la idea principal del texto?', options: ['Dormir ayuda a consolidar lo aprendido', 'El cerebro se apaga durante el sueño', 'Estudiar de noche es lo más eficaz', 'Los exámenes producen insomnio'], exp: 'El texto explica que el sueño reorganiza lo aprendido.' },
      { q: '¿Qué significa «contraproducente» en el texto?', options: ['Que produce el efecto contrario al buscado', 'Que es muy productivo', 'Que es obligatorio', 'Que no tiene efecto'], exp: 'Trasnochar busca mejorar el resultado pero puede empeorarlo.' },
      { q: '¿Qué se puede deducir?', options: ['Repartir el estudio y dormir bien es preferible a estudiar toda la noche', 'Dormir sustituye al estudio', 'Quien duerme poco recuerda más', 'Solo se aprende de noche'], exp: 'Se pierde consolidación si se sacrifica el sueño.' }
    ]
  },
  {
    id: 'rd-abejas', d: 1, title: 'Las abejas',
    text: 'Una abeja obrera vive unas seis semanas en verano. Durante ese tiempo cambia de tarea según su edad: primero limpia celdas, después alimenta larvas, más tarde construye panales y, al final de su vida, sale a recolectar néctar. Así, las tareas más peligrosas, las que se realizan fuera de la colmena, recaen en las abejas de mayor edad.',
    questions: [
      { q: '¿Qué tarea realiza una abeja recién nacida?', options: ['Limpiar celdas', 'Recolectar néctar', 'Construir panales', 'Defender la colmena'], exp: 'Es la primera tarea mencionada.' },
      { q: '¿Por qué las abejas mayores salen de la colmena?', options: ['Porque las tareas exteriores son las más peligrosas y les corresponden al final de su vida', 'Porque son más rápidas', 'Porque no saben construir', 'Porque la reina se lo ordena'], exp: 'El texto relaciona peligro exterior con mayor edad.' },
      { q: '¿Cuál de estas afirmaciones es correcta según el texto?', options: ['La tarea de una obrera depende de su edad', 'Todas las abejas hacen lo mismo', 'Las obreras viven seis meses en verano', 'Las larvas recolectan néctar'], exp: 'Cambia de tarea según su edad.' }
    ]
  },
  {
    id: 'rd-ciudad', d: 2, title: 'Árboles en la ciudad',
    text: 'Las calles con árboles pueden estar varios grados más frescas en verano que las calles sin vegetación. Las copas dan sombra y, además, las hojas liberan vapor de agua que enfría el aire. Sin embargo, no cualquier árbol sirve: algunas especies necesitan mucha agua, otras levantan el pavimento con sus raíces y otras provocan alergias. Elegir bien la especie es tan importante como plantar.',
    questions: [
      { q: '¿Cuál es la tesis del autor?', options: ['Los árboles refrescan la ciudad, pero hay que elegir bien las especies', 'Hay que plantar cualquier árbol', 'Los árboles provocan más problemas que beneficios', 'Las ciudades no necesitan vegetación'], exp: 'Combina beneficio y advertencia final.' },
      { q: '¿Qué dos mecanismos enfrían el aire?', options: ['La sombra y la evaporación de agua de las hojas', 'El viento y la lluvia', 'Las raíces y el pavimento', 'El color de las hojas y la altura'], exp: 'Sombra de las copas y vapor de agua.' },
      { q: '¿Qué inconveniente NO se menciona?', options: ['Que ensucien los coches', 'Que necesiten mucha agua', 'Que levanten el pavimento', 'Que provoquen alergias'], exp: 'Los otros tres sí aparecen.' }
    ]
  },
  {
    id: 'rd-decisiones', d: 2, title: 'Demasiadas opciones',
    text: 'En un experimento, un supermercado ofreció en un día 24 variedades de mermelada y en otro solo 6. El puesto con más variedades atrajo a más curiosos, pero el de menos variedades vendió bastante más. Los investigadores sugirieron que un exceso de alternativas puede paralizar la decisión: comparar tantas opciones resulta agotador y aumenta el miedo a equivocarse.',
    questions: [
      { q: '¿Qué puesto vendió más?', options: ['El de 6 variedades', 'El de 24 variedades', 'Vendieron lo mismo', 'El texto no lo dice'], exp: 'El de menos variedades vendió bastante más.' },
      { q: '¿Qué explicación proponen los investigadores?', options: ['Muchas opciones dificultan decidir', 'La mermelada de 24 sabores era más cara', 'La gente prefiere probar sin comprar', 'Las variedades eran peores'], exp: 'El exceso de alternativas puede paralizar la decisión.' },
      { q: '¿Qué conclusión sería razonable para una tienda?', options: ['Una selección cuidada puede facilitar la compra', 'Conviene ofrecer siempre el máximo de productos', 'Hay que eliminar los productos baratos', 'La variedad no influye en nada'], exp: 'Se deduce del resultado del experimento.' }
    ]
  },
  {
    id: 'rd-papel', d: 3, title: 'Leer en papel o en pantalla',
    text: 'Algunas investigaciones han encontrado que, en textos largos y complejos, la comprensión tiende a ser algo mejor cuando se lee en papel. Una posible explicación es que en pantalla solemos leer de forma más rápida y saltando fragmentos, un hábito adquirido al navegar por internet. No obstante, la diferencia se reduce cuando los lectores se proponen leer con calma, lo que sugiere que el soporte importa menos que la actitud.',
    questions: [
      { q: '¿Qué sugiere la última frase?', options: ['La forma de leer influye más que el soporte', 'El papel siempre es mejor', 'Las pantallas impiden comprender', 'Leer rápido mejora la comprensión'], exp: 'El soporte importa menos que la actitud.' },
      { q: '¿En qué tipo de textos se observa la diferencia?', options: ['Textos largos y complejos', 'Textos breves', 'Poemas', 'Mensajes instantáneos'], exp: 'Se especifica al inicio.' },
      { q: '¿Qué tono emplea el autor?', options: ['Prudente: habla de tendencias y posibles explicaciones', 'Categórico: afirma verdades absolutas', 'Humorístico', 'Indignado'], exp: 'Usa expresiones como «algunas investigaciones», «tiende» o «posible».' }
    ]
  },
  {
    id: 'rd-volcan', d: 3, title: 'Suelos volcánicos',
    text: 'Paradójicamente, muchas de las tierras más fértiles del planeta se encuentran a los pies de volcanes activos. Las cenizas, con el tiempo, se descomponen y aportan minerales como el potasio y el fósforo. Por eso, a pesar del riesgo, numerosas comunidades han cultivado durante siglos las laderas volcánicas, aceptando la amenaza de una erupción a cambio de cosechas abundantes.',
    questions: [
      { q: '¿Por qué el autor usa «paradójicamente»?', options: ['Porque un lugar peligroso resulta ser muy fértil', 'Porque los volcanes están inactivos', 'Porque las cenizas son tóxicas', 'Porque nadie cultiva cerca de volcanes'], exp: 'Contraste entre peligro y fertilidad.' },
      { q: '¿Qué aportan las cenizas al suelo?', options: ['Minerales como potasio y fósforo', 'Agua', 'Calor permanente', 'Nitrógeno del aire'], exp: 'Se mencionan potasio y fósforo.' },
      { q: '¿Qué decisión toman esas comunidades?', options: ['Asumen un riesgo a cambio de buenas cosechas', 'Abandonan las laderas', 'Construyen muros contra la lava', 'Cultivan solo en invierno'], exp: 'Aceptan la amenaza a cambio de cosechas.' }
    ]
  },
  {
    id: 'rd-habitos', d: 2, title: 'Formar hábitos',
    text: 'Contra la creencia popular de que un hábito se forma en 21 días, un estudio con voluntarios encontró que el tiempo medio fue de unos dos meses, con enormes diferencias entre personas: desde unas semanas hasta casi un año. Además, saltarse un día de forma aislada no arruinaba el proceso. Lo decisivo era la repetición sostenida en un contexto estable.',
    questions: [
      { q: '¿Qué creencia popular cuestiona el texto?', options: ['Que un hábito se forma en 21 días', 'Que los hábitos no existen', 'Que hay que repetir un año', 'Que saltarse un día es irrelevante'], exp: 'Se menciona al inicio.' },
      { q: '¿Qué ocurría si se saltaba un día aislado?', options: ['No arruinaba el proceso', 'Había que empezar de cero', 'Se duplicaba el tiempo', 'El texto no lo dice'], exp: 'Saltarse un día aislado no lo arruinaba.' },
      { q: '¿Qué consejo se desprende del texto?', options: ['Ser constante en un contexto estable, sin obsesionarse por un fallo puntual', 'Abandonar si no se consigue en tres semanas', 'Cambiar de contexto a menudo', 'Practicar solo los fines de semana'], exp: 'Lo decisivo era la repetición sostenida.' }
    ]
  },
  {
    id: 'rd-mapas', d: 1, title: 'Mapas antiguos',
    text: 'Los primeros mapas no pretendían ser exactos. Muchos mapas medievales situaban Jerusalén en el centro y dibujaban monstruos en los océanos desconocidos. Más que orientar al viajero, expresaban cómo una sociedad entendía el mundo: qué consideraba importante, qué temía y qué ignoraba.',
    questions: [
      { q: '¿Qué función principal tenían, según el texto, muchos mapas medievales?', options: ['Expresar la visión del mundo de una sociedad', 'Orientar con precisión al viajero', 'Delimitar fronteras', 'Calcular distancias'], exp: 'Más que orientar, expresaban cómo entendían el mundo.' },
      { q: '¿Qué representaban los monstruos en los océanos?', options: ['Lo desconocido y temido', 'Animales reales', 'Rutas comerciales', 'Islas habitadas'], exp: 'Se dibujaban en océanos desconocidos.' }
    ]
  }
];
