// Ejecución de una sesión (entrenamiento o evaluación): recorre el plan,
// muestra cada ejercicio y, al terminar, el resumen con tiempo previsto vs. real.
import * as repo from '../data/repo.js';
import { activeSession, completeItem, finishSession } from '../engine/session.js';
import { finalizeAssessment, assessmentLevel } from '../engine/assessment.js';
import { getExercise } from '../exercises/registry.js';
import { computeXP, goals } from '../engine/gamification.js';
import { mountPlayer } from '../ui/player.js';
import { icon } from '../core/icons.js';
import { esc, fmtDuration, fmtNum, mean } from '../core/utils.js';
import { catBadge, confirmDialog, emptyState, scoreColor, toast } from '../ui/ui.js';
import { tipAfterSession } from '../content/wellbeing.js';
import { tipCard } from './wellbeing.js';

export function render(root, _p, { navigate }) {
  let player = null;
  const s = activeSession();
  if (!s) {
    root.innerHTML = emptyState('play', 'No hay ninguna sesión en curso', 'Prepara una sesión personalizada o elige un ejercicio de la biblioteca.', '<a class="btn primary" href="#/entrenar">Ir a Entrenar</a>');
    return;
  }
  const isAssess = s.type === 'assessment';
  const xpBefore = computeXP().xp;

  function planHtml() {
    return `<div class="col">${s.items.map((it, i) => {
      const d = getExercise(it.exId); const r = it.resultId ? repo.results().find(x => x.id === it.resultId) : null;
      const cls = it.status !== 'pending' ? 'done' : i === s.current ? 'current' : '';
      return `<div class="plan-item ${cls}"><div class="plan-num">${it.status === 'done' ? icon('check') : it.status === 'skipped' ? '–' : i + 1}</div>${catBadge(d.cat, 34)}
        <div class="grow"><div style="font-weight:600">${esc(d.name)}${it.part === 'encode' ? ' · memorizar' : it.part === 'recall' ? ' · recordar' : ''}</div><div class="xs muted">${esc(it.reason || '')}</div></div>
        <div class="xs faint nowrap">${r?.score != null ? `<b style="color:${scoreColor(r.score)}">${fmtNum(r.score)}</b>` : it.status === 'skipped' ? 'Omitido' : `~${Math.round(it.estMin + 0.5)} min`}</div></div>`;
    }).join('')}</div>`;
  }

  function overview() {
    player?.dispose(); player = null;
    if (s.current >= s.items.length) return summary();
    const done = s.items.filter(i => i.status !== 'pending').length;
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">${isAssess ? 'Evaluación' : 'Sesión de entrenamiento'}</div><h1>${isAssess ? 'Evaluación de capacidades' : 'Tu sesión de hoy'}</h1>
      <div class="sub">${done} de ${s.items.length} completados${s.items.length ? ` · unos ${Math.max(1, Math.round(s.items.reduce((a, i) => a + (i.estMin || 0) + 0.6, 0)))} min previstos` : ''}</div></div>
      <div class="row"><button class="btn ghost" data-act="abandon">${icon('x')} ${isAssess ? 'Cancelar' : 'Terminar aquí'}</button><button class="btn primary lg" data-act="go">${icon('play')} ${done ? 'Continuar' : 'Empezar'}</button></div></div>
      ${(s.notes || []).map(n => `<div class="notice info mb">${icon('info')}<div>${esc(n)}</div></div>`).join('')}
      ${isAssess ? `<div class="notice mb">${icon('target')}<div>Cada prueba empieza fácil y se va complicando: llega hasta donde puedas, no hace falta acertarlo todo. Al final verás el nivel que alcanzas en cada capacidad. Descansa entre pruebas si lo necesitas.</div></div>` : ''}
      <div class="card">${planHtml()}</div>`;
    root.onclick = async e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'go') play(s.current);
      if (a === 'abandon') abandon();
    };
  }

  async function abandon() {
    const anyDone = s.items.some(i => i.status === 'done');
    const ok = await confirmDialog({ title: isAssess ? 'Cancelar evaluación' : 'Terminar la sesión', text: isAssess ? 'La evaluación quedará incompleta y no se usará como referencia. Los resultados ya obtenidos se conservan en el historial.' : anyDone ? 'Los ejercicios completados se conservan. Los pendientes no se harán.' : 'La sesión se descartará.', ok: isAssess ? 'Cancelar evaluación' : 'Terminar', danger: true });
    if (!ok) return;
    player?.dispose();
    if (!isAssess && anyDone) { s.items.forEach(i => { if (i.status === 'pending') i.status = 'skipped'; }); await finishSession(s, 'completed'); summary(true); }
    else { await finishSession(s, 'abandoned'); navigate(isAssess ? 'inicio' : 'entrenar'); }
  }

  function play(idx, restore = null) {
    const it = s.items[idx];
    root.onclick = null;
    root.innerHTML = `<div class="row between mb"><button class="btn ghost sm" data-back>${icon('back')} Plan de la sesión</button><span class="small faint">Ejercicio ${idx + 1} de ${s.items.length}</span></div><div id="ph"></div>`;
    root.querySelector('[data-back]').onclick = () => { player?.dispose(); repo.setKV('activeExercise', null); overview(); };
    const levelOverride = isAssess ? (s.meta?.level ?? assessmentLevel()) : undefined;
    player = mountPlayer(root.querySelector('#ph'), {
      exId: it.exId, part: it.part, session: s, itemIndex: idx, levelOverride, assessment: isAssess, restore,
      title: isAssess ? `Prueba ${idx + 1} de ${s.items.length}` : `Ejercicio ${idx + 1} de ${s.items.length}`,
      actions: () => {
        const last = s.items.slice(idx + 1).every(i => i.status !== 'pending');
        return `<button class="btn primary lg" data-act="next">${last ? `${icon('flag')} Ver resumen` : `Siguiente ${icon('chevronR')}`}</button><button class="btn ghost" data-act="plan">Ver plan</button>`;
      },
      onAction: async (act, pack) => {
        if (s.items[idx].status === 'pending') await completeItem(s, idx, 'done', pack.result.id);
        if (act === 'plan') return overview();
        if (s.current >= s.items.length) return summary();
        play(s.current);
      },
      onQuit: async () => {
        if (!isAssess && await confirmDialog({ title: '¿Omitir este ejercicio?', text: 'Puedes omitirlo y pasar al siguiente, o volver al plan y hacerlo más tarde.', ok: 'Omitir', cancel: 'Volver al plan' })) {
          await completeItem(s, idx, 'skipped');
        }
        overview();
      }
    });
  }

  async function summary(early = false) {
    if (s.status === 'active') await finishSession(s, 'completed');
    if (isAssess) {
      const a = await finalizeAssessment(s);
      toast('Evaluación completada', { type: 'ok', ico: 'check' });
      navigate(`evaluacion/${a.id}`);
      return;
    }
    const res = repo.results().filter(r => r.sessionId === s.id);
    const sc = res.filter(r => r.score != null);
    const xpGain = computeXP().xp - xpBefore;
    const g = goals();
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Sesión completada</div><h1>${early ? 'Sesión terminada antes de tiempo' : 'Resumen de la sesión'}</h1><div class="sub">${res.filter(r => r.score != null).length} ${res.filter(r => r.score != null).length === 1 ? 'ejercicio realizado' : 'ejercicios realizados'}</div></div></div>
      <div class="grid g-4">
        <div class="card"><div class="stat"><span class="label">${icon('clock')}Tiempo real</span><span class="value">${fmtDuration(s.actualMs)}</span><span class="xs faint">Previsto: ${fmtDuration(s.plannedMs)}</span></div></div>
        <div class="card"><div class="stat"><span class="label">${icon('star')}Puntuación media</span><span class="value">${sc.length ? fmtNum(mean(sc.map(r => r.score))) : '—'}</span></div></div>
        <div class="card"><div class="stat"><span class="label">${icon('target')}Objetivo diario</span><span class="value">${fmtNum(g.daily.doneMin)}<small> / ${g.daily.targetMin} min</small></span><span class="xs ${g.daily.met ? '' : 'faint'}" style="${g.daily.met ? 'color:var(--ok)' : ''}">${g.daily.met ? 'Cumplido' : 'En progreso'}</span></div></div>
        <div class="card"><div class="stat"><span class="label">${icon('zap')}Experiencia</span><span class="value">+${xpGain}<small>XP</small></span></div></div>
      </div>
      <div class="card mt"><div class="card-head"><h3>Ejercicios</h3></div>
        <div class="table-wrap"><table class="table"><thead><tr><th>Ejercicio</th><th class="num">Puntuación</th><th class="num">Precisión</th><th class="num">Tiempo</th><th class="num">Nivel</th></tr></thead><tbody>
        ${res.map(r => { const d = getExercise(r.exerciseId); return `<tr><td>${esc(d?.name || r.exerciseId)}${r.part === 'encode' ? ' (memorizar)' : ''}${r.record ? ' <span class="chip ok">Récord</span>' : ''}</td><td class="num" style="color:${scoreColor(r.score)}">${r.score != null ? fmtNum(r.score) : '—'}</td><td class="num">${r.accuracy != null ? fmtNum(r.accuracy * 100) + ' %' : '—'}</td><td class="num">${fmtDuration(r.activeMs)}</td><td class="num">${fmtNum(r.level, 1)}${r.levelAfter !== r.level ? ` → ${fmtNum(r.levelAfter, 1)}` : ''}</td></tr>`; }).join('')}
        </tbody></table></div></div>
      <div class="card mt">${tipCard(tipAfterSession(s.startedAt), { label: 'Para cuidarte después de entrenar' })}</div>
      <div class="row mt-lg"><a class="btn primary lg" href="#/inicio">${icon('home')} Volver al inicio</a><a class="btn" href="#/progreso">Ver mi progreso</a></div>`;
    root.onclick = null;
  }

  // Restaurar un ejercicio que quedó a medias
  const ae = repo.getKV('activeExercise');
  if (ae && ae.sessionId === s.id && ae.itemIndex != null && s.items[ae.itemIndex]?.status === 'pending') play(ae.itemIndex, ae);
  else overview();

  return () => player?.dispose();
}
