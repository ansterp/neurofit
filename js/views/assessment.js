// Evaluación: presentación, inicio y informe de resultados (con comparación).
import * as repo from '../data/repo.js';
import { ASSESSMENT_TESTS, assessmentItems, assessmentLevel, nextAssessmentDue, assessmentReach } from '../engine/assessment.js';
import { activeSession, createSession } from '../engine/session.js';
import { CAP, CAP_COLORS, DISCLAIMER, levelName } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc, fmtNum, fmtPct, fmtDateFull, fmtDuration, round } from '../core/utils.js';
import { barChart } from '../ui/charts.js';
import { emptyState, scoreColor, confirmDialog } from '../ui/ui.js';

export function render(root, [id], { navigate }) {
  const done = repo.assessments().filter(a => a.status === 'completed');
  if (id) return report(root, done.find(a => a.id === id), done);

  const due = nextAssessmentDue(); const act = activeSession(); const lv = assessmentLevel();
  root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Evaluación</div><h1>${done.length ? 'Evaluación periódica' : 'Evaluación inicial'}</h1>
    <div class="sub">${ASSESSMENT_TESTS.length} pruebas · unos 20 minutos · dificultad creciente</div></div></div>
    <div class="grid g-2">
      <div class="card"><div class="card-head"><h3>Qué se mide</h3></div>
        <div class="col">${ASSESSMENT_TESTS.map((t, i) => `<div class="row"><span class="plan-num">${i + 1}</span><span class="grow">${esc(t.label)}</span><span class="xs faint">${esc(CAP[t.cap].short)}</span></div>`).join('')}</div></div>
      <div class="card"><div class="card-head"><h3>Cómo funciona</h3></div>
        <p class="small muted" style="margin-top:0">Cada prueba <b>empieza fácil y se va complicando</b> (del nivel 2 al 10). Llega hasta donde puedas: si una pregunta te resulta muy difícil, no pasa nada. Al principio memorizarás una lista de palabras que se te pedirá de nuevo al final.</p>
        <p class="small muted">Al terminar verás el <b>nivel que has alcanzado en cada capacidad</b>, en la misma escala 1–10 que los ejercicios, y tu entrenamiento empezará a partir de ahí. Las evaluaciones siguientes usan la misma escalera con contenido distinto, para que puedas comparar.</p>
        <div class="notice">${icon('info')}<div>El nivel indica hasta dónde llegas en estos ejercicios. No es una edad mental ni cerebral, ni un cociente intelectual, ni una medida clínica: no hay datos fiables para traducirlo a eso.</div></div>
        ${done.length ? `<p class="small mt">${due.due ? `Han pasado ${due.days} días desde la última: es buen momento para repetirla.` : `Última evaluación hace ${due.days} días. Se recomienda repetirla cada 4 semanas aproximadamente.`}</p>` : ''}
        <button class="btn primary lg block mt" data-act="start">${icon('play')} ${act?.type === 'assessment' ? 'Continuar evaluación' : 'Empezar evaluación'}</button>
      </div>
    </div>
    ${done.length ? `<div class="card mt"><div class="card-head"><h3>Evaluaciones anteriores</h3></div><div class="list">${done.slice().reverse().map(a => `<a class="list-item" href="#/evaluacion/${a.id}" style="color:inherit">${icon('report')}<div class="grow"><div style="font-weight:600">Evaluación ${a.number} · ${fmtDateFull(a.date)}</div><div class="xs muted">Precisión media ${fmtPct(a.totals.accuracy)} · ${fmtDuration(a.totals.ms)}</div></div>${icon('chevronR')}</a>`).join('')}</div></div>` : ''}`;
  root.onclick = async e => {
    if (e.target.closest('[data-act="start"]')) {
      if (act?.type === 'assessment') return navigate('sesion');
      if (act) {
        if (!await confirmDialog({ title: 'Sesión en curso', text: 'Tienes una sesión de entrenamiento sin terminar. Si empiezas la evaluación, esa sesión se cerrará con lo ya completado.', ok: 'Empezar evaluación' })) return;
        const { finishSession } = await import('../engine/session.js'); await finishSession(act, 'completed');
      }
      await createSession({ type: 'assessment', items: assessmentItems(), meta: { level: lv } });
      navigate('sesion');
    }
  };
}

function report(root, a, done) {
  if (!a) { root.innerHTML = emptyState('alert', 'Evaluación no encontrada', '', '<a class="btn" href="#/evaluacion">Volver</a>'); return; }
  const prev = done.filter(x => x.date < a.date).pop() || null;
  const first = done[0] !== a ? done[0] : null;
  const entries = ASSESSMENT_TESTS.map(t => ({ t, r: a.tests[t.key], p: prev?.tests[t.key], f: first?.tests[t.key] })).filter(x => x.r);
  const R = assessmentReach(a), P = prev ? assessmentReach(prev) : null;
  const capRows = Object.entries(R.byCap).sort((x, y) => y[1] - x[1]);
  const best = capRows.slice(0, 2), worst = capRows.length > 2 ? capRows.slice(-2).reverse() : [];
  const d = (x, y) => { if (x == null || y == null) return '—'; const v = x - y; return `<span class="delta ${v > 2 ? 'up' : v < -2 ? 'down' : 'flat'}">${v > 0 ? '+' : ''}${fmtNum(v, 1)}</span>`; };
  // Diferencia de nivel: menos de medio nivel se considera variación normal.
  const dl = (x, y) => { if (x == null || y == null) return ''; const v = round(x - y, 1); return `<span class="delta ${v >= 0.5 ? 'up' : v <= -0.5 ? 'down' : 'flat'}">${v > 0 ? '+' : ''}${fmtNum(v, 1)}</span>`; };
  const col = cap => CAP_COLORS[cap] || 'var(--accent)';
  const lvBar = ([cap, v]) => `<div class="reach-row"><div class="name"><i class="dot" style="background:${col(cap)}"></i><span>${esc(CAP[cap].name)}</span></div>
      <div class="cap-bar" title="Nivel ${fmtNum(v, 1)} de 10"><i style="width:${v * 10}%;background:${col(cap)}"></i>${P?.byCap[cap] != null ? `<b style="left:${P.byCap[cap] * 10}%" title="Evaluación anterior: ${fmtNum(P.byCap[cap], 1)}"></b>` : ''}</div>
      <div class="val"><b>${fmtNum(v, 1)}</b><span class="xs muted"> ${levelName(v)}</span>${P ? ` ${dl(v, P.byCap[cap])}` : ''}</div></div>`;
  root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Informe de evaluación ${a.number}</div><h1>${a.number === 1 ? 'Tu punto de partida' : 'Resultados de la evaluación'}</h1>
    <div class="sub">${fmtDateFull(a.date)} · ${fmtDuration(a.totals.ms)} en pruebas</div></div>
    <div class="row"><a class="btn" href="#/evaluacion">${icon('back')} Evaluaciones</a><a class="btn primary" href="#/entrenar">${icon('play')} Entrenar</a></div></div>
    <div class="grid g-2">
      <div class="card reach-hero"><span class="label">Nivel global alcanzado</span>
        <div class="reach-big"><span class="value">${fmtNum(R.total, 1)}</span><span class="of">/ 10</span></div>
        <div class="reach-name">${levelName(R.total ?? 1)}</div>
        ${P?.total != null ? `<div class="small">${dl(R.total, P.total)} niveles respecto a la evaluación anterior (${fmtNum(P.total, 1)})</div>` : '<div class="small muted">Es tu primera evaluación: la usaremos como punto de partida.</div>'}
        <div class="lv-scale">${[['1–2', 'Principiante'], ['2,5–4', 'Fácil'], ['4–5,7', 'Intermedio'], ['5,8–7,5', 'Avanzado'], ['7,5–10', 'Experto']].map(([r, n]) => `<span class="${levelName(R.total ?? 1) === n ? 'on' : ''}"><b>${n}</b>${r}</span>`).join('')}</div>
      </div>
      <div class="card"><div class="card-head"><h3>Qué significa</h3></div>
        <p class="small muted" style="margin-top:0">Cada prueba empezó en el nivel 2 y fue subiendo hasta el 10. Tu nivel es <b>hasta dónde llegaste respondiendo bien</b>, en la misma escala que usan los ejercicios.</p>
        <p class="small muted">${a.number === 1 ? 'Tus ejercicios empezarán un poco por debajo de estos niveles, para que el comienzo sea cómodo, y se ajustarán solos según practiques.' : 'Una diferencia de menos de medio nivel entre evaluaciones suele ser variación normal (sueño, cansancio, concentración del día).'}</p>
        <div class="notice">${icon('info')}<div>No es una edad mental, ni un cociente intelectual, ni una comparación con otras personas: indica tu rendimiento en estas pruebas.</div></div>
      </div>
    </div>
    <div class="card mt"><div class="card-head"><h3>Nivel por capacidad</h3><span class="hint">De 1 a 10${P ? ' · la marca indica la evaluación anterior' : ''}</span></div>
      ${capRows.map(lvBar).join('')}
    </div>
    <div class="grid g-2 mt">
      <div class="card"><div class="card-head"><h3>Tus puntos fuertes</h3></div>${best.map(([c, v]) => `<div class="row mb"><span class="chip ok">${fmtNum(v, 1)}</span>${esc(CAP[c].name)}</div>`).join('')}</div>
      <div class="card"><div class="card-head"><h3>Dónde más puedes crecer</h3></div>${worst.length ? worst.map(([c, v]) => `<div class="row mb"><span class="chip warn">${fmtNum(v, 1)}</span>${esc(CAP[c].name)}</div>`).join('') : '<p class="small muted">—</p>'}
        <p class="xs faint">El plan diario dará algo más de práctica a estas capacidades.</p></div>
    </div>
    <details class="card mt"><summary><b>Detalle de cada prueba</b> <span class="xs muted">(aciertos, tiempo y puntuación)</span></summary>
      <div class="table-wrap mt"><table class="table"><thead><tr><th>Prueba</th><th class="num">Nivel alcanzado</th><th class="num">Puntuación</th><th class="num">Aciertos</th><th class="num">Tiempo</th>${prev ? '<th class="num">Nivel vs. anterior</th>' : ''}</tr></thead><tbody>
      ${entries.map(x => `<tr><td>${esc(x.t.label)}</td><td class="num"><b>${x.r.reached != null ? fmtNum(x.r.reached, 1) : '—'}</b></td><td class="num" style="color:${scoreColor(x.r.score)}">${fmtNum(x.r.score)}</td><td class="num">${x.r.correct ?? '—'}/${x.r.total ?? '—'}</td><td class="num">${fmtDuration(x.r.ms)}</td>${prev ? `<td class="num">${dl(x.r.reached, x.p?.reached) || '—'}</td>` : ''}</tr>`).join('')}
      </tbody></table></div></details>
    <p class="xs faint mt">${DISCLAIMER}</p>`;
}
