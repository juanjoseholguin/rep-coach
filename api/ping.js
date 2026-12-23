// Toca la base de datos de la liga una vez al día para que Supabase no la pause por inactividad.
const URL = 'https://fzoyikvhwvlxplbsogqz.supabase.co/rest/v1/rpc/league'
const KEY = 'sb_publishable_3cNO1r7ETkWurBViWHYuAA_uEDVbqH6'

export default async function handler(req, res) {
  const week = Math.floor(Date.now() / 6048e5)
  try {
    const r = await fetch(URL, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_week: week }) })
    res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status })
  } catch (e) {
    res.status(500).json({ ok: false })
  }
}
