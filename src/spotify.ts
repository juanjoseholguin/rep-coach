/* Control de Spotify (Web API con PKCE, sin servidor ni secretos).
   Rep no pone música: controla lo que ya suena en tu Spotify (celular, PC o parlante).
   Leer la canción funciona con cualquier cuenta; pausar y cambiar canción lo exige Spotify Premium. */
import { useEffect, useState } from 'react'

const K = 'rep:sp', V = 'rep:sp-v'
const SCOPES = 'user-read-playback-state user-modify-playback-state user-read-currently-playing'
type Tok = { cid: string; at?: string; rt?: string; exp?: number }
export type Now = { on: boolean; title: string; artist: string; art: string; ms: number; dur: number; device: string } | null

const load = (): Tok => { try { return JSON.parse(localStorage.getItem(K) || '{}') } catch { return { cid: '' } } }
const save = (t: Tok) => { try { localStorage.setItem(K, JSON.stringify(t)) } catch { /* modo privado */ } ; bus.forEach(f => f()) }
const bus = new Set<() => void>()
export const redirectUri = () => location.origin + '/'
export const spState = () => { const t = load(); return { cid: t.cid ?? '', linked: !!t.rt } }
export const setClientId = (cid: string) => save({ cid: cid.trim() })
export const unlink = () => save({ cid: load().cid })

const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export async function connect() {
  const t = load(); if (!t.cid) return
  const v = b64(crypto.getRandomValues(new Uint8Array(48)).buffer)
  const ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))
  sessionStorage.setItem(V, v)
  location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: t.cid, response_type: 'code', redirect_uri: redirectUri(), code_challenge_method: 'S256', code_challenge: ch, scope: SCOPES })
}
async function token(body: Record<string, string>) {
  const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) })
  if (!r.ok) throw new Error('token ' + r.status)
  const j = await r.json(); const t = load()
  save({ cid: t.cid, at: j.access_token, rt: j.refresh_token ?? t.rt, exp: Date.now() + (j.expires_in - 60) * 1000 })
}
/** Al volver de Spotify con ?code=..., cambia el código por un token y limpia la URL. */
export async function finishLogin(): Promise<string | null> {
  const q = new URLSearchParams(location.search); const code = q.get('code'), err = q.get('error'), v = sessionStorage.getItem(V)
  if (!code && !err) return null
  history.replaceState(null, '', '/')
  if (err || !code || !v) return 'Spotify no dio permiso. Intenta de nuevo.'
  try { await token({ grant_type: 'authorization_code', code, redirect_uri: redirectUri(), client_id: load().cid, code_verifier: v }); sessionStorage.removeItem(V); return 'ok' }
  catch { return 'No se pudo conectar. Revisa que el Redirect URI en Spotify sea ' + redirectUri() }
}
async function access() {
  const t = load(); if (!t.rt) return null
  if (t.at && (t.exp ?? 0) > Date.now()) return t.at
  try { await token({ grant_type: 'refresh_token', refresh_token: t.rt, client_id: t.cid }); return load().at ?? null } catch { unlink(); return null }
}
export type Res = { ok: boolean; why?: 'premium' | 'device' | 'auth' | 'net' }
async function api(path: string, method = 'GET'): Promise<{ r?: Response } & Res> {
  const at = await access(); if (!at) return { ok: false, why: 'auth' }
  try {
    const r = await fetch('https://api.spotify.com/v1/me/player' + path, { method, headers: { Authorization: 'Bearer ' + at } })
    if (r.status === 403) return { ok: false, why: 'premium', r }
    if (r.status === 404) return { ok: false, why: 'device', r }
    if (r.status === 401) { unlink(); return { ok: false, why: 'auth', r } }
    return { ok: r.ok || r.status === 204, r }
  } catch { return { ok: false, why: 'net' } }
}
export async function nowPlaying(): Promise<Now> {
  const { r, ok } = await api(''); if (!ok || !r || r.status === 204) return null
  const j = await r.json().catch(() => null); const it = j?.item; if (!it) return null
  return { on: !!j.is_playing, title: it.name, artist: it.artists ? it.artists.map((a: { name: string }) => a.name).join(', ') : (it.show?.name ?? ''), art: it.album?.images?.at(-2)?.url ?? it.album?.images?.[0]?.url ?? it.images?.[0]?.url ?? '', ms: j.progress_ms ?? 0, dur: it.duration_ms ?? 1, device: j.device?.name ?? '' }
}
export const play = () => api('/play', 'PUT')
export const pause = () => api('/pause', 'PUT')
export const nextT = () => api('/next', 'POST')
export const prevT = () => api('/previous', 'POST')

/** Lee la canción cada pocos segundos mientras está visible. */
export function useSpotify(active: boolean) {
  const [st, setSt] = useState(spState); const [now, setNow] = useState<Now>(null)
  useEffect(() => { const f = () => setSt(spState()); bus.add(f); return () => { bus.delete(f) } }, [])
  useEffect(() => {
    if (!active || !st.linked) return
    let live = true; const tick = () => nowPlaying().then(n => { if (live) setNow(n) })
    tick(); const t = setInterval(() => { if (!document.hidden) tick() }, 4000)
    return () => { live = false; clearInterval(t) }
  }, [active, st.linked])
  const refresh = () => setTimeout(() => nowPlaying().then(setNow), 350)
  return { ...st, now, setNow, refresh }
}
