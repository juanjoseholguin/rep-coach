import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, MotionConfig, motion, animate, useDragControls } from 'motion/react'
import { IMG, RULES, JUAN, JUAN_PROFILE, GROUPS, LIB, build, groupOf, type Ex, type Profile, type Session } from './data'
import { KG, alts as altsFor, buildFor, show, toLbs, ytUrl } from './more'
import { copy } from './copy'
import { Body } from './Body'
import { get, maxReps, monday, reset, set, streak, today, useStore, type SetLog } from './store'
import { BADGES, league, level, missionsFor, type Day } from './game'
import { connect, finishLogin, nextT, pause, play, prevT, redirectUri, setClientId, unlink, useSpotify, type Res } from './spotify'
import { STARTERS, answer } from './coach'
import { en, setLang, t } from './i18n'

const spring = { type: 'spring', stiffness: 380, damping: 30 } as const
const Ico = ({ d, s = 22 }: { d: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const I = { home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', chart: 'M4 19V5M4 19h16M8 15l4-4 3 3 5-6', trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', x: 'M18 6 6 18M6 6l12 12', check: 'M5 12l5 5L20 7', minus: 'M5 12h14', plus: 'M12 5v14M5 12h14', back: 'M15 18l-6-6 6-6', up: 'M12 19V5M5 12l7-7 7 7', flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 4 0-3 0-5 0-7z', dots: 'M5 12h.01M12 12h.01M19 12h.01', swap: 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7', bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', play: 'M7 4v16l13-8z', clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', body: 'M12 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 9h12M12 9v6M9 22l3-7 3 7', music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' }
const Btn = ({ children, onClick, kind = 'main', className = '', label }: { children: ReactNode; onClick?: () => void; kind?: 'main' | 'soft' | 'ghost'; className?: string; label?: string }) => (
  <motion.button whileTap={{ scale: .95 }} whileHover={{ y: -1 }} aria-label={label} onClick={onClick} className={`h-14 rounded-2xl px-5 font-semibold ${{ main: 'bg-ember text-ink-900 shadow-[0_12px_32px_-12px_#e2f53c]', soft: 'border border-line bg-raise', ghost: 'text-mut' }[kind]} ${className}`}>{children}</motion.button>
)
const Count = ({ v }: { v: number }) => { const r = useRef<HTMLSpanElement>(null); const prev = useRef(0)
  useEffect(() => { const c = animate(prev.current, v, { duration: .8, ease: 'easeOut', onUpdate: x => { if (r.current) r.current.textContent = String(Math.round(x)) } }); prev.current = v; return () => c.stop() }, [v]); return <span ref={r} className="tabular-nums">{v}</span> }
function Thumb({ ex, big }: { ex: Ex; big?: boolean }) {
  const [bad, setBad] = useState(false); const cls = big ? 'h-56 w-full rounded-[28px]' : 'h-14 w-14 rounded-2xl'
  if (!ex.img || bad) return <div className={`${cls} grid flex-none place-items-center bg-raise font-display text-2xl text-ember`}>{t(ex.name)[0]}</div>
  return <img src={IMG + ex.img} alt="" loading="lazy" decoding="async" width={56} height={56} onError={() => setBad(true)} className={`${cls} flex-none bg-white object-cover`} />
}
function Demo({ ex }: { ex: Ex }) {
  const [bad, setBad] = useState(0)
  if (!ex.img || bad === 2) return <Thumb ex={ex} big />
  const a = IMG + ex.img, b = a.replace('/0.jpg', '/1.jpg')
  return <div className="relative h-60 w-full overflow-hidden rounded-[28px] bg-raise">
    <img src={a} alt={'Cómo se hace ' + ex.name} decoding="async" onError={() => setBad(2)} className={`absolute inset-0 h-full w-full object-cover ${bad === 0 ? 'demo-a' : ''}`} />
    {bad === 0 && <img src={b} alt="" decoding="async" onError={() => setBad(1)} className="demo-b absolute inset-0 h-full w-full object-cover" />}
  </div>
}
/* Hoja inferior: va directo al body (para que no quede atrapada en la pantalla que se anima),
   se cierra con la X, tocando afuera o arrastrando la rayita hacia abajo. */
function Sheet({ open, close, title, children }: { open: boolean; close: () => void; title: string; children: ReactNode }) {
  const drag = useDragControls()
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [open, close])
  return createPortal(<AnimatePresence>{open && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm">
    <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={spring} drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 1 }} onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) close() }}
      onClick={e => e.stopPropagation()} role="dialog" aria-label={title} className="mx-auto flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-[32px] border-t border-line bg-card pb-[max(20px,env(safe-area-inset-bottom))]">
      <div onPointerDown={e => drag.start(e)} className="flex-none cursor-grab touch-none px-5 pt-3 active:cursor-grabbing">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between gap-3"><p className="font-display text-xl">{title}</p>
          <button aria-label="Cerrar" onClick={close} className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-raise"><Ico d={I.x} s={18} /></button></div></div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">{children}</div></motion.div></motion.div>}</AnimatePresence>, document.body)
}

/* ---------- XP y premios ---------- */
const xpBus = new Set<(n: number) => void>()
const gain = (n: number) => { set(s => ({ xp: s.xp + n, xpDay: { ...s.xpDay, [today()]: (s.xpDay[today()] ?? 0) + n } })); xpBus.forEach(f => f(n)) }
function XpFloat() {
  const [list, setList] = useState<{ id: number; n: number }[]>([])
  useEffect(() => { const f = (n: number) => { const id = Math.random(); setList(l => [...l, { id, n }]); setTimeout(() => setList(l => l.filter(x => x.id !== id)), 1100) }; xpBus.add(f); return () => { xpBus.delete(f) } }, [])
  return <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex justify-center"><AnimatePresence>{list.map(x => <motion.span key={x.id} initial={{ y: 10, opacity: 0, scale: .8 }} animate={{ y: -30, opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -60 }} className="absolute flex items-center gap-1 rounded-full bg-ember px-3 py-1 font-display text-ink-900"><Ico d={I.bolt} s={16} />+{x.n} XP</motion.span>)}</AnimatePresence></div>
}
function Confetti() {
  const bits = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ i, x: (Math.random() - .5) * 360, r: Math.random() * 540, c: ['#e2f53c', '#3fe0c0', '#eefaf6'][i % 3], d: Math.random() * .3 })), [])
  return <div className="pointer-events-none absolute inset-x-0 top-1/3 flex justify-center">{bits.map(b => <motion.i key={b.i} initial={{ y: 0, x: 0, opacity: 1 }} animate={{ y: [0, -220, 420], x: b.x, rotate: b.r, opacity: [1, 1, 0] }} transition={{ duration: 1.8, delay: b.d, ease: 'easeOut' }} className="absolute h-3 w-2 rounded-sm" style={{ background: b.c }} />)}</div>
}
function Rewards() {
  const s = useStore(); const lv = level(s.xp).n; const seen = useRef(lv); const [pop, setPop] = useState<{ t: string; d: string; img?: string } | null>(null)
  useEffect(() => { if (lv > seen.current) setPop({ t: `Nivel ${lv}`, d: `Ahora eres ${level(s.xp).name}.`, img: 'b-s25' }); seen.current = lv }, [lv, s.xp])
  useEffect(() => { const nu = BADGES.filter(b => !s.badges.includes(b.id) && b.ok(s)); if (nu.length) { set(st => ({ badges: [...st.badges, ...nu.map(b => b.id)] })); setPop({ t: nu[0].t, d: `Medalla desbloqueada: ${nu[0].d}.`, img: nu[0].img }) } }, [s])
  return <AnimatePresence>{pop && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-6 backdrop-blur" onClick={() => setPop(null)}>
    <Confetti /><motion.div initial={{ scale: .6, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="grid justify-items-center gap-3 rounded-[32px] border border-ember/40 bg-card p-8 text-center">
      <motion.img src={'/img/' + (pop.img ?? 'b-sets100') + '.webp'} alt="" width={112} height={112} animate={{ rotate: [0, 10, -10, 0], y: [0, -6, 0] }} transition={{ repeat: 1, duration: .6 }} className="trophy h-28 w-28" />
      <p className="display text-4xl text-ember">{pop.t}</p><p className="text-mut">{pop.d}</p><Btn className="mt-2 w-full" onClick={() => setPop(null)}>Seguir</Btn></motion.div></motion.div>}</AnimatePresence>
}

/* Cambia el idioma y lo recuerda. */
const Lang = ({ className = '' }: { className?: string }) => <div role="group" aria-label="Language / Idioma" className={`flex rounded-full bg-raise p-1 text-sm ${className}`}>
  {([['en', 'English', en], ['es', 'Español', !en]] as const).map(([k, l, on]) => <button key={k} lang={k} aria-pressed={on} onClick={() => { if (!on) setLang(k) }} className={`min-h-10 flex-1 rounded-full px-4 font-medium ${on ? 'bg-ember text-ink-900' : 'text-mut'}`}>{l}</button>)}</div>
/* ---------- Perfil inicial ---------- */
type Step = { k: keyof Profile; t: string; sub?: string; kind: 'one' | 'many' | 'text' | 'body' | 'range'; o?: [string | number, string][] }
const STEPS: Step[] = [
  { k: 'name', t: '¿Cómo te llamas?', kind: 'text' },
  { k: 'goal', t: '¿Qué quieres lograr?', kind: 'one', o: [['grasa', 'Bajar grasa y definir'], ['musculo', 'Ganar músculo'], ['fuerza', 'Ser más fuerte']] },
  { k: 'level', t: '¿Cuánta experiencia tienes?', kind: 'one', o: [['nuevo', 'Estoy empezando'], ['medio', 'Entreno hace meses'], ['pro', 'Llevo años entrenando']] },
  { k: 'weight', t: 'Tus datos', sub: 'Para calcular tu progreso. Puedes dejarlos en blanco.', kind: 'body' },
  { k: 'days', t: '¿Cuántos días vas al gimnasio?', kind: 'one', o: [[2, '2 días'], [3, '3 días'], [4, '4 días'], [5, '5 días'], [6, '6 días']] },
  { k: 'minutes', t: '¿Cuánto tiempo tienes por sesión?', kind: 'range' },
  { k: 'focus', t: '¿Qué quieres priorizar?', sub: 'Esos músculos van primero en cada sesión.', kind: 'many', o: [['pecho', 'Pecho'], ['biceps', 'Brazos'], ['core', 'Abdomen'], ['espalda', 'Espalda'], ['hombro', 'Hombro'], ['pierna', 'Pierna']] },
  { k: 'skip', t: '¿Algo que prefieras no entrenar?', sub: 'Opcional.', kind: 'many', o: [['pierna', 'Pierna'], ['core', 'Abdomen'], ['triceps', 'Tríceps'], ['hombro', 'Hombro']] },
  { k: 'gear', t: '¿Dónde entrenas?', kind: 'one', o: [['g', 'Gimnasio completo'], ['d', 'Solo mancuernas'], ['c', 'En casa, sin equipo']] },
]
function Setup() {
  const s = useStore(); const [step, setStep] = useState(-1)
  const [p, setP] = useState<Profile>({ ...JUAN_PROFILE, name: '', goal: 'musculo', days: 4, minutes: 60, skip: [], focus: [] })
  if (step < 0) return (
    <div className="relative flex min-h-dvh flex-col gap-3 overflow-hidden p-6 pb-10">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden><motion.div animate={{ scale: [1, 1.15, 1], opacity: [.5, .8, .5] }} transition={{ repeat: 0, duration: 5 }} className="absolute -right-24 top-10 h-80 w-80 rounded-full bg-mint/30 blur-3xl" /></div>
      <Lang className="relative self-end" />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="relative mb-auto pt-10">
        <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ ...spring, delay: .15 }} className="grid h-16 w-16 place-items-center rounded-3xl bg-ember text-ink-900"><Ico d={I.bolt} s={30} /></motion.div>
        <h1 className="display mt-8 text-7xl">Rep</h1>
        <p className="mt-4 max-w-xs text-lg text-mut">Tu gimnasio como un juego: misiones diarias, niveles, medallas y una rutina hecha a tu medida.</p>
      </motion.div>
      <Btn className="relative" onClick={() => setStep(0)}>Crear mi perfil</Btn>
      {!s.done.length && <Btn kind="soft" className="relative" onClick={() => set(() => ({ ready: true, routine: JUAN, profile: JUAN_PROFILE }))}>Usar la rutina de Juan</Btn>}
    </div>
  )
  const q = STEPS[step]; const val = p[q.k]
  const pick = (v: string | number) => q.kind === 'many' ? setP({ ...p, [q.k]: (val as string[]).includes(v as string) ? (val as string[]).filter(x => x !== v) : [...(val as string[]), v] }) : setP({ ...p, [q.k]: v })
  const go = () => step < STEPS.length - 1 ? setStep(step + 1) : set(() => ({ ready: true, profile: p, routine: build(p), next: 0 }))
  const num = (k: 'weight' | 'height' | 'age', l: string, u: string) => <label className="flex h-16 items-center justify-between rounded-2xl border border-line bg-card px-5"><span>{l}</span><span className="flex items-center gap-2"><input type="number" inputMode="decimal" value={p[k] || ''} onChange={e => setP({ ...p, [k]: +e.target.value })} className="w-20 bg-transparent text-right text-lg outline-none" placeholder="—" /><span className="text-mut">{u}</span></span></label>
  return (
    <div className="flex min-h-dvh flex-col p-6 pb-10">
      <div className="flex items-center gap-3"><button aria-label="Atrás" onClick={() => setStep(step - 1)} className="grid h-11 w-11 place-items-center rounded-xl bg-raise"><Ico d={I.back} /></button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-raise"><motion.div className="h-full rounded-full bg-gradient-to-r from-mint to-ember" animate={{ width: `${(step + 1) / STEPS.length * 100}%` }} transition={spring} /></div><span className="text-sm text-mut">{step + 1}/{STEPS.length}</span></div>
      <AnimatePresence mode="wait"><motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={spring} className="mt-10 flex-1">
        <h1 className="display text-4xl">{q.t}</h1>{q.sub && <p className="mt-3 text-mut">{q.sub}</p>}
        <div className="mt-8 grid gap-3">
          {q.kind === 'text' && <input autoFocus value={p.name} onChange={e => setP({ ...p, name: e.target.value })} placeholder="Tu nombre" className="h-16 rounded-2xl border border-line bg-card px-5 text-lg outline-none focus:border-ember" />}
          {q.kind === 'body' && <>{num('weight', 'Peso', 'kg')}{num('height', 'Estatura', 'cm')}{num('age', 'Edad', 'años')}</>}
          {q.kind === 'range' && <div className="rounded-3xl border border-line bg-card p-6"><p className="display text-6xl text-ember">{p.minutes}<span className="ml-2 text-2xl text-mut">min</span></p>
            <input type="range" min={30} max={120} step={15} value={p.minutes} onChange={e => setP({ ...p, minutes: +e.target.value })} aria-label="Minutos por sesión" className="mt-6 w-full accent-[#e2f53c]" /><div className="mt-2 flex justify-between text-xs text-mut"><span>30 min</span><span>2 h</span></div></div>}
          {q.o?.map(([v, l], i) => { const on = q.kind === 'many' ? (val as string[]).includes(v as string) : val === v
            return <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: i * .04 }} whileTap={{ scale: .97 }} key={String(v)} onClick={() => pick(v)} aria-pressed={on} className={`flex h-16 items-center justify-between rounded-2xl border px-5 text-left text-lg transition-colors ${on ? 'border-ember bg-ember/10' : 'border-line bg-card'}`}>{l}<AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="grid h-7 w-7 place-items-center rounded-full bg-ember text-ink-900"><Ico d={I.check} s={16} /></motion.span>}</AnimatePresence></motion.button> })}
        </div></motion.div></AnimatePresence>
      <Btn onClick={go}>{step < STEPS.length - 1 ? 'Siguiente' : 'Crear mi rutina'}</Btn>
    </div>
  )
}

/* ---------- Hoy ---------- */
function LevelCard() {
  const s = useStore(); const lv = level(s.xp)
  return <div className="flex items-center gap-4 rounded-3xl border border-line bg-card p-4">
    <div className="relative grid h-16 w-16 place-items-center"><svg width="64" height="64" className="-rotate-90"><circle cx="32" cy="32" r="28" stroke="#17302c" strokeWidth="6" fill="none" /><motion.circle cx="32" cy="32" r="28" stroke="#e2f53c" strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray={176} initial={{ strokeDashoffset: 176 }} animate={{ strokeDashoffset: 176 * (1 - lv.pct) }} transition={{ duration: 1, ease: 'easeOut' }} /></svg><span className="absolute display text-xl">{lv.n}</span></div>
    <div className="flex-1"><p className="display text-lg text-ember">{lv.name}</p><p className="text-sm text-mut"><Count v={s.xp} /> XP · faltan {lv.to - s.xp} para nivel {lv.n + 1}</p></div>
    <div className="grid justify-items-center rounded-2xl bg-raise px-3 py-2"><motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: 0, duration: 1.6 }} className="text-ember"><Ico d={I.flame} s={20} /></motion.span><span className="display">{streak(s.done)}</span></div>
  </div>
}
const AVATARS = [['a-pesas', 'Pesas'], ['a-pesas2', 'Pesas'], ['a-correr', 'Correr'], ['a-bici', 'Bici'], ['a-nadar', 'Nadar'], ['a-escalar', 'Escalar'], ['a-basket', 'Basket'], ['a-surf', 'Surf'], ['a-yoga', 'Yoga'], ['a-gimnasia', 'Gimnasia'], ['a-futbol', 'Fútbol'], ['a-boxeo', 'Boxeo']] as const
function Avatar({ size }: { size: number }) {
  const s = useStore(); const id = s.avatar ?? 'a-pesas'
  return <span className="hero grid flex-none place-items-center rounded-full shadow-[0_10px_30px_-12px_#3fe0c0]" style={{ width: size, height: size }}><img src={'/img/' + id + '.webp'} alt="Tu muñequito" width={size * .72} height={size * .72} className="trophy" style={{ width: size * .72, height: size * .72 }} /></span>
}
type Msg = { me: boolean; t: string }
function Coach({ open, close }: { open: boolean; close: () => void }) {
  const s = useStore(); const [list, setList] = useState<Msg[]>([{ me: false, t: `¡Hola${s.profile.name ? ' ' + s.profile.name.split(' ')[0] : ''}! Soy tu coach de Rep. Pregúntame lo que quieras de tu rutina.` }]); const [txt, setTxt] = useState(''); const end = useRef<HTMLDivElement>(null)
  const ask = (q: string) => { if (!q.trim()) return; setList(l => [...l, { me: true, t: q }, { me: false, t: answer(q, s) }]); setTxt('') }
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [list])
  return <Sheet open={open} close={close} title="Coach Rep">
    <div className="grid max-h-[46dvh] gap-2 overflow-y-auto pr-1" aria-live="polite">{list.map((m, k) => <motion.div key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .2 }} className={`flex items-end gap-2 ${m.me ? 'justify-end' : ''}`}>
      {!m.me && <img src="/img/coach.webp" alt="" width={28} height={28} className="h-7 w-7 flex-none" />}
      <p className={`max-w-[82%] rounded-2xl px-3 py-2 text-[15px] ${m.me ? 'rounded-br-md bg-ember text-ink-900' : 'rounded-bl-md bg-raise'}`}>{m.t}</p></motion.div>)}<div ref={end} /></div>
    <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">{STARTERS.map(q => <button key={q} onClick={() => ask(t(q))} className="flex-none rounded-full border border-line bg-raise px-3 py-2 text-sm">{q}</button>)}</div>
    <form className="mt-2 flex gap-2" onSubmit={e => { e.preventDefault(); ask(txt) }}><input value={txt} onChange={e => setTxt(e.target.value)} placeholder="Escribe tu duda" aria-label="Tu pregunta para el coach" className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-ink-900 px-3 text-base outline-none focus:border-ember" />
      <button aria-label="Enviar" className="grid h-12 w-12 place-items-center rounded-xl bg-ember text-ink-900"><Ico d={I.up} /></button></form>
    <p className="mt-2 text-center text-[11px] text-mut">Responde con tu rutina y tus datos. No reemplaza a un entrenador ni a un médico.</p>
  </Sheet>
}
function CoachCard() {
  const [open, setOpen] = useState(false)
  return <><motion.button whileTap={{ scale: .97 }} onClick={() => setOpen(true)} className="hero-soft flex items-center gap-3 rounded-3xl border border-mint/30 p-3 pr-4 text-left">
    <img src="/img/coach.webp" alt="" width={52} height={52} className="trophy h-13 w-13 flex-none" />
    <span className="flex-1"><b className="block">Pregúntale al coach</b><span className="text-sm text-mut">Qué te toca, cuándo subir peso, dudas de espalda</span></span><span className="rotate-180 text-ember"><Ico d={I.back} s={18} /></span></motion.button>
    <Coach open={open} close={() => setOpen(false)} /></>
}
function Today({ start, stretch }: { start: (c?: Session) => void; stretch: () => void }) {
  const s = useStore(); const N = s.routine.sessions.length; const ses = s.routine.sessions[s.next % N]
  const [menu, setMenu] = useState(false); const [pickSes, setPickSes] = useState(false); const [rules, setRules] = useState(false); const [body, setBody] = useState(false); const [mus, setMus] = useState<string[]>([])
  const doneToday = s.done.some(d => d.date === today()); const ms = missionsFor(); const got = s.missions[today()] ?? []
  const h = new Date().getHours(), hi = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
  return (
    <div className="grid gap-4">
      <div className="flex items-start justify-between gap-3"><div><p className="text-mut">{hi}{s.profile.name && `, ${s.profile.name}`}</p>
        <h1 className="display mt-2 text-5xl">{doneToday ? <>Misión<br /><span className="text-ember">cumplida</span></> : <>Hoy toca<br /><span className="text-ember">{ses.name}</span></>}</h1></div>
        <Avatar size={64} /></div>
      <LevelCard />
      <CoachCard />
      <motion.section layout className="relative overflow-hidden rounded-[28px] border border-line bg-card"><div className="hero absolute inset-x-0 top-0 h-28" />
        <motion.div animate={{ x: [0, 20, 0], y: [0, 10, 0] }} transition={{ repeat: 0, duration: 6 }} className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-ember/30 blur-3xl" />
        <div className="relative flex items-start justify-between p-5"><div><p className="text-sm text-white/80">Sesión {(s.next % N) + 1} de {N} · {s.routine.minutes} min</p><p className="display mt-1 text-2xl">{ses.focus}</p>{ses.note && <p className="mt-2 text-sm font-medium text-white">{ses.note}</p>}</div>
          <button aria-label="Opciones de la sesión" onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-xl bg-black/25 text-white"><Ico d={I.dots} /></button></div>
        <ul className="relative bg-card">{ses.ex.map((e, i) => <motion.li key={e.id + i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: .08 + i * .04 }} className="flex items-center gap-3 border-t border-line px-5 py-3">
          <Thumb ex={e} /><div className="flex-1"><p className="font-medium leading-tight">{e.name}</p><p className="text-sm text-mut">{e.sets} × {e.reps}{s.weights[e.id] ? ` · ${show(s.weights[e.id], s.show)} ${s.show ?? 'lb'}` : ''}</p></div></motion.li>)}</ul>
      </motion.section>
      <motion.button whileTap={{ scale: .97 }} onClick={() => setBody(true)} className="flex items-center gap-3 rounded-2xl border border-line bg-card px-5 py-4 text-left"><span className="grid h-10 w-10 place-items-center rounded-xl bg-ember/15 text-ember"><Ico d={I.body} /></span><span className="flex-1"><b className="block">Entrenar otro músculo</b><span className="text-sm text-mut">Toca en el cuerpo lo que quieres trabajar hoy</span></span></motion.button>
      <motion.button whileTap={{ scale: .97 }} onClick={stretch} className="flex items-center gap-3 rounded-2xl border border-line bg-card px-5 py-4 text-left"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mint/15 text-mint"><Ico d={I.clock} /></span><span className="flex-1"><b className="block">Estiramiento <span className="font-normal text-mut">· opcional</span></b><span className="text-sm text-mut">5 min para soltar espalda, pecho y hombros. No cuenta como sesión.</span></span></motion.button>
      <section className="rounded-[28px] border border-line bg-card p-5"><p className="display text-lg">Misiones de hoy</p>
        <ul className="mt-3 grid gap-2">{ms.map(m => { const ok = got.includes(m.id); return <li key={m.id} className={`flex items-center gap-3 rounded-2xl p-3 ${ok ? 'bg-ember/10' : 'bg-raise'}`}>
          <motion.span animate={ok ? { scale: [1, 1.3, 1] } : {}} className={`grid h-8 w-8 place-items-center rounded-full ${ok ? 'bg-ember text-ink-900' : 'border border-line text-mut'}`}>{ok ? <Ico d={I.check} s={16} /> : <Ico d={I.bolt} s={14} />}</motion.span>
          <span className={`flex-1 ${ok ? 'text-mut line-through' : ''}`}>{m.t}</span><span className="text-sm font-semibold text-ember">+{m.xp}</span></li> })}</ul></section>
      <button onClick={() => setRules(!rules)} className="flex items-center justify-between rounded-2xl border border-line bg-card px-5 py-4 text-left"><span className="font-medium">Reglas de la rutina</span><motion.span animate={{ rotate: rules ? 45 : 0 }}><Ico d={I.plus} /></motion.span></button>
      <AnimatePresence>{rules && <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="-mt-2 overflow-hidden px-5 text-sm text-mut">{RULES.map(r => <li key={r} className="mt-3 flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-ember" />{r}</li>)}</motion.ul>}</AnimatePresence>
      <div className="h-20" />
      <div className="fixed inset-x-0 bottom-[88px] z-30 mx-auto max-w-md px-5"><Btn className="w-full" onClick={() => start()}>{doneToday ? `Entrenar ${ses.name} igual` : `Empezar ${ses.name}`}</Btn></div>
      <Sheet open={menu} close={() => setMenu(false)} title="Opciones de la sesión">
        <div className="grid gap-2"><Btn kind="soft" className="w-full" onClick={() => { setMenu(false); setPickSes(true) }}>Cambiar por otra sesión</Btn>
          <Btn kind="soft" className="w-full" onClick={() => { set(st => ({ next: st.next + 1 })); setMenu(false) }}>Saltar {ses.name}</Btn>
          <p className="px-1 pt-1 text-sm text-mut">Saltar no cuenta como sesión hecha ni suma XP.</p></div></Sheet>
      <Sheet open={body} close={() => setBody(false)} title="¿Qué quieres trabajar hoy?">
        <Body value={mus} onChange={setMus} off={s.profile.skip} />
        <Btn className="mt-4 w-full" onClick={() => { if (mus.length) { setBody(false); start(buildFor(mus, s.profile)) } }}>{mus.length ? `Entrenar ${mus.map(g => GROUPS[g]).join(' y ')}` : 'Elige al menos uno'}</Btn>
        <p className="mt-2 text-center text-xs text-mut">{ses.name} te queda para la próxima sesión.</p></Sheet>
      <Sheet open={pickSes} close={() => setPickSes(false)} title="¿Qué quieres entrenar hoy?">
        <div className="grid gap-2">{s.routine.sessions.map((x, k) => <button key={x.id} onClick={() => { set(st => ({ next: st.next - (st.next % N) + k })); setPickSes(false) }} className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${k === s.next % N ? 'border-ember' : 'border-line bg-raise'}`}><span className="display grid h-10 w-10 place-items-center rounded-xl bg-ink-900">{k + 1}</span><span><b>{x.name}</b><span className="block text-sm text-mut">{x.focus}</span></span></button>)}</div></Sheet>
    </div>
  )
}

/* ---------- Entrenando ---------- */
function Rest({ secs, onDone }: { secs: number; onDone: () => void }) {
  const [left, setLeft] = useState(secs); const [total, setTotal] = useState(secs)
  useEffect(() => { const t = setInterval(() => setLeft(l => l - 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (left <= 0) { navigator.vibrate?.([200, 100, 200]); onDone() } }, [left, onDone])
  const c = 2 * Math.PI * 92
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-ink-900/95 backdrop-blur-md" role="timer" aria-live="polite">
      <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: 0, duration: 2 }} className="absolute h-72 w-72 rounded-full bg-mint/20 blur-3xl" />
      <div className="relative grid justify-items-center gap-6"><p className="display text-mut">Descansa</p>
        <div className="relative grid place-items-center"><svg width="210" height="210" className="-rotate-90"><circle cx="105" cy="105" r="92" stroke="#17302c" strokeWidth="12" fill="none" /><motion.circle cx="105" cy="105" r="92" stroke="url(#g)" strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - left / total) }} transition={{ ease: 'linear', duration: 1 }} /><defs><linearGradient id="g"><stop stopColor="#3fe0c0" /><stop offset="1" stopColor="#e2f53c" /></linearGradient></defs></svg>
          <p className="absolute display text-6xl tabular-nums">{Math.floor(Math.max(left, 0) / 60)}:{String(Math.max(left, 0) % 60).padStart(2, '0')}</p></div>
        <div className="flex gap-3"><Btn kind="soft" onClick={() => { setLeft(l => l + 15); setTotal(t => t + 15) }}>+15 s</Btn><Btn onClick={onDone}>Listo</Btn></div></div>
    </motion.div>
  )
}
function Stepper({ v, on, step, label }: { v: number; on: (n: number) => void; step: number; label: string }) {
  const [txt, setTxt] = useState<string | null>(null)
  const commit = () => { if (txt != null) { const n = parseFloat(txt.replace(',', '.')); if (!isNaN(n) && n >= 0) on(+n.toFixed(2)); setTxt(null) } }
  return <div className="flex h-12 flex-1 items-center justify-between rounded-xl bg-raise px-1">
    <motion.button whileTap={{ scale: .85 }} aria-label={`Menos ${label}`} onClick={() => on(Math.max(0, +(v - step).toFixed(1)))} className="grid h-10 w-9 flex-none place-items-center rounded-lg"><Ico d={I.minus} s={18} /></motion.button>
    <input type="text" inputMode="decimal" enterKeyHint="done" aria-label={label} value={txt ?? String(v)} onFocus={e => { setTxt(String(v)); e.currentTarget.select() }} onChange={e => setTxt(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
      className="w-full min-w-0 rounded-lg bg-transparent py-2 text-center text-base font-semibold tabular-nums outline-none focus:bg-ink-900 focus:text-ember" />
    <motion.button whileTap={{ scale: .85 }} aria-label={`Más ${label}`} onClick={() => on(+(v + step).toFixed(1))} className="grid h-10 w-9 flex-none place-items-center rounded-lg"><Ico d={I.plus} s={18} /></motion.button></div>
}
function SetBtns({ n, min, add, del }: { n: number; min: number; add: () => void; del: () => void }) {
  return <div className="mt-1 flex gap-2">
    <motion.button whileTap={{ scale: .95 }} onClick={add} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-line text-sm text-mut"><Ico d={I.plus} s={16} />Agregar serie</motion.button>
    {n > min && <motion.button whileTap={{ scale: .95 }} aria-label="Quitar la última serie" onClick={del} className="grid h-11 w-11 place-items-center rounded-xl bg-raise text-mut"><Ico d={I.minus} s={16} /></motion.button>}
  </div>
}
type WEx = Ex & { k: number; later?: boolean; warm?: boolean }
/* Calentamiento según los músculos del día, cuidando la espalda media y alta. */
const wx = (name: string, reps: string, cue: string, img: string, place = 'Piso', rest = 0): Ex => ({ id: 'cal-' + img.split('/')[0].toLowerCase(), name, place, sets: 1, reps, rest, cue, img, inc: 2.5 })
const WARM: Record<string, Ex> = {
  pecho: wx('Apertura dinámica de pecho', '30 s', 'Abre y cierra los brazos al frente, sin rebotar.', 'Dynamic_Chest_Stretch/0.jpg', 'De pie'),
  hombro: wx('Círculos de hombro', '30 s', 'Círculos lentos hacia atrás, hombros lejos de las orejas.', 'Shoulder_Circles/0.jpg', 'De pie'),
  espalda: wx('Estiramiento dinámico de espalda', '30 s', 'Lleva los brazos al frente y atrás, sin forzar la espalda.', 'Dynamic_Back_Stretch/0.jpg', 'De pie'),
  brazos: wx('Círculos de codo', '30 s', 'Codos pegados, gira los antebrazos despacio.', 'Elbow_Circles/0.jpg', 'De pie'),
}
/* Estiramiento opcional, fuera de la rutina: los del músculo del día primero. */
const stretchFor = (list: Ex[]): Ex[] => {
  const gs = new Set(list.map(x => groupOf(x.name)).map(g => g === 'biceps' || g === 'triceps' ? 'brazos' : g))
  const per = [...(['pecho', 'hombro', 'espalda', 'brazos'] as const)].sort((a, b) => +gs.has(b) - +gs.has(a)).map(g => WARM[g])
  return [wx('Gato-camello', '45 s', 'En cuatro apoyos, redondea y arquea la espalda despacio. Suelta la espalda media.', 'Cat_Stretch/0.jpg'),
    wx('Separación con banda', '30 s', 'Brazos al frente, abre la banda apretando las escápulas. Activa la espalda alta.', 'Band_Pull_Apart/0.jpg', 'Banda'), ...per]
}
function Stretch({ list, close }: { list: Ex[]; close: () => void }) {
  const [i, setI] = useState(0); const e = list[i], last = i === list.length - 1
  const next = () => { localStorage.removeItem(HOLD); if (last) close(); else setI(i + 1) }
  return <div className="flex min-h-dvh flex-col p-5 pb-8">
    <div className="flex items-center gap-3"><button aria-label="Cerrar estiramiento" onClick={() => { localStorage.removeItem(HOLD); close() }} className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-raise"><Ico d={I.x} /></button>
      <div className="flex h-2 flex-1 gap-1">{list.map((x, k) => <div key={x.id} className={`flex-1 rounded-full ${k <= i ? 'bg-mint' : 'bg-raise'}`} />)}</div>
      <span className="text-sm tabular-nums text-mut">{i + 1}/{list.length}</span></div>
    <AnimatePresence mode="wait" initial={false}><motion.div key={e.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .2, ease: 'easeOut' }} className="mt-5 flex-1">
      <div className="relative"><Demo ex={e} /><span className="glass absolute left-3 top-3 rounded-full px-3 py-2 text-xs text-mint">Estiramiento opcional</span>
        <a href={ytUrl(e.name)} target="_blank" rel="noopener noreferrer" className="glass absolute bottom-3 right-3 flex items-center gap-2 rounded-full px-3 py-2 text-sm"><Ico d={I.play} s={14} />Ver video</a></div>
      <p className="mt-4 text-sm text-mut">{e.place}</p><h1 className="display text-3xl">{e.name}</h1>
      <p className="mt-3 rounded-2xl border-l-4 border-mint bg-mint/5 px-4 py-3 text-[15px]">{e.cue}</p>
      <div className="mt-4 rounded-3xl bg-card p-5"><Hold key={e.id} id={'stretch#' + e.id} secs={secsOf(e.reps)} sides={/por lado|cada lado/i.test(e.reps) ? 2 : 1} n={1} done={0} onSet={next} /></div>
    </motion.div></AnimatePresence>
    <div className="mt-6 flex gap-3">{i > 0 && <Btn kind="soft" label="Anterior" onClick={() => setI(i - 1)}><Ico d={I.back} /></Btn>}
      <Btn kind="soft" className="flex-1" onClick={next}>{last ? 'Terminar' : 'Siguiente'}</Btn></div>
  </div>
}
const withWarm = (list: Ex[]): WEx[] => {
  const first = list.find(x => maxReps(x.reps) && !/Caminadora/.test(x.name))
  const w: Ex[] = [
    wx('Caminadora suave', '5 min', 'Paso rápido sin inclinación, para subir la temperatura.', 'Walking_Treadmill/0.jpg', 'Cardio'),
    ...(first ? [{ ...first, id: 'aprox-' + first.id, name: 'Aproximación: ' + first.name, sets: 1, reps: '12', rest: 45, cue: 'Una serie con la mitad del peso que vas a usar, sin llegar al fallo.' }] : []),
  ]
  return [...w.map((x, k) => ({ ...x, k: 100 + k, warm: true })), ...list.map((x, k) => ({ ...x, k }))]
}
const LIVE = 'rep:live', HOLD = 'rep:hold'
const K = (x: WEx) => x.id + '#' + x.k
/** Segundos de un ejercicio por tiempo ("30-45 s" -> 45, "20 min" -> 1200). Null si va por reps. */
const secsOf = (reps: string) => { const n = Number(reps.match(/(\d+)(?!.*\d)/)?.[1] ?? 0); return /min/.test(reps) ? n * 60 : /\bs\b|seg/.test(reps) ? n : 0 }
function Hold({ id, secs, sides, n, done, onSet }: { id: string; secs: number; sides: number; n: number; done: number; onSet: () => void }) {
  const saved = useMemo(() => { try { const h = JSON.parse(localStorage.getItem(HOLD) || 'null'); return h?.id === id ? h : null } catch { return null } }, [id])
  const [endAt, setEndAt] = useState<number | null>(saved?.endAt ?? null); const [paused, setPaused] = useState<number>(saved?.left ?? secs); const [now, setNow] = useState(Date.now()); const [side, setSide] = useState<number>(saved?.side ?? 0)
  const run = endAt != null, left = run ? Math.max(0, Math.ceil((endAt - now) / 1000)) : paused
  useEffect(() => { try { localStorage.setItem(HOLD, JSON.stringify({ id, endAt, left: paused, side })) } catch { /* modo privado */ } }, [id, endAt, paused, side])
  useEffect(() => { if (!run) return; const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [run])
  useEffect(() => { if (run && left <= 0) { setEndAt(null); setPaused(secs); navigator.vibrate?.([300, 120, 300]); if (side + 1 < sides) setSide(side + 1); else { setSide(0); onSet() } } }, [left, run, secs, side, sides, onSet])
  const toggle = () => { if (run) { setPaused(left); setEndAt(null) } else { setNow(Date.now()); setEndAt(Date.now() + paused * 1000) } }
  const c = 2 * Math.PI * 54, mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0')
  const sideName = sides > 1 ? (side === 0 ? 'Lado izquierdo' : 'Lado derecho') : ''
  const fresh = !run && left === secs, len = secs >= 60 ? Math.round(secs / 60) + ' min' : secs + ' s'
  return <div className="grid justify-items-center gap-4">
    {sides > 1 && <div className="flex w-full gap-2">{['Izquierdo', 'Derecho'].map((l, k) => <span key={l} className={`flex-1 rounded-xl py-2 text-center text-sm font-semibold ${k === side ? 'bg-ember text-ink-900' : k < side ? 'bg-ember/20 text-ember' : 'bg-raise text-mut'}`}>{k < side ? '✓ ' : ''}{l}</span>)}</div>}
    {sides > 1 && side > 0 && fresh && <p role="status" className="rounded-xl bg-mint/15 px-3 py-2 text-sm font-medium text-mint">Cambia de lado y dale cuando estés listo</p>}
    <div className="relative grid place-items-center"><svg width="132" height="132" className="-rotate-90"><circle cx="66" cy="66" r="54" stroke="#17302c" strokeWidth="10" fill="none" /><circle cx="66" cy="66" r="54" stroke="#e2f53c" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / secs)} style={{ transition: 'stroke-dashoffset .25s linear' }} /></svg>
      <p className="absolute display text-4xl tabular-nums">{mm}:{ss}</p></div>
    <p className="text-sm text-mut">Serie {Math.min(done + 1, n)} de {n}{sideName && ' · ' + sideName}</p>
    <div className="flex w-full gap-2"><Btn className="flex-1" onClick={toggle}>{run ? 'Pausar' : !fresh ? 'Seguir' : sides > 1 ? `Empezar ${side === 0 ? 'izquierdo' : 'derecho'} · ${len}` : 'Empezar ' + len}</Btn>
      {!fresh && <Btn kind="soft" label="Reiniciar" onClick={() => { setEndAt(null); setPaused(secs) }}><Ico d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></Btn>}</div>
  </div>
}
/** Música: controla lo que ya suena en tu Spotify (no reproduce aquí). */
const SP_WHY: Record<string, string> = { premium: 'Spotify solo deja pausar y cambiar canción con Premium.', device: 'Abre Spotify en tu celular y pon algo a sonar primero.', auth: 'Se cerró la conexión con Spotify. Conéctalo otra vez.', net: 'Sin internet ahora mismo.' }
const Eq = () => <span className="eq flex h-4 items-end gap-[3px]" aria-hidden="true">{[0, 1, 2].map(k => <i key={k} className="block h-4 w-[3px] rounded-full bg-[#1ed760]" />)}</span>
function useSpCtl(active: boolean) {
  const sp = useSpotify(active); const [msg, setMsg] = useState(() => { const m = sessionStorage.getItem('rep:sp-msg'); sessionStorage.removeItem('rep:sp-msg'); return m ?? '' })
  const run = async (f: () => Promise<Res>, optimistic?: boolean) => { if (optimistic != null && sp.now) sp.setNow({ ...sp.now, on: optimistic }); const r = await f(); setMsg(r.ok ? '' : SP_WHY[r.why ?? 'net']); sp.refresh() }
  return { ...sp, msg, setMsg, run }
}
function MiniPlayer({ open, className = 'mt-3' }: { open: () => void; className?: string }) {
  const sp = useSpCtl(true); const n = sp.now
  if (!sp.linked || !n) return null
  return <div className={`${className} flex items-center gap-3 rounded-2xl border border-line bg-card p-2 pr-3`}>
    <button onClick={open} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="Abrir control de música">{n.art ? <img src={n.art} alt="" width={40} height={40} className="h-10 w-10 flex-none rounded-lg" /> : <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-raise"><Ico d={I.music} s={18} /></span>}
      <span className="min-w-0"><b className="block truncate text-sm">{n.title}</b><span className="block truncate text-xs text-mut">{n.artist}</span></span></button>
    {n.on && <Eq />}
    <button aria-label={n.on ? 'Pausar música' : 'Reproducir música'} onClick={() => sp.run(n.on ? pause : play, !n.on)} className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[#1ed760] text-black"><Ico d={n.on ? 'M8 5v14M16 5v14' : I.play} s={18} /></button>
    <button aria-label="Siguiente canción" onClick={() => sp.run(nextT)} className="grid h-10 w-8 flex-none place-items-center text-mut"><Ico d="M5 4l10 8-10 8zM19 5v14" s={18} /></button>
  </div>
}
function Music({ open, close }: { open: boolean; close: () => void }) {
  const sp = useSpCtl(open); const [cid, setCid] = useState(''); const [seen, setSeen] = useState(false); const [copied, setCopied] = useState(false)
  useEffect(() => { if (open) setSeen(true) }, [open])
  if (!seen) return null
  const n = sp.now, uri = redirectUri()
  return createPortal(<div inert={!open} className={'fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md p-3 transition-transform duration-300 ease-out ' + (open ? 'translate-y-0' : 'pointer-events-none translate-y-[110%]')}>
    <div className="glass max-h-[85dvh] overflow-y-auto overflow-x-hidden rounded-[28px] border border-line p-4 shadow-2xl">
      <div className="mb-3 flex items-center justify-between"><p className="display flex items-center gap-2 text-lg"><span className="text-[#1ed760]"><Ico d={I.music} s={20} /></span>Tu Spotify</p><button aria-label="Cerrar música" onClick={close} className="grid h-9 w-9 place-items-center rounded-xl bg-raise"><Ico d={I.x} s={18} /></button></div>
      {sp.linked ? <>
        {n ? <div className="flex items-center gap-3">{n.art ? <img src={n.art} alt="" width={72} height={72} className="h-18 w-18 flex-none rounded-2xl" /> : <span className="grid h-18 w-18 place-items-center rounded-2xl bg-raise"><Ico d={I.music} /></span>}
          <div className="min-w-0 flex-1"><b className="block truncate">{n.title}</b><p className="truncate text-sm text-mut">{n.artist}</p>{n.device && <p className="mt-1 flex items-center gap-2 truncate text-xs text-[#1ed760]">{n.on && <Eq />}En {n.device}</p>}</div></div>
          : <p className="rounded-2xl bg-raise p-3 text-sm text-mut">No hay nada sonando. Abre Spotify en tu celular, pon tu playlist y aquí la controlas.</p>}
        {n && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-raise"><div className="h-full rounded-full bg-[#1ed760]" style={{ width: `${Math.min(100, n.ms / n.dur * 100)}%` }} /></div>}
        <div className="mt-4 flex items-center justify-center gap-6">
          <button aria-label="Canción anterior" onClick={() => sp.run(prevT)} className="grid h-12 w-12 place-items-center rounded-full bg-raise"><Ico d="M19 4 9 12l10 8zM5 5v14" /></button>
          <motion.button whileTap={{ scale: .9 }} aria-label={n?.on ? 'Pausar' : 'Reproducir'} onClick={() => sp.run(n?.on ? pause : play, !n?.on)} className="grid h-16 w-16 place-items-center rounded-full bg-[#1ed760] text-black"><Ico d={n?.on ? 'M8 5v14M16 5v14' : I.play} s={28} /></motion.button>
          <button aria-label="Siguiente canción" onClick={() => sp.run(nextT)} className="grid h-12 w-12 place-items-center rounded-full bg-raise"><Ico d="M5 4l10 8-10 8zM19 5v14" /></button></div>
        <p role="status" className="mt-3 min-h-5 text-center text-xs text-mut">{sp.msg}</p>
        <div className="mt-1 flex justify-between text-xs"><a href="https://open.spotify.com" target="_blank" rel="noopener noreferrer" className="text-[#1ed760]">Abrir Spotify</a><button onClick={unlink} className="text-mut underline-offset-4 hover:underline">Desconectar</button></div>
      </> : <>
        <p className="text-sm text-mut">Pones tu música en Spotify como siempre y desde aquí la pausas o la cambias sin salir de Rep. Se conecta una sola vez:</p>
        <ol className="mt-3 grid gap-2 text-sm">
          <li className="flex gap-2"><b className="text-ember">1.</b><span className="min-w-0">Entra a <a className="text-[#1ed760] underline" href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener noreferrer">developer.spotify.com/dashboard</a> con tu cuenta y crea una app (es gratis). En API marca Web API.</span></li>
          <li className="flex gap-2"><b className="text-ember">2.</b><span className="min-w-0">En Redirect URI pega esto: <button onClick={() => { copy(uri).then(setCopied) }} className="mt-1 block w-full break-all rounded-lg bg-ink-900 px-2 py-1.5 text-left font-mono text-xs text-ink">{uri} <span className="text-ember">{copied ? '· copiado' : '· copiar'}</span></button></span></li>
          <li className="flex gap-2"><b className="text-ember">3.</b><span>Copia el Client ID de la app y pégalo aquí:</span></li></ol>
        <div className="mt-2 flex gap-2"><input value={cid || sp.cid} onChange={e => setCid(e.target.value)} placeholder="Client ID" autoCapitalize="off" autoCorrect="off" spellCheck={false} className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-ink-900 px-3 font-mono text-sm outline-none focus:border-ember" />
          <button onClick={() => { const v = (cid || sp.cid).trim(); if (/^[0-9a-f]{32}$/i.test(v)) { setClientId(v); connect() } else sp.setMsg('El Client ID tiene 32 letras y números. Cópialo otra vez de tu app de Spotify.') }} className="h-11 rounded-xl bg-[#1ed760] px-4 font-semibold text-black">Conectar</button></div>
        <p role="status" className="mt-2 text-xs text-mut">{sp.msg || 'Ver la canción funciona con cualquier cuenta. Pausar y cambiar canción necesita Spotify Premium.'}</p>
      </>}
    </div></div>, document.body)
}
function Workout({ close, custom }: { close: () => void; custom?: Session }) {
  const s = useStore(); const plan = s.routine.sessions[s.next % s.routine.sessions.length]; const base = custom ?? plan; const u = s.show ?? 'lb'
  const draft = useMemo(() => { try { return JSON.parse(localStorage.getItem(LIVE) || 'null') } catch { return null } }, [])
  const [exs, setExs] = useState<WEx[]>(() => draft?.exs ?? withWarm(base.ex))
  const [title, setTitle] = useState<string>(draft?.title ?? base.name); const [moved, setMoved] = useState<boolean>(draft?.moved ?? !!custom)
  const ses = { ...base, name: title, ex: exs }
  const [i, setI] = useState<number>(() => Math.min(draft?.i ?? 0, (draft?.exs?.length ?? 1) - 1)); const [t0] = useState<number>(draft?.t0 ?? Date.now()); const [swap, setSwap] = useState(false); const [body, setBody] = useState(false); const [mus, setMus] = useState<string[]>([])
  const [logs, setLogs] = useState<Record<string, (SetLog & { ok: boolean; m?: boolean })[]>>(draft?.logs ?? {})
  const [rest, setRest] = useState(0); const [end, setEnd] = useState<boolean>(draft?.end ?? false); const [music, setMusic] = useState(() => { const o = sessionStorage.getItem('rep:sp-open'); sessionStorage.removeItem('rep:sp-open'); return !!o })
  const e = exs[i], top = maxReps(e.reps), key = K(e)
  const rows = logs[key] ?? Array.from({ length: e.sets }, () => ({ w: s.weights[e.id] ?? 0, r: top ?? 0, ok: false }))
  const put = (j: number, p: Partial<SetLog & { ok: boolean }>) => setLogs({ ...logs, [key]: rows.map((r, k) => k === j ? { ...r, ...p, m: p.ok == null ? true : r.m } : k > j && !r.ok && !r.m && (p.w != null || p.r != null) ? { ...r, ...(p.w != null ? { w: p.w } : {}), ...(p.r != null ? { r: p.r } : {}) } : r) })
  const allOk = rows.every(r => r.ok)
  const addSet = () => setLogs({ ...logs, [key]: [...rows, { w: rows[rows.length - 1]?.w ?? 0, r: top ?? 0, ok: false }] })
  const delSet = () => { if (rows.length > e.sets && !rows[rows.length - 1].ok) setLogs({ ...logs, [key]: rows.slice(0, -1) }) }
  const started = (x: WEx) => !!logs[K(x)]?.some(r => r.ok)
  const ups = useMemo(() => exs.filter(x => !x.warm).map(x => { const L = logs[K(x)]; const m = maxReps(x.reps); return L && m && L.every(r => r.ok && r.r >= m) && L[0].w > 0 ? { x, w: +(L[0].w + x.inc).toFixed(1) } : null }).filter(Boolean) as { x: WEx; w: number }[], [logs, exs])
  const nSets = Object.values(logs).flat().filter(r => r.ok).length
  useEffect(() => { const nx = exs[i + 1]; if (nx?.img) ['0', '1'].forEach(f => { const im = new Image(); im.src = IMG + nx.img!.replace('/0.jpg', '/' + f + '.jpg') }) }, [i, exs])
  useEffect(() => { try { localStorage.setItem(LIVE, JSON.stringify({ exs, i, logs, title, moved, t0, end, custom: custom ?? null })) } catch { /* modo privado */ } }, [exs, i, logs, title, moved, t0, end, custom])
  const quit = () => { localStorage.removeItem(LIVE); localStorage.removeItem(HOLD); close() }
  const later = () => { if (i < exs.length - 1) setExs([...exs.slice(0, i), ...exs.slice(i + 1), { ...e, later: true }]) }
  const toMuscle = () => {
    const done = exs.filter(started); const fresh = buildFor(mus, s.profile, done.map(x => x.name)); const mk = Math.max(...exs.map(x => x.k)) + 1
    const cardio = done.some(x => /Caminadora/.test(x.name)); const add = fresh.ex.filter(x => !(cardio && /Caminadora/.test(x.name))).map((x, n) => ({ ...x, k: mk + n }))
    setExs([...done, ...add]); setI(done.length); setTitle(fresh.name); setMoved(true); setBody(false); setMus([])
  }
  const finish = () => {
    const d = today(); const day: Day = { sets: nSets, ups: ups.length, session: true, cardio: exs.some(x => /Caminadora/.test(x.name) && logs[K(x)]?.[0]?.ok) }
    set(st => {
      const weights = { ...st.weights }, log = { ...st.log }
      exs.forEach(x => { const L = logs[K(x)]; if (x.warm || !L?.some(r => r.ok)) return; const up = ups.find(v => v.x === x); weights[x.id] = up ? up.w : L[0].w; log[x.id] = [...(log[x.id] ?? []), { date: d, sets: L.filter(r => r.ok).map(({ w, r }) => ({ w, r })), up: !!up }] })
      return { weights, log, next: moved ? st.next : st.next + 1, done: [...st.done, { date: d, session: moved ? 'custom' : ses.id, min: Math.round((Date.now() - t0) / 60000) }] }
    })
    const st = get(); const had = st.missions[d] ?? []; const won = missionsFor(d).filter(m => !had.includes(m.id) && m.ok(st, day))
    set(x => ({ missions: { ...x.missions, [d]: [...had, ...won.map(m => m.id)] } }))
    gain(50 + ups.length * 20 + won.reduce((a, m) => a + m.xp, 0)); quit()
  }
  if (end) return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, ease: 'easeOut' }} className="relative flex min-h-dvh flex-col overflow-hidden p-6 pb-10"><Confetti />
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, -10, 10, 0] }} transition={{ ...spring, delay: .1 }} className="mt-10 grid h-28 w-28 place-items-center rounded-[32px] hero"><img src="/img/b-sets100.webp" alt="" width={88} height={88} className="trophy h-22 w-22" /></motion.div>
      <h1 className="display mt-6 text-5xl">{title}<br /><span className="text-ember">completada</span></h1>
      {moved && <p className="mt-3 text-mut">{plan.name} te queda para la próxima sesión.</p>}
      <div className="mt-6 grid grid-cols-3 gap-2">{[[Math.max(1, Math.round((Date.now() - t0) / 60000)), 'min'], [nSets, 'series'], [50 + ups.length * 20, 'XP']].map(([a, b]) => <div key={b} className="rounded-2xl bg-card p-3"><p className="display text-3xl"><Count v={+a} /></p><p className="text-xs text-mut">{b}</p></div>)}</div>
      <h2 className="display mt-8 text-xl">La próxima vez</h2>
      <div className="mt-3 grid gap-2">{ups.length ? ups.map((v, k) => <motion.div key={K(v.x)} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .15 + k * .05, duration: .2 }} className="flex items-center gap-3 rounded-2xl bg-card p-4"><span className="text-ember"><Ico d={I.up} /></span><div className="flex-1"><p className="font-medium">{v.x.name}</p><p className="text-sm text-mut">Hiciste todas las reps: sube a <b className="text-ink">{show(v.w, u)} {u}</b></p></div></motion.div>)
        : <p className="rounded-2xl bg-card p-4 text-mut">Mantén los mismos pesos. Cuando completes el máximo de reps en todas las series, te aviso para subir.</p>}</div>
      <Btn className="mt-auto" onClick={finish}>Guardar y cobrar XP</Btn>
    </motion.div>
  )
  const alts = altsFor(e, s.profile.gear, exs.map(x => x.name))
  const wStep = u === 'kg' ? (e.inc >= 5 ? 2 : 1) : e.inc
  return (
    <div className="flex min-h-dvh flex-col p-5 pb-8">
      <div className="flex items-center gap-3"><button aria-label="Salir" onClick={() => { if (!Object.values(logs).flat().some(r => r.ok) || window.confirm(t('¿Salir y borrar lo que llevas de esta sesión?'))) quit() }} className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-raise"><Ico d={I.x} /></button>
        <div className="flex h-2 flex-1 gap-1">{exs.map((x, k) => <div key={K(x)} className="flex-1 overflow-hidden rounded-full bg-raise"><motion.div className="h-full origin-left bg-gradient-to-r from-mint to-ember" initial={false} animate={{ scaleX: k < i ? 1 : k === i ? rows.filter(r => r.ok).length / rows.length : 0 }} transition={{ duration: .3, ease: 'easeOut' }} /></div>)}</div>
        <span className="text-sm tabular-nums text-mut">{i + 1}/{exs.length}</span>
        <button aria-label="Música" onClick={() => setMusic(true)} className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-raise text-[#1ed760]"><Ico d={I.music} /></button>
        <button aria-label="Cambiar de músculo" onClick={() => setBody(true)} className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-raise text-ember"><Ico d={I.body} /></button></div>
      <MiniPlayer open={() => setMusic(true)} />
      <AnimatePresence mode="wait" initial={false}><motion.div key={key} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .2, ease: 'easeOut' }} className="mt-5 flex-1">
        <div className="relative"><Demo ex={e} />
          {alts.length > 0 && <button onClick={() => setSwap(true)} className="glass absolute right-3 top-3 flex items-center gap-2 rounded-full px-3 py-2 text-sm"><Ico d={I.swap} s={16} />Cambiar</button>}
          {e.warm && <span className="glass absolute left-3 top-3 rounded-full px-3 py-2 text-xs text-mint">Calentamiento</span>}
          {e.later && <span className="glass absolute left-3 top-3 rounded-full px-3 py-2 text-xs text-ember">Lo dejaste para después</span>}
          <a href={ytUrl(e.name)} target="_blank" rel="noopener noreferrer" className="glass absolute bottom-3 right-3 flex items-center gap-2 rounded-full px-3 py-2 text-sm"><Ico d={I.play} s={14} />Ver video</a></div>
        <p className="mt-4 text-sm text-mut">{e.place}{e.rest ? ` · descanso ${e.rest} s` : ''}</p>
        <h1 className="display text-3xl">{e.name}</h1>
        <p className="mt-3 rounded-2xl border-l-4 border-mint bg-mint/5 px-4 py-3 text-[15px]">{e.cue}</p>
        {e.warm && <button onClick={() => setI(Math.max(0, exs.findIndex(x => !x.warm)))} className="mt-3 w-full rounded-2xl py-2 text-sm text-mut underline-offset-4 hover:underline">Saltar el calentamiento</button>}
        {!e.warm && i < exs.length - 1 && !started(e) && <button onClick={later} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 text-sm"><Ico d={I.clock} s={16} />Máquina ocupada: hacerlo al final</button>}
        {top ? <div className="mt-4 grid gap-2">
          <div className="grid grid-cols-[24px_1fr_1fr_48px] gap-2 px-1 text-xs text-mut"><span>#</span><button onClick={() => set(() => ({ show: u === 'kg' ? 'lb' : 'kg' }))} className="text-left text-ember" aria-label={`Pesos en ${u}, cambiar a ${u === 'kg' ? 'lb' : 'kg'}`}>{u} · cambiar a {u === 'kg' ? 'lb' : 'kg'}</button><span>reps · meta {e.reps}</span><span /></div>
          {rows.map((r, j) => <div key={j} className={`grid grid-cols-[24px_1fr_1fr_48px] items-center gap-2 transition-opacity ${r.ok ? 'opacity-60' : ''}`}>
            <b className="text-center">{j + 1}</b><Stepper v={show(r.w, u)} step={wStep} label={`peso en ${u}`} on={w => put(j, { w: toLbs(w, u) })} /><Stepper v={r.r} step={1} label="reps" on={x => put(j, { r: x })} />
            <motion.button whileTap={{ scale: .85 }} aria-label={`Marcar serie ${j + 1}`} aria-pressed={r.ok} onClick={() => { put(j, { ok: !r.ok }); if (!r.ok) { gain(5); if (e.rest && j < rows.length - 1) setRest(e.rest) } }} className={`grid h-12 w-12 place-items-center rounded-xl ${r.ok ? 'bg-ember text-ink-900' : 'bg-raise'}`}>
              <AnimatePresence>{r.ok && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: .15 }}><Ico d={I.check} /></motion.span>}</AnimatePresence></motion.button></div>)}
          <SetBtns n={rows.length} min={e.sets} add={addSet} del={delSet} />
        </div> : <div className="mt-4 rounded-3xl bg-card p-5"><p className="display text-5xl text-ember">{e.reps}</p><p className="text-mut">{rows.length > 1 ? `${rows.length} series` : 'Una sola vez'}</p>
          {secsOf(e.reps) > 0 && !rows.every(r => r.ok) && <div className="mt-4"><Hold key={key} id={key} secs={secsOf(e.reps)} sides={/por lado|cada lado/i.test(e.reps) ? 2 : 1} n={rows.length} done={rows.filter(r => r.ok).length} onSet={() => { const k = rows.findIndex(r => !r.ok); if (k < 0) return; gain(5); setLogs(L => { const cur = L[key] ?? rows; return { ...L, [key]: cur.map((r, j) => j === k ? { ...r, ok: true } : r) } }); if (e.rest && k < rows.length - 1) setRest(e.rest) }} /></div>}
          <Btn kind={rows[0].ok || secsOf(e.reps) > 0 ? 'soft' : 'main'} className="mt-4 w-full" onClick={() => { if (!rows[0].ok) gain(5 * rows.length); setLogs({ ...logs, [key]: rows.map(r => ({ ...r, ok: true })) }) }}>{rows[0].ok ? 'Hecho' : 'Marcar como hecho'}</Btn>{!rows[0].ok && <div className="mt-3"><SetBtns n={rows.length} min={e.sets} add={addSet} del={delSet} /></div>}</div>}
      </motion.div></AnimatePresence>
      <div className="mt-6 flex gap-3">{i > 0 && <Btn kind="soft" label="Ejercicio anterior" onClick={() => setI(i - 1)}><Ico d={I.back} /></Btn>}
        <Btn kind={allOk ? 'main' : 'soft'} className="flex-1" onClick={() => i < exs.length - 1 ? setI(i + 1) : setEnd(true)}>{i < exs.length - 1 ? (allOk ? 'Siguiente ejercicio' : 'Saltar ejercicio') : 'Terminar'}</Btn></div>
      <AnimatePresence>{rest > 0 && <Rest secs={rest} onDone={() => setRest(0)} />}</AnimatePresence>
      <Music open={music} close={() => setMusic(false)} />
      <Sheet open={swap} close={() => setSwap(false)} title="Cambiar por otro ejercicio">
        <p className="-mt-1 mb-3 text-sm text-mut">Trabajan lo mismo y no están en tu sesión de hoy.</p>
        <div className="grid gap-2">{alts.map(a => <button key={a.id} onClick={() => { setExs(exs.map((x, k) => k === i ? { ...a, sets: x.sets, reps: x.reps, rest: x.rest, k: x.k, later: x.later } : x)); setSwap(false) }} className="flex items-center gap-3 rounded-2xl bg-raise p-3 text-left"><Thumb ex={a} /><span><b className="block font-medium">{a.name}</b><span className="text-sm text-mut">{a.place}</span></span></button>)}</div></Sheet>
      <Sheet open={body} close={() => setBody(false)} title="¿Qué músculo trabajas ahora?">
        <Body value={mus} onChange={setMus} off={s.profile.skip} />
        <Btn className="mt-4 w-full" onClick={() => mus.length && toMuscle()}>{mus.length ? `Cambiar a ${mus.map(g => GROUPS[g]).join(' y ')}` : 'Elige al menos uno'}</Btn>
        <p className="mt-2 text-center text-xs text-mut">Lo que ya hiciste se guarda. {plan.name} te queda para la próxima.</p></Sheet>
    </div>
  )
}

/* ---------- Retos ---------- */
function Challenges() {
  const s = useStore(); const lv = level(s.xp)
  const wkStart = monday()
  const myWeek = Object.entries(s.xpDay).filter(([d]) => d >= wkStart.toLocaleDateString('en-CA')).reduce((a, [, n]) => a + n, 0)
  const board = league(myWeek)
  return (
    <div className="grid gap-4">
      <h1 className="display text-5xl">Retos</h1>
      <div className="relative overflow-hidden rounded-[28px] bg-ember p-5 text-ink-900"><motion.div animate={{ rotate: 360 }} transition={{ repeat: 0, duration: 18, ease: 'linear' }} className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[18px] border-ink-900/10" />
        <p className="text-sm font-semibold">Nivel {lv.n}</p><p className="display text-4xl">{lv.name}</p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-ink-900/15"><motion.div className="h-full rounded-full bg-ink-900" initial={{ width: 0 }} animate={{ width: `${lv.pct * 100}%` }} transition={{ duration: 1 }} /></div>
        <p className="mt-2 text-sm font-medium">{s.xp} / {lv.to} XP</p></div>
      <section className="rounded-[28px] border border-line bg-card p-5"><div className="flex items-baseline justify-between"><p className="display text-lg">Liga semanal</p><p className="text-xs text-mut">Rivales de ejemplo</p></div>
        <ol className="mt-3 grid gap-2">{board.map((r, k) => <motion.li layout key={r.n} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * .05 }} className={`flex items-center gap-3 rounded-2xl p-3 ${r.me ? 'border border-ember bg-ember/10' : 'bg-raise'}`}>
          <span className={`display grid h-8 w-8 place-items-center rounded-full ${k === 0 ? 'bg-ember text-ink-900' : 'bg-ink-900'}`}>{k + 1}</span>{r.me && <Avatar size={32} />}<span className="flex-1 font-medium">{r.n}</span><span className="tabular-nums text-mut">{r.xp} XP</span></motion.li>)}</ol></section>
      <section className="rounded-[28px] border border-line bg-card p-5"><p className="display text-lg">Medallas</p>
        <div className="mt-3 grid grid-cols-3 gap-3">{BADGES.map((b, k) => { const on = s.badges.includes(b.id); return <motion.div key={b.id} initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: k * .05 }} className="grid justify-items-center gap-2 text-center">
          <motion.div whileTap={{ rotate: 12, scale: 1.08 }} className={`grid h-20 w-20 place-items-center rounded-3xl ${on ? 'hero-soft' : 'bg-raise'}`}><img src={'/img/' + b.img + '.webp'} alt="" width={64} height={64} loading="lazy" className={`h-16 w-16 ${on ? 'trophy' : 'trophy-off'}`} /></motion.div>
          <p className={`text-xs font-medium ${on ? '' : 'text-mut'}`}>{b.t}</p><p className="-mt-1.5 text-[11px] leading-tight text-mut">{b.d}</p></motion.div> })}</div></section>
    </div>
  )
}

/* ---------- Progreso ---------- */
function Progress() {
  const s = useStore()
  const ids = Object.keys(s.log).filter(k => s.log[k].some(e => e.sets[0]?.w > 0))
  const names = Object.fromEntries(s.routine.sessions.flatMap(x => x.ex).map(e => [e.id, e.name]))
  const week = Array.from({ length: 7 }, (_, k) => { const d = monday(); d.setDate(d.getDate() + k); const key = d.toLocaleDateString('en-CA'); return { l: (en ? 'MTWTFSS' : 'LMMJVSD')[k], on: s.done.some(x => x.date === key), now: key === today(), later: key > today() } })
  const sets = Object.values(s.log).flat().reduce((a, e) => a + e.sets.length, 0)
  return (
    <div className="grid gap-4">
      <h1 className="display text-5xl">Progreso</h1>
      <div className="grid grid-cols-3 gap-2">{[[s.done.length, 'sesiones'], [sets, 'series'], [streak(s.done), 'racha']].map(([a, b]) => <div key={b} className="rounded-2xl border border-line bg-card p-3"><p className="display text-3xl"><Count v={+a} /></p><p className="text-xs text-mut">{b}</p></div>)}</div>
      <div className="rounded-[28px] border border-line bg-card p-5"><p className="text-sm text-mut">Esta semana</p>
        <div className="mt-3 flex justify-between">{week.map((d, k) => <div key={k} className="grid justify-items-center gap-2"><motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, delay: k * .05 }} className={`grid h-10 w-10 place-items-center rounded-full ${d.on ? 'bg-ember text-ink-900' : d.later ? 'border border-dashed border-line' : 'bg-raise text-mut'} ${d.now ? 'ring-2 ring-mint ring-offset-2 ring-offset-card' : ''}`}>{d.on ? <Ico d={I.check} s={18} /> : ''}</motion.div><span className={`text-xs ${d.now ? 'font-semibold text-ink' : 'text-mut'}`}>{d.l}</span></div>)}</div></div>
      <p className="display text-xl">Tus pesos</p>
      {ids.length ? <div className="grid gap-2">{ids.map(id => { const L = s.log[id], w = L.map(e => e.sets[0].w), mx = Math.max(...w), first = w[0], last = w[w.length - 1]
        return <div key={id} className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4"><div className="flex-1"><p className="font-medium">{names[id] ?? id}</p><p className="text-sm text-mut">{show(last, s.show)} {s.show ?? 'lb'}{last > first && <span className="text-ember"> · +{+(show(last, s.show) - show(first, s.show)).toFixed(1)} {s.show ?? 'lb'}</span>}</p></div>
          <div className="flex h-10 items-end gap-1">{w.slice(-8).map((v, k, a) => <motion.i key={k} initial={{ height: 0 }} animate={{ height: `${Math.max(15, v / mx * 100)}%` }} transition={{ delay: k * .05 }} className={`w-2 rounded-full ${k === a.length - 1 ? 'bg-ember' : 'bg-raise'}`} />)}</div></div> })}</div>
        : <p className="rounded-2xl border border-line bg-card p-5 text-mut">Cuando registres tu primera sesión, aquí ves cómo suben tus pesos.</p>}
    </div>
  )
}

/* ---------- Perfil ---------- */
function Me() {
  const s = useStore(); const p = s.profile; const [pick, setPick] = useState(false); const [json, setJson] = useState(false); const [txt, setTxt] = useState(''); const [msg, setMsg] = useState('')
  const out = JSON.stringify({ perfil: p, rutina: s.routine.sessions.map(x => ({ sesion: x.name, enfoque: x.focus, ejercicios: x.ex.map(e => `${e.name} ${e.sets}x${e.reps}`) })) }, null, 2)
  const imc = p.weight && p.height ? (p.weight / (p.height / 100) ** 2).toFixed(1) : null
  const load = () => { try { const j = JSON.parse(txt); const np: Profile = { ...p, ...(j.perfil ?? j) }; set(() => ({ profile: np, routine: build(np), next: 0 })); setMsg('Perfil cargado y rutina rehecha.') } catch { setMsg('Ese texto no es un JSON válido. Revisa que empiece con { y termine con }.') } }
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-4"><button aria-label="Cambiar tu muñequito" onClick={() => setPick(true)} className="relative"><Avatar size={80} /><span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-ember text-ink-900"><Ico d={I.swap} s={14} /></span></button><div><h1 className="display text-3xl">{p.name || 'Tu perfil'}</h1><p className="text-mut">{level(s.xp).name} · {s.routine.name}</p></div></div>
      <div className="grid grid-cols-2 gap-2">{[['Objetivo', { grasa: 'Bajar grasa', musculo: 'Músculo', fuerza: 'Fuerza' }[p.goal]], ['Días', `${p.days} por semana`], ['Sesión', `${p.minutes} min`], ['Peso', p.weight ? `${p.weight} kg` : '—'], ['Estatura', p.height ? `${p.height} cm` : '—'], ['IMC', imc ?? '—'], ['Prioridad', p.focus.map(f => GROUPS[f]).join(', ') || '—'], ['No entrena', p.skip.map(f => GROUPS[f]).join(', ') || '—']].map(([a, b]) => <div key={a} className="rounded-2xl border border-line bg-card p-3"><p className="text-xs text-mut">{a}</p><p className="font-medium">{b}</p></div>)}</div>
      <Lang />
      <Btn kind="soft" onClick={() => set(() => ({ ready: false }))}>Editar perfil y rehacer rutina</Btn>
      <Btn kind="soft" onClick={() => set(() => ({ show: s.show === 'kg' ? 'lb' : 'kg' }))}>Pesos en {s.show ?? 'lb'} · cambiar a {s.show === 'kg' ? 'lb' : 'kg'}</Btn>
      <Btn kind="soft" onClick={() => setJson(true)}>Ver o cargar perfil en JSON</Btn>
      <Btn kind="ghost" onClick={() => { if (window.confirm(t('¿Borrar tu historial, XP y medallas?'))) reset() }}>Borrar mis datos</Btn>
      <Sheet open={pick} close={() => setPick(false)} title="Elige tu muñequito">
        <div className="grid grid-cols-4 gap-2">{AVATARS.map(([id, l]) => <button key={id} onClick={() => { set(() => ({ avatar: id })); setPick(false) }} aria-pressed={(s.avatar ?? 'a-pesas') === id} className={`grid justify-items-center gap-1 rounded-2xl p-2 ${(s.avatar ?? 'a-pesas') === id ? 'hero-soft ring-2 ring-ember' : 'bg-raise'}`}><img src={'/img/' + id + '.webp'} alt="" width={56} height={56} className="trophy h-14 w-14" /><span className="text-[11px] text-mut">{l}</span></button>)}</div></Sheet>
      <Sheet open={json} close={() => { setJson(false); setMsg('') }} title="Tu perfil en JSON">
        <pre className="max-h-48 overflow-auto rounded-2xl bg-ink-900 p-3 text-xs text-mut">{out}</pre>
        <Btn kind="soft" className="mt-2 w-full" onClick={() => { copy(out).then(ok => setMsg(ok ? 'Copiado.' : 'El navegador no dejó copiar. Selecciona el texto y cópialo.')) }}><span className="flex items-center justify-center gap-2"><Ico d={I.copy} s={18} />Copiar</span></Btn>
        <label className="mt-4 block text-sm text-mut" htmlFor="pj">Pega un perfil para cargarlo</label>
        <textarea id="pj" value={txt} onChange={e => setTxt(e.target.value)} rows={4} placeholder='{"perfil": {"name": "Ana", "days": 4, "minutes": 60, "goal": "musculo"}}' className="mt-2 w-full rounded-2xl border border-line bg-ink-900 p-3 text-sm outline-none focus:border-ember" />
        <Btn className="mt-2 w-full" onClick={load}>Cargar perfil</Btn>{msg && <p className="mt-2 text-sm text-ember" role="status">{msg}</p>}</Sheet>
    </div>
  )
}

/* ---------- Guía: cuerpo 3D, semana y calorías ---------- */
const Body3D = lazy(() => import('./Body3D'))
/* Si el 3D falla (navegador sin WebGL), queda el cuerpo plano y el resto de la app sigue. */
class Safe extends Component<{ onError: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.bad ? null : this.props.children }
}
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } })()
const GEAR = [['g', 'Gimnasio'], ['d', 'Mancuernas'], ['c', 'En casa']] as const
const ABOUT: Record<string, string> = { pecho: 'Pectoral mayor y menor. Empujar hacia el frente.', espalda: 'Dorsales, trapecio y lumbares. Jalar y remar.', hombro: 'Deltoides frontal, lateral y posterior.', biceps: 'Bíceps y braquial. Doblar el codo.', triceps: 'Las tres cabezas del tríceps. Estirar el codo.', core: 'Recto abdominal y oblicuos. Protege la espalda.', pierna: 'Glúteos, cuádriceps, isquios y pantorrillas.' }
function Seg<T extends string>({ value, set, opts, id }: { value: T; set: (v: T) => void; opts: readonly (readonly [T, string])[]; id: string }) {
  return <div className="flex rounded-full bg-raise p-1 text-sm">{opts.map(([k, l]) => <button key={k} onClick={() => set(k)} aria-pressed={value === k} className={'relative flex-1 rounded-full px-3 py-2 font-medium ' + (value === k ? 'text-ink-900' : 'text-mut')}>
    {value === k && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-ember" transition={spring} />}<span className="relative">{l}</span></button>)}</div>
}
function Muscles({ start }: { start: (c?: Session) => void }) {
  const s = useStore(); const p = s.profile
  const [g, setG] = useState<string | null>(null); const [hover, setHover] = useState<string | null>(null); const [view, setView] = useState<'front' | 'side' | 'back'>('front'); const [gear, setGear] = useState<'g' | 'd' | 'c'>(p.gear); const [open, setOpen] = useState<string | null>(null); const [flat, setFlat] = useState(!webgl)
  const list = g ? LIB.filter(l => l.m === g && l.q.includes(gear)) : []
  const needs = [...new Set(list.map(l => l.r[1]))]
  const choose = (x: string) => { setG(x); setOpen(null); requestAnimationFrame(() => document.getElementById('mus-info')?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  const map2d = <div className="relative px-4 pb-6 pt-16"><Body value={g ? [g] : []} onChange={v => { const x = v.find(k => k !== g); if (x) choose(x) }} /></div>
  return <>
    <section className="relative overflow-hidden rounded-[28px] border border-line bg-card">
      <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_45%,color-mix(in_oklab,#3fe0c0_14%,transparent),transparent_72%),radial-gradient(80%_45%_at_100%_0%,color-mix(in_oklab,#e2f53c_16%,transparent),transparent_65%)]" />
      {!flat ? <Safe onError={() => setFlat(true)}><Suspense fallback={<div className="grid h-[460px] place-items-center"><motion.span animate={{ opacity: [.4, 1, .4] }} transition={{ repeat: Infinity, duration: 1.4 }} className="text-sm text-mut">Cargando cuerpo 3D…</motion.span></div>}>
        <div className="relative"><Body3D value={g} view={view} onPick={choose} onHover={setHover} /></div></Suspense></Safe> : map2d}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
        <AnimatePresence mode="wait"><motion.p key={hover ?? g ?? 'hint'} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: .16 }}
          className={'rounded-full px-3 py-1.5 text-sm font-semibold ' + (hover ?? g ? 'bg-ember text-ink-900' : 'glass border border-line text-ink')}>{hover ?? g ? GROUPS[(hover ?? g)!] : 'Toca un músculo'}</motion.p></AnimatePresence>
        {!flat && <span className="glass rounded-full border border-line px-3 py-1.5 text-xs text-mut">Arrastra para girar</span>}</div>
      {!flat && <div className="absolute inset-x-0 bottom-4 flex justify-center"><div className="glass w-64 rounded-full border border-line"><Seg id="bview" value={view} set={setView} opts={[['front', 'De frente'], ['side', 'De lado'], ['back', 'De espalda']]} /></div></div>}
    </section>
    <div className="flex flex-wrap justify-center gap-2">{Object.keys(GROUPS).map(k => <button key={k} onClick={() => choose(k)} aria-pressed={g === k} className={'rounded-full border px-3 py-1.5 text-sm ' + (g === k ? 'border-ember bg-ember text-ink-900' : 'border-line text-ink')}>{GROUPS[k]}</button>)}</div>
    <AnimatePresence mode="wait">{g && <motion.section id="mus-info" key={g} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22 }} className="scroll-mt-4 overflow-hidden rounded-[28px] border border-line bg-card">
      <div className="hero-soft p-5"><p className="display text-3xl">{GROUPS[g]}</p><p className="mt-1 text-sm text-mut">{ABOUT[g]}</p>
        {p.skip.includes(g) && <p className="mt-2 text-xs text-ember">Tu rutina no entrena este músculo, pero aquí lo tienes.</p>}
        <div className="mt-4"><Seg id="bgear" value={gear} set={setGear} opts={GEAR} /></div></div>
      <div className="border-t border-line px-5 py-4"><p className="text-xs font-semibold uppercase tracking-wider text-mut">Lo que necesitas</p>
        <div className="mt-2 flex flex-wrap gap-2">{needs.length ? needs.map(n => <span key={n} className="rounded-full bg-raise px-3 py-1 text-sm">{n}</span>) : <span className="text-sm text-mut">Nada para este equipo. Prueba otro.</span>}</div></div>
      <ul>{list.map((l, i) => { const e = { id: l.r[0], name: l.r[0], place: l.r[1], sets: l.r[2], reps: l.r[3], rest: l.r[4], cue: l.r[5], img: l.r[6], inc: 0 }, o = open === e.id
        return <motion.li key={e.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: i * .03 }} className="border-t border-line">
          <button onClick={() => setOpen(o ? null : e.id)} aria-expanded={o} className="flex w-full items-center gap-3 px-5 py-3 text-left"><Thumb ex={e} /><span className="flex-1"><span className="block font-medium leading-tight">{e.name}</span><span className="text-sm text-mut">{e.sets} × {e.reps} · {e.place}</span></span><motion.span animate={{ rotate: o ? 45 : 0 }} className="text-mut"><Ico d={I.plus} s={18} /></motion.span></button>
          <AnimatePresence>{o && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-5"><div className="pb-4"><Demo ex={e} /><p className="mt-3 text-sm">{e.cue}</p>
            <a href={ytUrl(e.name)} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-ember">Ver video</a></div></motion.div>}</AnimatePresence></motion.li> })}</ul>
      {list.length > 0 && <div className="border-t border-line p-4"><Btn className="w-full" onClick={() => start(buildFor([g], { ...p, gear }))}>{`Entrenar ${GROUPS[g]}`}</Btn></div>}
    </motion.section>}</AnimatePresence>
  </>
}
const WEEK = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const DAYS_AT: Record<number, number[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }
function Week() {
  const s = useStore(); const p = s.profile
  const [days, setDays] = useState(Math.min(Math.max(p.days, 2), 6)); const [gear, setGear] = useState<'g' | 'd' | 'c'>(p.gear); const [goal, setGoal] = useState<Profile['goal']>(p.goal); const [open, setOpen] = useState<number | null>(null); const [msg, setMsg] = useState('')
  const np: Profile = { ...p, days, gear, goal }; const plan = useMemo(() => build(np), [p, days, gear, goal])
  const at = DAYS_AT[days]
  const text = () => [t(plan.name), ...WEEK.map((d, i) => { const x = plan.sessions[at.indexOf(i)]; return `${t(d)}: ${x ? `${t(x.focus)}\n` + x.ex.map(e => `  - ${t(e.name)} ${e.sets}x${t(e.reps)}`).join('\n') : t('Descanso')}` })].join('\n')
  const use = () => { if (window.confirm(t('¿Cambiar tu rutina por este plan? Tu historial y tus medallas se quedan.'))) { set(() => ({ profile: np, routine: plan, next: 0 })); setMsg('Listo, es tu nueva rutina.') } }
  return <>
    <section className="grid gap-4 rounded-[28px] border border-line bg-card p-5"><p className="display text-lg">Arma tu semana</p>
      <div><p className="mb-2 text-sm text-mut">Días de entreno</p><div className="grid grid-cols-5 gap-2">{[2, 3, 4, 5, 6].map(n => <motion.button whileTap={{ scale: .92 }} key={n} onClick={() => { setDays(n); setOpen(null) }} aria-pressed={days === n} className={'display h-12 rounded-xl text-xl ' + (days === n ? 'bg-ember text-ink-900' : 'bg-raise')}>{n}</motion.button>)}</div></div>
      <div><p className="mb-2 text-sm text-mut">Equipo</p><Seg id="wgear" value={gear} set={setGear} opts={GEAR} /></div>
      <div><p className="mb-2 text-sm text-mut">Objetivo</p><Seg id="wgoal" value={goal} set={setGoal} opts={[['grasa', 'Bajar grasa'], ['musculo', 'Músculo'], ['fuerza', 'Fuerza']]} /></div></section>
    <section className="overflow-hidden rounded-[28px] border border-line bg-card"><ul>{WEEK.map((d, i) => { const k = at.indexOf(i), x = plan.sessions[k], o = open === i
      return <li key={d} className={i ? 'border-t border-line' : ''}>
        <button disabled={!x} onClick={() => setOpen(o ? null : i)} aria-expanded={x ? o : undefined} className="flex w-full items-center gap-3 px-5 py-3.5 text-left">
          <span className={'display grid h-10 w-10 flex-none place-items-center rounded-xl text-sm ' + (x ? 'bg-ember text-ink-900' : 'bg-raise text-mut')}>{t(d).slice(0, 3)}</span>
          <span className="flex-1"><span className={'block font-medium ' + (x ? '' : 'text-mut')}>{x ? x.focus : 'Descanso'}</span>{x && <span className="text-sm text-mut">{x.ex.length} ejercicios</span>}</span>
          {x && <motion.span animate={{ rotate: o ? 45 : 0 }} className="text-mut"><Ico d={I.plus} s={18} /></motion.span>}</button>
        <AnimatePresence>{x && o && <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-5">{x.ex.map((e, j) => <li key={e.id + j} className="flex items-center gap-3 py-2 last:pb-4"><Thumb ex={e} /><span className="flex-1"><span className="block text-sm font-medium leading-tight">{e.name}</span><span className="text-sm text-mut">{e.sets} × {e.reps}</span></span></li>)}</motion.ul>}</AnimatePresence></li> })}</ul></section>
    <div className="grid grid-cols-2 gap-2"><Btn kind="soft" onClick={() => copy(text()).then(ok => setMsg(ok ? 'Plan copiado.' : 'El navegador no dejó copiar. Selecciona el texto y cópialo.'))}>Copiar plan</Btn><Btn onClick={use}>Usar como mi rutina</Btn></div>
    {msg && <p className="text-center text-sm text-ember" role="status">{msg}</p>}
  </>
}
const ACT = [[1.2, 'Nada'], [1.375, '1-3 días'], [1.55, '3-5 días'], [1.725, '6-7 días']] as const
function Kcal() {
  const s = useStore(); const p = s.profile
  const [us, setUs] = useState<'m' | 'us'>(s.show === 'lb' ? 'us' : 'm'); const [sex, setSex] = useState<'h' | 'm'>('h'); const [age, setAge] = useState(p.age || 21); const [kg, setKg] = useState(p.weight || 70); const [cm, setCm] = useState(p.height || 172)
  const [act, setAct] = useState(p.days >= 6 ? 3 : p.days >= 3 ? 2 : 1); const [goal, setGoal] = useState<'bajar' | 'igual' | 'subir'>(p.goal === 'grasa' ? 'bajar' : p.goal === 'musculo' ? 'subir' : 'igual')
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (sex === 'h' ? 5 : -161), keep = Math.round(bmr * ACT[act][0] / 10) * 10
  const kcal = Math.round(keep * { bajar: .8, igual: 1, subir: 1.1 }[goal] / 10) * 10
  const prot = Math.round(kg * (goal === 'bajar' ? 2.2 : 2)), fat = Math.round(kcal * .25 / 9), carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4))
  const macros = [['Proteína', prot, prot * 4, 'bg-ember'], ['Carbohidratos', carb, carb * 4, 'bg-mint'], ['Grasa', fat, fat * 9, 'bg-[#8fb0a9]']] as const
  const w = us === 'us' ? Math.round(kg * KG) : kg, h = us === 'us' ? Math.round(cm / 2.54) : cm
  return <>
    <section className="relative overflow-hidden rounded-[28px] border border-line bg-card p-5"><div className="hero absolute inset-0 opacity-80" />
      <div className="relative"><p className="text-sm text-white/80">Para tu objetivo, come al día</p>
        <p className="display mt-2 text-7xl text-ember"><Count v={kcal} /></p><p className="display text-xl">kcal</p>
        <p className="mt-2 text-sm text-white/80">Mantener tu peso: {keep} kcal</p>
        <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-black/30">{macros.map(([l, , k, c]) => <motion.span key={l} animate={{ width: `${Math.round(k / Math.max(kcal, 1) * 100)}%` }} transition={spring} className={c} />)}</div>
        <div className="mt-3 grid grid-cols-3 gap-2">{macros.map(([l, g, , c]) => <div key={l} className="rounded-2xl bg-black/25 p-3"><span className={'mb-2 block h-1.5 w-6 rounded-full ' + c} /><p className="display text-2xl">{g}<span className="ml-0.5 font-sans text-sm font-semibold normal-case">g</span></p><p className="text-xs text-white/80">{l}</p></div>)}</div></div></section>
    <section className="grid gap-4 rounded-[28px] border border-line bg-card p-5">
      <div className="grid grid-cols-2 gap-2"><Seg id="ksex" value={sex} set={setSex} opts={[['h', 'Hombre'], ['m', 'Mujer']]} /><Seg id="kunit" value={us} set={setUs} opts={[['m', 'kg · cm'], ['us', 'lb · in']]} /></div>
      <div className="grid gap-2">{([['Edad', age, 1, setAge, 'años'], ['Peso', w, 1, (n: number) => setKg(us === 'us' ? +(n / KG).toFixed(1) : n), us === 'us' ? 'lb' : 'kg'], ['Estatura', h, 1, (n: number) => setCm(us === 'us' ? Math.round(n * 2.54) : n), us === 'us' ? 'in' : 'cm']] as const).map(([l, v, st, on, u]) =>
        <div key={l} className="flex items-center gap-3"><span className="w-20 text-sm text-mut">{l}</span><Stepper v={v} on={on} step={st} label={l} /><span className="w-10 text-sm text-mut">{u}</span></div>)}</div>
      <div><p className="mb-2 text-sm text-mut">¿Cuántos días entrenas por semana?</p><div className="grid grid-cols-4 gap-2">{ACT.map(([, l], i) => <button key={l} onClick={() => setAct(i)} aria-pressed={act === i} className={'h-11 rounded-xl text-sm font-medium ' + (act === i ? 'bg-ember text-ink-900' : 'bg-raise')}>{l}</button>)}</div></div>
      <div><p className="mb-2 text-sm text-mut">Objetivo</p><Seg id="kgoal" value={goal} set={setGoal} opts={[['bajar', 'Bajar grasa'], ['igual', 'Mantener'], ['subir', 'Ganar músculo']]} /></div>
      <p className="text-xs text-mut">Fórmula Mifflin-St Jeor. Es un punto de partida: si en 2 o 3 semanas tu peso no va hacia tu objetivo, ajusta 100 a 200 kcal. No reemplaza a un nutricionista.</p></section>
  </>
}
function Guide({ start }: { start: (c?: Session) => void }) {
  const [seg, setSeg] = useState<'cuerpo' | 'semana' | 'comida'>('cuerpo')
  return <div className="grid gap-4">
    <div><p className="text-mut">Guía gratis, a tu medida</p><h1 className="display mt-2 text-5xl">{{ cuerpo: <>Toca un<br /><span className="text-ember">músculo</span></>, semana: <>Tu plan<br /><span className="text-ember">semanal</span></>, comida: <>Cuánto<br /><span className="text-ember">comer</span></> }[seg]}</h1></div>
    <Seg id="gseg" value={seg} set={setSeg} opts={[['cuerpo', 'Músculos'], ['semana', 'Semana'], ['comida', 'Calorías']]} />
    <AnimatePresence mode="wait"><motion.div key={seg} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }} className="grid gap-4">
      {seg === 'cuerpo' ? <Muscles start={start} /> : seg === 'semana' ? <Week /> : <Kcal />}</motion.div></AnimatePresence>
  </div>
}

export default function App() {
  useEffect(() => { finishLogin().then(r => { if (r) { sessionStorage.setItem('rep:sp-open', '1'); if (r !== 'ok') sessionStorage.setItem('rep:sp-msg', r); window.dispatchEvent(new Event('rep:sp')) } }) }, [])
  const s = useStore(); const [tab, setTab] = useState<'hoy' | 'guia' | 'retos' | 'progreso' | 'perfil'>('hoy'); const [live, setLive] = useState<false | { c?: Session }>(() => { try { const d = JSON.parse(localStorage.getItem('rep:live') || 'null'); return d ? { c: d.custom ?? undefined } : false } catch { return false } }); const [stretch, setStretch] = useState(false)
  const [music, setMusic] = useState(() => { if (localStorage.getItem('rep:live')) return false; const o = sessionStorage.getItem('rep:sp-open'); sessionStorage.removeItem('rep:sp-open'); return !!o })
  useEffect(() => { const f = () => { if (!localStorage.getItem('rep:live')) { sessionStorage.removeItem('rep:sp-open'); setMusic(true) } }; addEventListener('rep:sp', f); return () => removeEventListener('rep:sp', f) }, [])
  const shell = (c: ReactNode) => <MotionConfig reducedMotion="user"><XpFloat /><Rewards />{c}</MotionConfig>
  if (!s.ready) return <MotionConfig reducedMotion="user"><div className="mx-auto max-w-md"><Setup /></div></MotionConfig>
  if (live) return shell(<div className="mx-auto max-w-md"><Workout custom={live.c} close={() => setLive(false)} /></div>)
  if (stretch) { const N = s.routine.sessions.length; return shell(<div className="mx-auto max-w-md"><Stretch list={stretchFor(s.routine.sessions[s.next % N].ex)} close={() => setStretch(false)} /></div>) }
  const tabs = [['hoy', 'Hoy', I.home], ['guia', 'Cuerpo', I.body], ['retos', 'Retos', I.trophy], ['progreso', 'Progreso', I.chart], ['perfil', 'Perfil', I.user]] as const
  return shell(
    <div className="mx-auto min-h-dvh max-w-md px-5 pb-32 pt-[max(24px,env(safe-area-inset-top))]">
      <MiniPlayer className="mb-4" open={() => setMusic(true)} />
      <AnimatePresence mode="wait"><motion.main key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22 }}>
        {tab === 'hoy' ? <Today start={c => setLive({ c })} stretch={() => setStretch(true)} /> : tab === 'guia' ? <Guide start={c => setLive({ c })} /> : tab === 'retos' ? <Challenges /> : tab === 'progreso' ? <Progress /> : <Me />}</motion.main></AnimatePresence>
      <nav className="glass fixed inset-x-3 bottom-3 z-40 mx-auto grid max-w-md grid-cols-6 rounded-[26px] border border-line px-1.5 pb-[max(8px,env(safe-area-inset-bottom))] pt-2">
        {tabs.map(([k, l, d]) => <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? 'page' : undefined} className={`relative grid justify-items-center gap-1 rounded-2xl py-2 ${en ? 'text-[10px]' : 'text-[11px]'} ${tab === k ? 'text-ink-900' : 'text-mut'}`}>
          {tab === k && <motion.span layoutId="pill" transition={spring} className="absolute inset-0 rounded-2xl bg-ember" />}<span className="relative"><Ico d={d} /></span><span className="relative font-medium">{l}</span></button>)}
        <button onClick={() => setMusic(true)} aria-label="Música" className="relative grid justify-items-center gap-1 rounded-2xl py-2 text-[11px] text-[#1ed760]"><Ico d={I.music} /><span className="font-medium">Música</span></button>
      </nav>
      <Music open={music} close={() => setMusic(false)} />
    </div>
  )
}
