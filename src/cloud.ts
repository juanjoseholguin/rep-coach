// Guarda el progreso en internet (Supabase) y arma la liga con las personas inscritas.
import { get, set, type State } from './store'
const URL = 'https://fzoyikvhwvlxplbsogqz.supabase.co/rest/v1/rpc/'
const KEY = 'sb_publishable_3cNO1r7ETkWurBViWHYuAA_uEDVbqH6'
const rpc = async <T,>(fn: string, body: object): Promise<T> => {
  const r = await fetch(URL + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!r.ok) throw new Error(await r.text())
  const t = await r.text(); return (t ? JSON.parse(t) : null) as T
}
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('')
export const week = () => Math.floor((Date.now() / 864e5 + 3) / 7)
const monday = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString('en-CA') }
export const weekXp = (s: State) => Object.entries(s.xpDay).filter(([d]) => d >= monday()).reduce((a, [, n]) => a + n, 0)

let timer = 0, last = ''
export function save() {
  const { synced: _, ...rest } = get(); const key = JSON.stringify(rest); if (key === last) return
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    const s = get(); if (!s.code || !s.ready) return
    rpc('save_player', { p_code: s.code, p_name: s.profile.name || 'Sin nombre', p_state: s, p_xp: s.xp, p_week_xp: weekXp(s), p_week: week() })
      .then(() => { last = key; set(() => ({ synced: Date.now() })) }).catch(() => { /* sin internet: se reintenta en el próximo cambio */ })
  }, 1500)
}
export async function join(code: string) {
  const st = await rpc<State | null>('load_player', { p_code: code.trim().toUpperCase() })
  if (!st) throw new Error('No encontramos ese código. Revisa las 6 letras.')
  set(() => ({ ...st, code: code.trim().toUpperCase(), ready: true }))
}
export type Row = { name: string; week_xp: number; xp: number; me: boolean }
export const league = () => rpc<Row[]>('league', { p_week: week() })
