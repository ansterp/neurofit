// Consejos para cuidarse y para qué sirve cada tipo de ejercicio.
// Redacción prudente: hábitos generales de salud ampliamente recomendados, sin
// cifras ni promesas. Practicar un ejercicio mejora sobre todo en ese
// ejercicio; el paso a la vida diaria es menor y varía de una persona a otra.

export const TIPS = [
  { id: 'sueno', ico: 'moon', title: 'Duerme bien', text: 'Intenta acostarte y levantarte a horas parecidas. Dormir bien ayuda a fijar lo que aprendes durante el día.' },
  { id: 'mover', ico: 'activity', title: 'Muévete cada día', text: 'Caminar a buen paso, bailar, nadar o subir escaleras: la actividad física es buena para el cuerpo y también para la mente.' },
  { id: 'gente', ico: 'users', title: 'Habla con gente', text: 'Llama a alguien, queda para un café o únete a un grupo. Conversar es uno de los ejercicios mentales más completos.' },
  { id: 'aprender', ico: 'book', title: 'Aprende algo nuevo', text: 'Un idioma, un instrumento, una receta, una ruta nueva al caminar… Lo nuevo obliga al cerebro a trabajar de verdad.' },
  { id: 'pausas', ico: 'clock', title: 'Haz pausas', text: 'Si llevas mucho rato concentrado, levántate unos minutos, estírate y mira a lo lejos. Vuelves con la mente más despejada.' },
  { id: 'respirar', ico: 'wind', title: 'Respira despacio', text: 'Si notas tensión, prueba a tomar aire por la nariz contando hasta 4 y soltarlo contando hasta 6, varias veces seguidas.' },
  { id: 'agua', ico: 'droplet', title: 'Bebe agua y come variado', text: 'Una alimentación variada, con fruta, verdura y legumbres, y beber agua a lo largo del día ayudan a sentirse con energía.' },
  { id: 'pantallas', ico: 'smartphone', title: 'Descansa de las pantallas', text: 'Deja el móvil un rato antes de dormir y evita mirarlo cada pocos minutos: la atención también se cansa.' },
  { id: 'revisiones', ico: 'eye', title: 'Revisa vista y oído', text: 'Ver y oír bien facilita concentrarse, conversar y recordar. Si notas cambios, consulta a tu médico.' },
  { id: 'animo', ico: 'heart', title: 'Cuida tu ánimo', text: 'Haz cada día algo que te guste. Si te sientes triste o preocupado mucho tiempo, habla con alguien de confianza o con un profesional.' },
  { id: 'listas', ico: 'list', title: 'Ayúdate con listas', text: 'Apuntar recados, citas y medicinas no es hacer trampa: libera la mente para lo importante.' },
  { id: 'constancia', ico: 'calendar', title: 'Poco y a menudo', text: 'Mejor 10 minutos casi cada día que una hora de golpe una vez a la semana. Lo importante es la costumbre.' },
  { id: 'errores', ico: 'smile', title: 'Fallar es parte del juego', text: 'Si un ejercicio sale mal, no pasa nada: la dificultad se ajusta sola. Los fallos indican que estás en el punto justo de esfuerzo.' },
  { id: 'naturaleza', ico: 'sun', title: 'Sal al aire libre', text: 'Pasear por un parque o tomar un poco de sol por la mañana ayuda a despejarse y a dormir mejor por la noche.' },
  { id: 'tabaco', ico: 'shield', title: 'Cuida el corazón', text: 'Lo que es bueno para el corazón (no fumar, moderar el alcohol, controlar la tensión) también lo es para el cerebro.' },
  { id: 'medico', ico: 'info', title: 'Si algo te preocupa, consulta', text: 'Estos ejercicios no sirven para diagnosticar nada. Si notas olvidos que te preocupan o que van a más, coméntalo con tu médico.' }
];

/** Consejo del día: cambia cada día y es el mismo durante todo el día. */
export function tipOfDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  return TIPS[((day % TIPS.length) + TIPS.length) % TIPS.length];
}

/** Un consejo distinto al del día (para el final de una sesión). */
export function tipAfterSession(seed = Date.now()) {
  const today = tipOfDay();
  const pool = TIPS.filter(t => t.id !== today.id);
  return pool[Math.abs(Math.floor(seed / 1000)) % pool.length];
}

/** Para qué sirve cada tipo de ejercicio, en lenguaje cotidiano. */
export const BENEFITS = {
  memoria: { short: 'Recordar listas, datos y dónde están las cosas.', daily: ['Acordarte de la lista de la compra o de los recados.', 'Retener un número o un código el tiempo justo para usarlo.', 'Recordar nombres y lo que te han contado.'] },
  logica: { short: 'Encontrar reglas y sacar conclusiones con calma.', daily: ['Resolver problemas paso a paso.', 'Pensar antes de responder y no caer en trampas.', 'Organizar información para tomar decisiones.'] },
  velocidad: { short: 'Responder con agilidad sin perder precisión.', daily: ['Reaccionar a tiempo en situaciones cotidianas.', 'Leer y comparar información con soltura.', 'Sentirte más ágil con números y palabras.'] },
  atencion: { short: 'Concentrarte y no dejarte llevar por distracciones.', daily: ['Seguir una conversación en un sitio con ruido.', 'Revisar un texto o una factura sin que se te escape nada.', 'Mantener la atención mientras lees o conduces.'] },
  calculo: { short: 'Hacer cuentas de cabeza con seguridad.', daily: ['Calcular el cambio, un descuento o una propina.', 'Saber «a ojo» si te llega el dinero.', 'Repartir gastos o cantidades en una receta.'] },
  creatividad: { short: 'Generar ideas y ver las cosas desde otro ángulo.', daily: ['Encontrar alternativas cuando algo no sale como esperabas.', 'Expresarte mejor al hablar y escribir.', 'Disfrutar imaginando y jugando con ideas.'] },
  flexibilidad: { short: 'Cambiar de tarea o de criterio sin liarte.', daily: ['Adaptarte cuando cambian los planes.', 'Pasar de una tarea a otra sin perder el hilo.', 'Ver un problema de más de una manera.'] },
  lenguaje: { short: 'Encontrar la palabra justa y entender lo que lees.', daily: ['Evitar el «lo tengo en la punta de la lengua».', 'Entender bien textos, cartas e instrucciones.', 'Escribir mensajes con buena ortografía.'] }
};

export const HONEST_NOTE = 'Practicar un ejercicio te hace mejorar sobre todo en ese ejercicio. Lo que más ayuda a la mente en el día a día es combinarlos con buen sueño, actividad física, relación con otras personas y aprender cosas nuevas.';
