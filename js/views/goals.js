// Objetivos y logros: metas diaria y semanal, XP, nivel, rachas y logros.
import * as repo from '../data/repo.js';
import { goals, streaks, computeXP, ACHIEVEMENTS, unlockedMap, snapshot } from '../engine/gamification.js';
import { DAILY_TIMES } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { fmtNum, fmtDateShort, addDays, weekStart, dayKey } from '../core/utils.js';
import { ring, segmented, toast } from '../ui/ui.js';
import { dayMap } from '../engine/gamification.js';

export function render(root) {
  function draw() {
    const prof = repo.profile(); const g = goals(); const sk = streaks(); const xp = computeXP(); const un = unlockedMap(); const s = snapshot();
    const map = dayMap(); const ws = weekStart();
    const week = Array.from({ length: 7 }, (_, i) => { const d = addDays(ws, i); const v = map.get(dayKey(d)); return { d, min: v ? v.ms / 60000 : 0 }; });
    const names = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    const got = ACHIEVEMENTS.filter(a => un[a.id]).length;
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Objetivos</div><h1>Objetivos y logros</h1><div class="sub">Se premia la constancia: entrenar con regularidad cuenta más que una puntuación alta aislada.</div></div></div>
    <div class="grid g-3">
      <div class="card"><div class="card-head"><h3>Objetivo diario</h3></div><div class="row" style="gap:18px">${ring(g.daily.pct, { label: `${fmtNum(g.daily.doneMin)}`, sub: `de ${g.daily.targetMin} min` })}
        <div class="grow small muted">${g.daily.met ? '<b style="color:var(--ok)">Cumplido hoy.</b>' : `Te faltan ${fmtNum(Math.max(0, g.daily.targetMin - g.daily.doneMin))} min.`}</div></div>
        <div class="field mt"><label>Minutos al día</label>${segmented('daily', DAILY_TIMES.map(m => ({ v: m, l: String(m) })), prof.dailyMinutes)}</div></div>
      <div class="card"><div class="card-head"><h3>Objetivo semanal</h3></div><div class="row" style="gap:18px">${ring(g.weekly.pct, { label: `${g.weekly.days}`, sub: `de ${g.weekly.targetDays} días` })}
        <div class="grow"><div class="row" style="gap:6px">${week.map((w, i) => `<div class="center"><div style="width:26px;height:26px;border-radius:8px;background:${w.min >= prof.dailyMinutes ? 'var(--accent)' : w.min > 0 ? 'var(--accent-soft)' : 'var(--surface-3)'}" title="${fmtDateShort(w.d)}: ${fmtNum(w.min)} min"></div><div class="xs faint">${names[i]}</div></div>`).join('')}</div></div></div>
        <div class="field mt"><label>Días por semana</label>${segmented('weekly', [1, 2, 3, 4, 5, 6, 7].map(n => ({ v: n, l: String(n) })), prof.weeklyDays)}</div></div>
      <div class="card"><div class="card-head"><h3>Experiencia</h3></div>
        <div class="row" style="gap:16px"><div class="cat-badge" style="width:56px;height:56px;background:var(--accent);color:var(--accent-text);font-size:22px;font-weight:800">${xp.level}</div>
          <div class="grow"><div style="font-weight:650">Nivel ${xp.level}</div><div class="xs muted">${xp.xp} XP · faltan ${xp.need - xp.into} para el nivel ${xp.level + 1}</div><div class="progress mt"><i style="width:${xp.pct * 100}%"></i></div></div></div>
        <p class="xs faint mt">XP: 10 por ejercicio + 1 por minuto, 20 por sesión completada, 30 por día con objetivo cumplido, 50 por evaluación y 5 por récord.</p></div>
    </div>
    <div class="grid g-4 mt">
      <div class="card"><div class="stat"><span class="label">${icon('flame')}Racha actual</span><span class="value">${sk.current}<small>${sk.current === 1 ? 'día' : 'días'}</small></span></div></div>
      <div class="card"><div class="stat"><span class="label">${icon('medal')}Racha máxima</span><span class="value">${sk.longest}<small>${sk.longest === 1 ? 'día' : 'días'}</small></span></div></div>
      <div class="card"><div class="stat"><span class="label">${icon('check')}Días con objetivo</span><span class="value">${s.goalDays}</span></div></div>
      <div class="card"><div class="stat"><span class="label">${icon('calendar')}Semanas seguidas</span><span class="value">${s.weeklyStreak}</span><span class="xs faint">cumpliendo el objetivo semanal</span></div></div>
    </div>
    <div class="card mt"><div class="card-head"><h3>${icon('trophy')} Logros</h3><span class="hint">${got} de ${ACHIEVEMENTS.length}</span></div>
      <div class="grid g-3">${ACHIEVEMENTS.map(a => `<div class="ach ${un[a.id] ? 'unlocked' : 'locked'}"><div class="ico">${icon(un[a.id] ? a.icon : 'lock')}</div><div class="grow"><div class="t">${a.name}</div><div class="d">${a.desc}</div>${un[a.id] ? `<div class="xs faint">${fmtDateShort(un[a.id])}</div>` : ''}</div></div>`).join('')}</div></div>`;
  }
  root.onclick = async e => {
    const b = e.target.closest('.seg button'); if (!b) return;
    const seg = b.parentElement.dataset.seg;
    if (seg === 'daily') await repo.saveProfile({ dailyMinutes: Number(b.dataset.v) });
    if (seg === 'weekly') await repo.saveProfile({ weeklyDays: Number(b.dataset.v) });
    toast('Objetivo actualizado', { type: 'ok' }); draw();
  };
  draw();
}
