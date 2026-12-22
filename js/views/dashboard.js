// Inicio: saludo, objetivo diario, racha, evolución y «Mi cerebro».
import * as repo from '../data/repo.js';
import { capacitySummary, totals, dailySeries } from '../engine/stats.js';
import { goals, streaks, computeXP } from '../engine/gamification.js';
import { activeSession } from '../engine/session.js';
import { nextAssessmentDue } from '../engine/assessment.js';
import { getExercise } from '../exercises/registry.js';
import { CAP, CAP_COLORS, DISCLAIMER } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc, fmtDateLong, greeting, fmtDuration, fmtNum, round, mean } from '../core/utils.js';
import { ring, stat, scoreColor } from '../ui/ui.js';
import { lineChart } from '../ui/charts.js';
import { tipOfDay } from '../content/wellbeing.js';
import { tipCard } from './wellbeing.js';

export function render(root) {
  const prof = repo.profile();
  const g = goals(); const sk = streaks(); const tot = totals(); const xp = computeXP();
  const caps = capacitySummary();
  const selected = new Set(prof.capacities.map(c => c.id));
  const shown = caps.filter(c => selected.has(c.id) || c.n > 0);
  const withData = shown.filter(c => c.index != null);
  const improving = withData.filter(c => c.trend != null && c.trend >= 3).sort((a, b) => b.trend - a.trend);
  const weakest = withData.length >= 3 ? [...withData].sort((a, b) => a.index - b.index).slice(0, 2) : [];
  const last = [...repo.results()].reverse().find(r => r.score != null);
  const act = activeSession();
  const due = nextAssessmentDue();
  const days = dailySeries(30);
  const evo = days.map(d => d.avg);

  const hero = `<div class="hero">
    <svg class="hero-deco" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="2"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="2"/><circle cx="50" cy="50" r="14" fill="#fff"/></svg>
    <div class="eyebrow" style="color:rgba(255,255,255,.75)">${esc(fmtDateLong(new Date()))}</div>
    <h2 style="margin:6px 0 4px">${greeting()}${prof.name ? `, ${esc(prof.name)}` : ''}</h2>
    <p style="margin:0">${act ? 'Tienes una sesión a medias. Continúa donde lo dejaste.' : g.daily.met ? 'Objetivo de hoy cumplido. Puedes seguir practicando si te apetece.' : `Tu sesión de hoy: ${prof.dailyMinutes} minutos adaptados a tus prioridades.`}</p>
    <div class="row wrap mt">
      <a class="btn primary lg" href="#/${act ? 'sesion' : 'entrenar'}">${icon('play')} ${act ? 'Continuar sesión' : 'Comenzar entrenamiento'}</a>
      <a class="btn ghost" href="#/biblioteca">Elegir ejercicio</a>
    </div>
    <div class="hero-meta">
      <div><div class="k">Racha</div><div class="v">${sk.current} ${sk.current === 1 ? 'día' : 'días'}</div></div>
      <div><div class="k">Hoy</div><div class="v">${fmtNum(g.daily.doneMin)} / ${g.daily.targetMin} min</div></div>
      <div><div class="k">Semana</div><div class="v">${g.weekly.days} / ${g.weekly.targetDays} días</div></div>
      <div><div class="k">Nivel</div><div class="v">${xp.level}</div></div>
    </div></div>`;

  const assessNotice = due.never ? `<div class="notice info mt">${icon('target')}<div class="grow"><b>Aún no tienes evaluación inicial.</b> Sirve como línea base para medir tu evolución (unos 15–20 min).</div><a class="btn sm primary" href="#/evaluacion">Hacerla</a></div>`
    : due.due ? `<div class="notice mt">${icon('repeat')}<div class="grow">Han pasado ${due.days} días desde tu última evaluación. Repetirla permite comparar con contenido equivalente.</div><a class="btn sm" href="#/evaluacion">Repetir evaluación</a></div>` : '';

  const brain = shown.length ? shown.map(c => {
    const col = CAP_COLORS[c.id];
    return `<div class="cap-row"><div class="name"><i class="dot" style="background:${col}"></i><span>${esc(CAP[c.id].short)}</span></div>
      <div class="cap-bar" title="${c.n} resultados"><i style="width:${c.index ?? 0}%;background:${col}"></i></div>
      <div class="val">${c.index != null ? fmtNum(c.index) : '<span class="faint xs">—</span>'}</div></div>`;
  }).join('') : '<p class="muted small">Selecciona capacidades en Configuración.</p>';

  root.innerHTML = `${hero}${assessNotice}
    <div class="card mt"><div class="row" style="align-items:flex-start"><div class="grow">${tipCard(tipOfDay(), { label: 'Consejo del día' })}</div><a class="hint" href="#/bienestar" style="white-space:nowrap">Más consejos →</a></div></div>
    <div class="grid g-4 mt">
      <div class="card"><div class="row"><div class="grow">${stat('Objetivo diario', `${fmtNum(g.daily.doneMin)}`, { unit: `/ ${g.daily.targetMin} min`, ico: 'target' })}</div>${ring(g.daily.pct, { size: 64, stroke: 7, label: `${round(g.daily.pct * 100)}%` })}</div></div>
      <div class="card">${stat('Tiempo acumulado', fmtDuration(tot.activeMs), { ico: 'clock', hint: `${tot.days} ${tot.days === 1 ? 'día' : 'días'} con entrenamiento` })}</div>
      <div class="card">${stat('Racha', `${sk.current}`, { unit: sk.current === 1 ? 'día' : 'días', ico: 'flame', hint: `Máxima: ${sk.longest}` })}</div>
      <div class="card">${stat('Sesiones', `${tot.sessions}`, { ico: 'layers', hint: `${tot.exercises} ejercicios` })}</div>
    </div>
    <div class="grid g-3 mt">
      <div class="card span-2"><div class="card-head"><h3>Evolución del rendimiento</h3><span class="hint">Puntuación media diaria · 30 días</span></div>
        ${evo.filter(v => v != null).length >= 2 ? lineChart({ labels: days.map(d => `${d.date.getDate()}/${d.date.getMonth() + 1}`), series: [{ name: 'Puntuación media', color: 'var(--accent)', values: evo }], yMin: 0, yMax: 100, height: 200 }) : '<p class="muted small">Cuando entrenes al menos dos días verás aquí tu evolución.</p>'}
      </div>
      <div class="card"><div class="card-head"><h3>Última puntuación</h3></div>
        ${last ? `<div class="score-big" style="color:${scoreColor(last.score)}">${fmtNum(last.score)}</div><div class="muted small">${esc(getExercise(last.exerciseId)?.name || '')} · nivel ${fmtNum(last.level, 1)}</div>` : '<p class="muted small">Todavía no hay resultados.</p>'}
        <div class="mt"><div class="xs faint" style="font-weight:600;text-transform:uppercase;letter-spacing:.05em">Mejorando</div>
          <div class="small mt" style="margin-top:4px">${improving.length ? improving.slice(0, 3).map(c => `<span class="chip ok">${esc(c.short)} +${fmtNum(c.trend)}</span>`).join(' ') : '<span class="faint">Sin datos suficientes todavía</span>'}</div></div>
        <div class="mt"><div class="xs faint" style="font-weight:600;text-transform:uppercase;letter-spacing:.05em">A reforzar</div>
          <div class="small" style="margin-top:4px">${weakest.length ? weakest.map(c => `<span class="chip warn">${esc(c.short)}</span>`).join(' ') : '<span class="faint">Sin datos suficientes todavía</span>'}</div></div>
      </div>
    </div>
    <div class="card mt"><div class="card-head"><h3>${icon('brain')} Mi cerebro</h3><a class="hint" href="#/progreso">Ver detalle →</a></div>
      <p class="xs faint" style="margin:-6px 0 10px">Índice 0–100 de rendimiento en los ejercicios de cada capacidad, ajustado por nivel de dificultad (últimos 12 resultados). Necesita al menos 2 resultados.</p>
      ${brain}
      <p class="xs faint mt">${DISCLAIMER}</p>
    </div>`;
}
