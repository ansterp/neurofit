// Cronómetro basado en el reloj real (Date.now), no en contadores de intervalos:
// sigue siendo exacto aunque la pestaña quede en segundo plano, y su estado
// puede guardarse y restaurarse tras recargar la aplicación.

export class ExerciseTimer {
  /**
   * @param {object} o
   * @param {number|null} o.limitMs  límite (cuenta atrás) o null si no hay límite
   * @param {number|null} o.targetMs tiempo objetivo orientativo
   * @param {boolean} o.pausable
   * @param {object} [o.state] estado guardado { startedAt, pausedTotal, pausedAt }
   * @param {(t:ExerciseTimer)=>void} [o.onTick]
   * @param {()=>void} [o.onTimeout]
   * @param {(state)=>void} [o.onPersist]
   */
  constructor(o) {
    this.limitMs = o.limitMs || null;
    this.targetMs = o.targetMs || null;
    this.pausable = !!o.pausable;
    this.onTick = o.onTick || (() => {});
    this.onTimeout = o.onTimeout || (() => {});
    this.onPersist = o.onPersist || (() => {});
    this.state = o.state ? { ...o.state } : { startedAt: null, pausedTotal: 0, pausedAt: null };
    this.timedOut = false;
    this._iv = null;
  }
  get running() { return this.state.startedAt != null && this.state.pausedAt == null && !this.stopped; }
  get paused() { return this.state.pausedAt != null; }
  start() {
    if (this.state.startedAt == null) this.state.startedAt = Date.now();
    this.stopped = false;
    this._loop();
    this.onPersist(this.state);
  }
  _loop() {
    clearInterval(this._iv);
    this._iv = setInterval(() => this._tick(), 200);
    this._tick();
  }
  _tick() {
    if (this.stopped) return;
    this.onTick(this);
    if (this.limitMs && !this.timedOut && !this.paused && this.remaining() <= 0) {
      this.timedOut = true;
      this.onTimeout();
    }
  }
  elapsed() {
    const s = this.state;
    if (s.startedAt == null) return 0;
    const end = s.pausedAt ?? this.endedAt ?? Date.now();
    return Math.max(0, end - s.startedAt - s.pausedTotal);
  }
  remaining() { return this.limitMs ? this.limitMs - this.elapsed() : null; }
  pause() {
    if (!this.pausable || this.paused || this.stopped) return false;
    this.state.pausedAt = Date.now();
    this.onPersist(this.state); this.onTick(this);
    return true;
  }
  resume() {
    if (!this.paused) return;
    this.state.pausedTotal += Date.now() - this.state.pausedAt;
    this.state.pausedAt = null;
    this.onPersist(this.state); this.onTick(this);
  }
  stop() {
    if (this.paused) this.resume();
    this.endedAt = Date.now();
    this.stopped = true;
    clearInterval(this._iv);
    return this.elapsed();
  }
  dispose() { clearInterval(this._iv); this.stopped = true; }
}

/** Pequeña cuenta atrás visual para fases internas (estudio, intervalo…). */
export function phaseCountdown(ms, onTick, onDone) {
  const start = Date.now();
  let done = false;
  const iv = setInterval(() => {
    const left = ms - (Date.now() - start);
    onTick?.(Math.max(0, left));
    if (left <= 0 && !done) { done = true; clearInterval(iv); onDone?.(); }
  }, 100);
  onTick?.(ms);
  return { cancel() { done = true; clearInterval(iv); }, finishNow() { if (!done) { done = true; clearInterval(iv); onDone?.(); } } };
}
