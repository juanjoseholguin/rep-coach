import type { State } from './store'
import { monday, streak, today } from './store'

export const LEVELS = ['Rookie', 'Constante', 'Atleta', 'Bestia', 'Leyenda'] as const
export const level = (xp: number) => { const n = Math.floor(Math.sqrt(xp / 60)); const at = (k: number) => k * k * 60; return { n: n + 1, name: LEVELS[Math.min(n, 4)], from: at(n), to: at(n + 1), pct: (xp - at(n)) / (at(n + 1) - at(n)) } }

export type Mission = { id: string; t: string; xp: number; ok: (s: State, d: Day) => boolean }
export type Day = { sets: number; ups: number; cardio: boolean; session: boolean }
const POOL: Mission[] = [
  { id: 'ses', t: 'Completa la sesión de hoy', xp: 60, ok: (_, d) => d.session },
  { id: 'sets15', t: 'Registra 15 series', xp: 30, ok: (_, d) => d.sets >= 15 },
  { id: 'up', t: 'Gánate una subida de peso', xp: 40, ok: (_, d) => d.ups > 0 },
  { id: 'cardio', t: 'Termina el cardio', xp: 25, ok: (_, d) => d.cardio },
  { id: 'sets20', t: 'Registra 20 series', xp: 45, ok: (_, d) => d.sets >= 20 },
]
const seed = (s: string) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7)
export const missionsFor = (date = today()) => { const r = seed(date); const rest = POOL.slice(1).sort((a, b) => (seed(a.id + r) % 97) - (seed(b.id + r) % 97)); return [POOL[0], rest[0], rest[1]] }

export const BADGES = [
  { id: 'first', img: 'b-first', t: 'Primer día', d: 'Terminaste tu primera sesión', ok: (s: State) => s.done.length >= 1 },
  { id: 'streak3', img: 'b-streak3', t: 'En racha', d: '3 días seguidos', ok: (s: State) => streak(s.done) >= 3 },
  { id: 'streak7', img: 'b-streak7', t: 'Imparable', d: '7 días seguidos', ok: (s: State) => streak(s.done) >= 7 },
  { id: 's10', img: 'b-s10', t: 'Diez de diez', d: '10 sesiones', ok: (s: State) => s.done.length >= 10 },
  { id: 'pr', img: 'b-pr', t: 'Más fuerte', d: 'Primera subida de peso', ok: (s: State) => Object.values(s.log).some(L => L.some(e => e.up)) },
  { id: 'sets100', img: 'b-sets100', t: 'Cien series', d: '100 series registradas', ok: (s: State) => Object.values(s.log).flat().reduce((a, e) => a + e.sets.length, 0) >= 100 },
  { id: 'streak14', img: 'b-streak14', t: 'Diamante', d: '14 días seguidos', ok: (s: State) => streak(s.done) >= 14 },
  { id: 's25', img: 'b-s25', t: 'Rey del gym', d: '25 sesiones', ok: (s: State) => s.done.length >= 25 },
] as const

/** Liga semanal de ejemplo: rivales simulados mientras no hay amigos conectados. */
export const league = (myWeekXp: number) => {
  const wk = monday().toLocaleDateString('en-CA')
  const rivals = ['Sofi', 'Andrés', 'Valen', 'Mateo'].map((n, i) => ({ n, xp: 120 + (seed(n + wk) % 380) + i * 15, me: false }))
  return [...rivals, { n: 'Tú', xp: myWeekXp, me: true }].sort((a, b) => b.xp - a.xp)
}
