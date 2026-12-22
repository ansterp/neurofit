# NEUROFIT — gimnasio cerebral

Aplicación web (PWA) de entrenamiento cognitivo diario. HTML, CSS y JavaScript sin dependencias ni compilación. Los datos se guardan en el propio dispositivo (IndexedDB) y se pueden exportar e importar desde **Configuración**.

## Probarla en tu PC

Abrir `index.html` con doble clic no funciona: el navegador bloquea los módulos JavaScript cargados desde `file://`. Hay que servir la carpeta con cualquier servidor estático, por ejemplo:

```powershell
# Con Python instalado
python -m http.server 8080
# o con Node.js
npx serve -l 8080
```

Después abre `http://localhost:8080`. Si añades `?dev` a la dirección (`http://localhost:8080/?dev`), no se registra el service worker, lo que viene bien mientras modificas el código.

## Instalarla como aplicación

- **Windows (Chrome o Edge):** abre la app y pulsa el icono «Instalar» de la barra de direcciones.
- **Android (Chrome):** la app tiene que estar publicada con **HTTPS**. Sirve cualquier alojamiento estático (GitHub Pages, Netlify, Cloudflare Pages…). Abre la dirección y elige «Añadir a pantalla de inicio» o «Instalar aplicación».

Una vez instalada funciona sin conexión. Si publicas una versión nueva, cambia `VERSION` en `sw.js` para que se actualice la caché.

## Ayuda para aprender y adaptación por edad

- **Así se juega**: cada ejercicio tiene una demostración animada (una mano juega un ejemplo real, despacio y con explicaciones) y unos pasos numerados en lenguaje sencillo, además de «para qué sirve».
- **Edad (opcional)**: se pregunta al empezar y se puede cambiar en Configuración. Con más edad hay más tiempo (de +15 % a los 50 hasta +70 % desde los 80), el nivel de partida es algo más suave y, desde los 60, se propone letra grande y la demostración se abre sola la primera vez. La dificultad adaptativa sigue ajustándose a los resultados de cada persona. La adaptación se puede desactivar.
- **Cuídate**: consejos sencillos (sueño, actividad física, relaciones, pausas…) y para qué sirve cada tipo de ejercicio en el día a día, sin cifras ni promesas.

## Evaluación progresiva

Siete de las nueve pruebas de la evaluación empiezan en el nivel 2 y suben por tramos hasta el 10 (2 → 4 → 6 → 8 → 10): dos preguntas por tramo, tableros de búsqueda cada vez más difíciles, o, en las de velocidad, un tramo más cada 5 respuestas. Las dos de memoria cuentan las palabras recordadas.

El resultado es el **nivel alcanzado** en cada capacidad y un nivel global, en la misma escala 1–10 que los ejercicios (Principiante, Fácil, Intermedio, Avanzado, Experto), y cuánto cambia respecto a la evaluación anterior. Lo que se acertaría al azar no cuenta. La escalera es siempre la misma, con contenido distinto, para poder comparar. Tras la primera evaluación, cada capacidad empieza a entrenarse medio nivel por debajo de lo alcanzado.

No se calcula «edad mental» ni cerebral: haría falta comparar con datos de muchas personas de cada edad, y la app no los tiene, así que esa cifra sería inventada.

## Corrección con IA (opcional, servicio externo de pago)

Por defecto las respuestas abiertas (creatividad, fluidez verbal) se evalúan **localmente**, sin conexión ni coste. Si quieres una corrección con IA:

1. Despliega `server/ai-proxy.example.js` (Node 18+) en tu propio servidor, con la clave en la variable de entorno `ANTHROPIC_API_KEY`. La clave **nunca** llega al navegador.
2. En **Configuración → Corrección con IA**, escribe la dirección de tu servidor (`https://…/evaluar`).

Si el servidor falla o no responde, la app vuelve automáticamente a la evaluación local y lo indica en el resultado.

## Pruebas automáticas

Con el servidor local en marcha, abre `http://localhost:8000/tests/` y pulsa «Ejecutar todo» (mantén la pestaña visible: los navegadores frenan los temporizadores de las pestañas ocultas).

- **Ejercicios:** un jugador automático completa los 61 ejercicios en los niveles 1, 5,5 y 10, respondiendo todo bien, todo mal y sin responder (agotando el tiempo). Comprueba que se pueden terminar, que la corrección es correcta, que las respuestas válidas están entre las opciones y que las puntuaciones son coherentes.
- **Lógica:** puntuación, corrección aproximada de texto, dificultad adaptativa, guardado y recarga desde IndexedDB, estadísticas comparadas con un cálculo manual, informes semanales, rachas, experiencia, objetivos, planificador y copias de seguridad.

Las pruebas usan una base de datos aparte («neurofit-test») y un reloj acelerado, así que no tocan tus datos.

## Estructura

```
index.html, manifest.webmanifest, sw.js, icons/
css/styles.css                 Sistema de diseño (tema claro y oscuro, responsive)
js/main.js                     Arranque, navegación y estructura
js/core/                       Utilidades, iconos, constantes (capacidades, categorías, niveles)
js/data/                       IndexedDB + repositorio con caché (preparado para sincronizar)
js/content/                    Banco de palabras, léxico, textos y acertijos
js/exercises/                  60 ejercicios por categoría + registro
js/engine/                     Motores: kernels de interacción, puntuación, dificultad adaptativa,
                               planificador, estadísticas, evaluación, informes, gamificación
js/ui/                         Componentes, gráficos SVG y reproductor de ejercicios
js/views/                      Pantallas
server/ai-proxy.example.js     Ejemplo de servidor propio para la IA (opcional)
```

Para añadir un ejercicio, defínelo en el archivo de su categoría dentro de `js/exercises/`, siguiendo la forma de los existentes (`id`, `cat`, `skills`, `build(level, rng, ctx)`). El registro, el planificador y la biblioteca lo incluyen automáticamente.

Los indicadores reflejan el rendimiento en los ejercicios de la app. No son mediciones clínicas ni de inteligencia.
