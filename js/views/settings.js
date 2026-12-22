// Configuración: perfil, capacidades y prioridades, dificultad (global y por
// categoría), tiempo, apariencia, comportamiento, corrección con IA opcional,
// copia de seguridad y restablecimiento.
import * as repo from '../data/repo.js';
import { CAPACITIES, CATEGORIES, CATEGORY, DIFFICULTIES, DAILY_TIMES, PRIORITIES, DISCLAIMER } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc, fmtDateFull } from '../core/utils.js';
import { segmented, toast, confirmDialog, modal, applyTextSize } from '../ui/ui.js';
import { validAge, ageAdjust, ageAdjustText } from '../core/age.js';
import { applyTheme } from '../main.js';

export function render(root, _p, { navigate }) {
  function draw() {
    const p = repo.profile();
    const caps = new Map(p.capacities.map(c => [c.id, c.priority]));
    const sum = repo.storageSummary();
    const lastBackup = repo.getKV('lastBackup');
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Configuración</div><h1>Configuración</h1><div class="sub">Todos los cambios se guardan al momento.</div></div></div>
    <div class="grid g-2">
      <div class="card"><div class="card-head"><h3>Perfil</h3></div>
        <div class="field"><label for="nm">Nombre</label><input id="nm" class="input" maxlength="40" value="${esc(p.name)}" data-field="name"></div>
        <div class="field mt"><label for="age">Edad</label><input id="age" class="input" type="number" inputmode="numeric" min="8" max="110" value="${p.age ?? ''}" placeholder="Sin indicar" data-field="age" style="max-width:160px"></div>
        ${toggle('adaptAge', 'Adaptar los ejercicios a mi edad', p.age ? ageAdjustText(ageAdjust(p.age)) : 'Indica tu edad para activarlo: con más edad, más tiempo y un comienzo más suave.', p.adaptAge !== false)}
        ${toggle('largeText', 'Letra más grande', 'Aumenta el tamaño de textos y botones en toda la aplicación.', p.largeText)}
        <div class="field mt"><label>Tema</label>${segmented('theme', [{ v: 'auto', l: 'Automático' }, { v: 'light', l: 'Claro' }, { v: 'dark', l: 'Oscuro' }], p.theme)}</div>
      </div>
      <div class="card"><div class="card-head"><h3>Tiempo</h3></div>
        <div class="field"><label>Minutos al día</label>${segmented('daily', DAILY_TIMES.map(m => ({ v: m, l: String(m) })), p.dailyMinutes)}</div>
        <div class="field mt"><label>Días por semana</label>${segmented('weekly', [1, 2, 3, 4, 5, 6, 7].map(n => ({ v: n, l: String(n) })), p.weeklyDays)}</div>
      </div>
    </div>
    <div class="card mt"><div class="card-head"><h3>Capacidades y prioridades</h3><span class="hint">${caps.size} seleccionadas</span></div>
      <div class="col">${CAPACITIES.map(c => `<div class="prio" style="${caps.has(c.id) ? 'border-color:var(--accent)' : ''}"><label class="switch"><input type="checkbox" data-cap="${c.id}" ${caps.has(c.id) ? 'checked' : ''}><span></span></label>
        <i class="dot" style="background:${CATEGORY[c.cat].color}"></i><div class="grow" style="font-weight:600;font-size:14px">${esc(c.short)}</div>
        ${caps.has(c.id) ? segmented(`p-${c.id}`, PRIORITIES.map(x => ({ v: x.id, l: x.name })), caps.get(c.id)) : ''}</div>`).join('')}</div></div>
    <div class="grid g-2 mt">
      <div class="card"><div class="card-head"><h3>Dificultad</h3></div>
        <div class="field"><label>Dificultad base</label>${segmented('diff', DIFFICULTIES.map(d => ({ v: d.id, l: d.name })), p.difficulty)}
          <span class="xs faint">Se usa como punto de partida para ejercicios que aún no has hecho. Los ya practicados conservan su nivel adaptativo.</span></div>
        <div class="field mt"><label>Ajuste manual por categoría</label><span class="xs faint">Suma o resta niveles a todos los ejercicios de la categoría (de −2 a +2).</span>
          ${CATEGORIES.map(c => { const v = Number(p.categoryOffset?.[c.id] || 0); return `<div class="row" style="margin-top:6px"><i class="dot" style="background:${c.color}"></i><span class="grow small">${esc(c.name)}</span>
            <button class="icon-btn" data-off="${c.id}" data-d="-0.5" aria-label="Menos">${icon('minus')}</button><b style="width:44px;text-align:center">${v > 0 ? '+' : ''}${v}</b><button class="icon-btn" data-off="${c.id}" data-d="0.5" aria-label="Más">${icon('plus')}</button></div>`; }).join('')}</div>
      </div>
      <div class="card"><div class="card-head"><h3>Comportamiento</h3></div>
        ${toggle('feedback', 'Corrección inmediata', 'Muestra si cada respuesta es correcta al momento. Si la desactivas, solo verás la corrección al final.', p.feedback)}
        ${toggle('autoPause', 'Pausa automática', 'Pausa los ejercicios que lo admiten al cambiar de pestaña o de aplicación.', p.autoPause)}
        <div class="field mt"><label>Evaluación</label><a class="btn" href="#/evaluacion">${icon('target')} Repetir la evaluación</a></div>
      </div>
    </div>
    <div class="card mt"><div class="card-head"><h3>${icon('sparkles')} Corrección con IA (opcional)</h3><span class="hint">${p.aiEndpoint ? 'Configurada' : 'Desactivada · se usa la evaluación local'}</span></div>
      <p class="small muted" style="margin-top:0">Las respuestas abiertas (creatividad, fluidez) se evalúan localmente con criterios de cantidad, originalidad, variedad y elaboración, sin conexión. Opcionalmente puedes usar un modelo de IA, lo que <b>requiere un servicio externo, normalmente de pago</b>.</p>
      <div class="notice warn">${icon('lock')}<div>Por seguridad, NEUROFIT nunca guarda claves API en el navegador. Debes desplegar un pequeño servidor propio (hay un ejemplo en <code>server/ai-proxy.example.js</code>) que guarde la clave y reciba las respuestas. Aquí solo se indica la dirección de ese servidor. Se envían únicamente el enunciado y tus respuestas.</div></div>
      <div class="row mt"><input class="input grow" placeholder="https://tu-servidor.example/neurofit/evaluar" value="${esc(p.aiEndpoint)}" data-ai><button class="btn" data-act="ai-save">Guardar</button>${p.aiEndpoint ? '<button class="btn ghost" data-act="ai-clear">Quitar</button>' : ''}</div></div>
    <div class="card mt"><div class="card-head"><h3>${icon('cloud')} Datos y copia de seguridad</h3></div>
      <p class="small muted" style="margin-top:0">Tus datos se guardan en este dispositivo: ${sum.results} resultados, ${sum.sessions} sesiones, ${sum.assessments} evaluaciones y ${sum.reports} informes. ${lastBackup ? `Última copia exportada: ${fmtDateFull(lastBackup)}.` : 'Aún no has exportado ninguna copia.'}</p>
      <div class="row wrap"><button class="btn primary" data-act="export">${icon('download')} Exportar copia (JSON)</button>
        <button class="btn" data-act="copy">${icon('layers')} Copiar copia</button>
        <label class="btn">${icon('upload')} Importar copia<input type="file" accept="application/json,.json" data-import hidden></label>
        <button class="btn ghost" data-act="paste">Pegar una copia</button>
        ${segmented('impmode', [{ v: 'merge', l: 'Combinar' }, { v: 'replace', l: 'Reemplazar' }], st.impMode)}</div>
      <p class="xs faint mt">«Combinar» añade los registros que no existan; «Reemplazar» sustituye todos los datos actuales por los de la copia. Si tu navegador no permite descargar archivos (por ejemplo, dentro de Claude), usa «Copiar copia» y guarda el texto en un archivo o una nota; para recuperarla, «Pegar una copia».</p>
      <div class="row wrap mt-lg"><button class="btn danger" data-act="reset">${icon('trash')} Borrar todos los datos</button></div></div>
    <div class="card mt"><div class="card-head"><h3>Acerca de NEUROFIT</h3></div><p class="small muted" style="margin:0">${DISCLAIMER}</p>
      <p class="xs faint">Funciona sin conexión e instalable como aplicación (PWA) en Windows y Android. Versión de datos ${repo.SCHEMA_VERSION}.</p></div>`;
  }
  const st = { impMode: 'merge' };
  const toggle = (key, title, desc, val) => `<div class="row" style="padding:8px 0;align-items:flex-start"><div class="grow"><div style="font-weight:600;font-size:14px">${title}</div><div class="xs muted">${desc}</div></div><label class="switch"><input type="checkbox" data-toggle="${key}" ${val !== false ? 'checked' : ''}><span></span></label></div>`;

  async function saveCaps(mut) {
    const p = repo.profile(); const caps = new Map(p.capacities.map(c => [c.id, c.priority])); mut(caps);
    if (!caps.size) { toast('Debe quedar al menos una capacidad seleccionada', { type: 'bad' }); return draw(); }
    await repo.saveProfile({ capacities: [...caps.entries()].map(([id, priority]) => ({ id, priority })) }); draw();
  }

  root.onclick = async e => {
    const t = e.target;
    const segBtn = t.closest('.seg button');
    if (segBtn) {
      const seg = segBtn.parentElement.dataset.seg; const v = segBtn.dataset.v;
      if (seg === 'theme') { await repo.saveProfile({ theme: v }); applyTheme(v); return navigate('ajustes'); }
      if (seg === 'daily') await repo.saveProfile({ dailyMinutes: Number(v) });
      if (seg === 'weekly') await repo.saveProfile({ weeklyDays: Number(v) });
      if (seg === 'diff') await repo.saveProfile({ difficulty: v });
      if (seg === 'impmode') st.impMode = v;
      if (seg.startsWith('p-')) return saveCaps(c => c.set(seg.slice(2), Number(v)));
      return draw();
    }
    const cap = t.closest('[data-cap]'); if (cap) return saveCaps(c => cap.checked ? c.set(cap.dataset.cap, 2) : c.delete(cap.dataset.cap));
    const tg = t.closest('[data-toggle]');
    if (tg) {
      await repo.saveProfile({ [tg.dataset.toggle]: tg.checked });
      if (tg.dataset.toggle === 'largeText') applyTextSize(tg.checked);
      return;
    }
    const off = t.closest('[data-off]');
    if (off) { const p = repo.profile(); const co = { ...(p.categoryOffset || {}) }; co[off.dataset.off] = Math.max(-2, Math.min(2, Number(co[off.dataset.off] || 0) + Number(off.dataset.d))); await repo.saveProfile({ categoryOffset: co }); return draw(); }
    const a = t.closest('[data-act]')?.dataset.act;
    if (a === 'ai-save') {
      const v = root.querySelector('[data-ai]').value.trim();
      if (v && !/^https:\/\//i.test(v) && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(v)) { toast('La dirección debe empezar por https:// (o http://localhost para pruebas).', { type: 'bad' }); return; }
      if (/[?&](key|api_key|apikey|token)=/i.test(v)) { toast('No incluyas claves en la dirección: la clave debe quedarse en tu servidor.', { type: 'bad', ms: 5000 }); return; }
      await repo.saveProfile({ aiEndpoint: v }); toast(v ? 'Servidor de corrección guardado' : 'Corrección con IA desactivada', { type: 'ok' }); draw();
    }
    if (a === 'ai-clear') { await repo.saveProfile({ aiEndpoint: '' }); draw(); }
    if (a === 'export') {
      const data = repo.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = url; link.download = `neurofit-copia-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      await repo.setKV('lastBackup', Date.now()); toast('Copia exportada', { type: 'ok' }); draw();
    }
    if (a === 'copy') {
      const text = JSON.stringify(repo.exportAll());
      try { await navigator.clipboard.writeText(text); await repo.setKV('lastBackup', Date.now()); toast(`Copia copiada al portapapeles (${Math.round(text.length / 1024)} KB). Pégala en un archivo o una nota.`, { type: 'ok', ms: 5000 }); draw(); }
      catch { showCopyText(text); }
    }
    if (a === 'paste') pasteDialog();
    if (a === 'reset') {
      if (!await confirmDialog({ title: 'Borrar todos los datos', text: 'Se eliminarán de este dispositivo tu perfil, resultados, sesiones, evaluaciones e informes. No se puede deshacer. Si quieres conservarlos, exporta antes una copia.', ok: 'Borrar todo', danger: true })) return;
      await repo.resetAll(); toast('Datos borrados'); navigate('bienvenida');
    }
  };
  async function importObj(obj) {
    const err = repo.validateBackup(obj); if (err) throw new Error(err);
    if (st.impMode === 'replace' && !await confirmDialog({ title: 'Reemplazar datos', text: `Se sustituirán todos los datos actuales por los de la copia (${obj.data.results.length} resultados, exportada el ${fmtDateFull(obj.exportedAt)}).`, ok: 'Reemplazar', danger: true })) return false;
    await repo.importAll(obj, st.impMode);
    applyTheme(); toast('Copia importada correctamente', { type: 'ok' }); draw();
    return true;
  }
  // Si el portapapeles no está disponible, se muestra el texto para copiarlo a mano.
  function showCopyText(text) {
    const m = modal({ title: 'Copia de seguridad', wide: true, body: `<p class="small muted" style="margin-top:0">Selecciona todo el texto, cópialo y guárdalo en un archivo o una nota.</p><textarea class="input" rows="10" readonly style="width:100%;font-size:12px">${esc(text)}</textarea>` });
    const ta = m.el.querySelector('textarea'); ta.focus(); ta.select();
  }
  function pasteDialog() {
    const m = modal({ title: 'Pegar una copia', wide: true,
      body: `<p class="small muted" style="margin-top:0">Pega aquí el texto de una copia de NEUROFIT. Modo: <b>${st.impMode === 'replace' ? 'Reemplazar' : 'Combinar'}</b>.</p><textarea class="input" rows="10" style="width:100%;font-size:12px" placeholder="{&quot;app&quot;: &quot;neurofit&quot;, …}"></textarea>`,
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Importar</button>' });
    m.el.querySelector('[data-ok]').onclick = async () => {
      let obj;
      try { obj = JSON.parse(m.el.querySelector('textarea').value); }
      catch { toast('El texto no es una copia válida: pégalo completo, desde la primera «{» hasta la última «}».', { type: 'bad', ms: 5000 }); return; }
      try {
        m.close();
        await importObj(obj);
      } catch (err) { toast(`No se pudo importar: ${esc(err.message)}`, { type: 'bad', ms: 5000 }); }
    };
  }
  root.onchange = async e => {
    if (e.target.matches('[data-import]')) {
      const f = e.target.files[0]; if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        await importObj(obj);
      } catch (err) { toast(`No se pudo importar: ${esc(err.message)}`, { type: 'bad', ms: 5000 }); }
      e.target.value = '';
    }
  };
  root.addEventListener('change', async e => {
    if (e.target.matches('[data-field="age"]')) {
      const raw = e.target.value.trim(); const a = validAge(raw);
      if (raw && a == null) { toast('Escribe una edad entre 8 y 110 años, o déjala en blanco.', { type: 'bad' }); return; }
      await repo.saveProfile({ age: a }); toast(a == null ? 'Edad borrada: tiempos estándar' : 'Edad guardada', { type: 'ok' }); return draw();
    }
    if (e.target.matches('[data-field="name"]')) { await repo.saveProfile({ name: e.target.value.trim() }); toast('Nombre guardado', { type: 'ok' }); } });
  draw();
}
