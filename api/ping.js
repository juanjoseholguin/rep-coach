// Toca la base de datos de la liga una vez al día para que Supabase no la pause por inactividad.
// Lo llama el cron de Vercel (vercel.json). Hay un respaldo en .github/workflows/supabase-despierto.yml.
const URL = 'https://fzoyikvhwvlxplbsogqz.supabase.co/rest/v1/rpc/league'
const KEY = 'sb_publishable_3cNO1r7ETkWurBViWHYuAA_uEDVbqH6'

export default async function handler(req, res) {
  const week = Math.floor((Date.now() / 864e5 + 3) / 7)
  let status = 0
  for (let i = 0; i < 3 && status !== 200; i++) {
    try {
      const r = await fetch(URL, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_week: week }) })
      status = r.status
    } catch { status = 0 }
    if (status !== 200) await new Promise(r => setTimeout(r, 5000))
  }
  console.log('ping supabase', status)
  res.status(status === 200 ? 200 : 502).json({ ok: status === 200, status })
}
