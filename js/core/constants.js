// Catálogos centrales: capacidades, categorías, niveles y tiempos.

export const CAPACITIES = [
  { id: 'memoria_corto', name: 'Memoria a corto plazo', short: 'Memoria corto plazo', cat: 'memoria', desc: 'Retener información durante segundos o pocos minutos.' },
  { id: 'memoria_largo', name: 'Memoria a largo plazo', short: 'Memoria largo plazo', cat: 'memoria', desc: 'Recuperar información aprendida tras minutos o días.' },
  { id: 'memoria_trabajo', name: 'Memoria de trabajo', short: 'Memoria de trabajo', cat: 'memoria', desc: 'Mantener y manipular información mientras se usa.' },
  { id: 'velocidad', name: 'Velocidad de procesamiento', short: 'Velocidad', cat: 'velocidad', desc: 'Rapidez para percibir, comparar y responder.' },
  { id: 'logica', name: 'Razonamiento lógico', short: 'Razonamiento', cat: 'logica', desc: 'Deducir, detectar reglas y patrones.' },
  { id: 'problemas', name: 'Resolución de problemas', short: 'Resolución de problemas', cat: 'logica', desc: 'Plantear y resolver situaciones con varios pasos.' },
  { id: 'atencion', name: 'Atención y concentración', short: 'Atención', cat: 'atencion', desc: 'Seleccionar lo relevante e ignorar distracciones.' },
  { id: 'calculo', name: 'Cálculo mental', short: 'Cálculo', cat: 'calculo', desc: 'Operar con números sin apoyo externo.' },
  { id: 'creatividad', name: 'Creatividad y pensamiento lateral', short: 'Creatividad', cat: 'creatividad', desc: 'Generar ideas variadas y originales.' },
  { id: 'flexibilidad', name: 'Flexibilidad cognitiva', short: 'Flexibilidad', cat: 'flexibilidad', desc: 'Cambiar de regla o de perspectiva con agilidad.' },
  { id: 'lenguaje', name: 'Lenguaje y vocabulario', short: 'Lenguaje', cat: 'lenguaje', desc: 'Comprender y manejar palabras con precisión.' }
];
export const CAP = Object.fromEntries(CAPACITIES.map(c => [c.id, c]));

export const CATEGORIES = [
  { id: 'memoria', name: 'Memoria', icon: 'layers', color: 'var(--c-memoria)', hex: '#7C5CFF' },
  { id: 'logica', name: 'Lógica y razonamiento', icon: 'puzzle', color: 'var(--c-logica)', hex: '#2F80ED' },
  { id: 'velocidad', name: 'Velocidad mental', icon: 'zap', color: 'var(--c-velocidad)', hex: '#F2994A' },
  { id: 'atencion', name: 'Atención y concentración', icon: 'eye', color: 'var(--c-atencion)', hex: '#E5534B' },
  { id: 'calculo', name: 'Cálculo mental', icon: 'calc', color: 'var(--c-calculo)', hex: '#23A55A' },
  { id: 'creatividad', name: 'Creatividad', icon: 'bulb', color: 'var(--c-creatividad)', hex: '#D9539B' },
  { id: 'flexibilidad', name: 'Flexibilidad cognitiva', icon: 'shuffle', color: 'var(--c-flexibilidad)', hex: '#0EA5A4' },
  { id: 'lenguaje', name: 'Lenguaje', icon: 'book', color: 'var(--c-lenguaje)', hex: '#C9971C' }
];
export const CATEGORY = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

// Colores para gráficos por capacidad (distinguibles en claro y oscuro)
export const CAP_COLORS = {
  memoria_corto: '#7C5CFF', memoria_largo: '#A78BFA', memoria_trabajo: '#5B3FD9',
  velocidad: '#F2994A', logica: '#2F80ED', problemas: '#56A8F5', atencion: '#E5534B',
  calculo: '#23A55A', creatividad: '#D9539B', flexibilidad: '#0EA5A4', lenguaje: '#C9971C'
};

export const DIFFICULTIES = [
  { id: 'principiante', name: 'Principiante', level: 1.5, desc: 'Para empezar con calma.' },
  { id: 'facil', name: 'Fácil', level: 3, desc: 'Ritmo cómodo.' },
  { id: 'intermedio', name: 'Intermedio', level: 4.5, desc: 'Un reto moderado.' },
  { id: 'avanzado', name: 'Avanzado', level: 6.5, desc: 'Exigente.' },
  { id: 'experto', name: 'Experto', level: 8, desc: 'Al límite.' }
];
export const DIFF = Object.fromEntries(DIFFICULTIES.map(d => [d.id, d]));

export const DAILY_TIMES = [5, 10, 15, 20, 30, 45, 60];

export const PRIORITIES = [
  { id: 3, name: 'Alta' },
  { id: 2, name: 'Media' },
  { id: 1, name: 'Baja' }
];

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 10;

export function levelName(l) {
  if (l < 2.5) return 'Principiante';
  if (l < 4) return 'Fácil';
  if (l < 5.75) return 'Intermedio';
  if (l < 7.5) return 'Avanzado';
  return 'Experto';
}

export const DISCLAIMER = 'Los indicadores de NEUROFIT reflejan tu rendimiento en los ejercicios de la aplicación. No son mediciones clínicas, ni de inteligencia, ni de «edad cerebral», y mejorar en ellos no implica necesariamente una mejora cognitiva general.';
