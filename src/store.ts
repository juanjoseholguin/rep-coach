import { useSyncExternalStore } from 'react'
import { JUAN, JUAN_PROFILE, inc, type Profile, type Routine } from './data'

export type SetLog = { w: number; r: number }
export type Entry = { date: string; sets: SetLog[]; up: boolean }
export type State = {
  ready: boolean; routine: Routine; profile: Profile; next: number; xp: number; badges: string[]; missions: Record<string, string[]>; xpDay: Record<string, number>; code: string; synced: number; unit?: 'lb'; show?: 'kg' | 'lb'; music?: string; avatar?: string
  weights: Record<string, number>; log: Record<string, Entry[]>; done: { date: string; session: string; min: number }[]
}
const KEY = 'rep:v3'
const fresh = (): State => ({ ready: false, routine: JUAN, profile: JUAN_PROFILE, next: 0, xp: 0, badges: [], missions: {}, xpDay: {}, code: '', synced: 0, weights: {}, log: {}, done: [], unit: 'lb' })
/* Los pesos pasaron de kg a lb: convierte lo guardado una sola vez (y deja copia en kg). */
const lb = (w: number) => w > 0 ? Math.round(w * 2.20462 / 2.5) * 2.5 : w
const toLb = (s: State): State => ({ ...s, unit: 'lb',
  weights: Object.fromEntries(Object.entries(s.weights).map(([k, w]) => [k, lb(w)])),
  log: Object.fromEntries(Object.entries(s.log).map(([k, L]) => [k, L.map(e => ({ ...e, sets: e.sets.map(x => ({ ...x, w: lb(x.w) })) }))])),
  routine: { ...s.routine, sessions: s.routine.sessions.map(se => ({ ...se, ex: se.ex.map(x => ({ ...x, inc: inc(x.name) })) })) } })
let state: State = (() => { try {
  const raw = JSON.parse(localStorage.getItem(KEY) || '{}'); const st: State = { ...fresh(), ...raw }
  if (raw.unit === 'lb') return st
  const m = toLb(st); try { if (raw.ready) localStorage.setItem(KEY + ':kg', JSON.stringify(raw)); localStorage.setItem(KEY, JSON.stringify(m)) } catch { /* modo privado */ }
  return m } catch { return fresh() } })()
const subs = new Set<() => void>()
export const set = (f: (s: State) => Partial<State>) => {
  state = { ...state, ...f(state) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* modo privado */ }
  subs.forEach(s => s())
}
export const reset = () => set(() => fresh())
export const useStore = () => useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => state)

/** Reps máximas del rango ("8-10" -> 10). Null si no son reps (minutos, segundos). */
export const maxReps = (reps: string) => /min|s\b|seg/.test(reps) ? null : Number(reps.split('-').pop()!.match(/\d+/)?.[0] ?? 0) || null
export const today = () => new Date().toLocaleDateString('en-CA')
/** Lunes de esta semana (la semana va de lunes a domingo). */
export const monday = (from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d }
export const streak = (done: State['done']) => {
  const days = new Set(done.map(d => d.date)); let n = 0; const d = new Date()
  for (let i = 0; i < 60; i++) { const k = d.toLocaleDateString('en-CA'); if (days.has(k)) n++; else if (i > 0 && d.getDay() !== 0) break; d.setDate(d.getDate() - 1) }
  return n
}
export const get = () => state
