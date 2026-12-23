import { useState } from 'react'
import { motion } from 'motion/react'
import { GROUPS } from './data'

/* Cuerpo para tocar el músculo que quieres trabajar. Se dibuja el lado izquierdo y se refleja. */
type Part = { g: string | null; d: string }
const FRONT: Part[] = [
  { g: 'hombro', d: 'M80 74 C68 70 54 76 52 92 C51 100 56 104 62 100 C68 94 76 88 82 84 Z' },
  { g: 'pecho', d: 'M99 80 C90 74 78 76 74 88 C71 100 78 110 92 112 C97 112 99 108 99 102 Z' },
  { g: 'biceps', d: 'M54 104 C47 112 45 130 48 144 C51 150 58 148 61 140 C64 128 64 114 61 104 Z' },
  { g: null, d: 'M47 150 C41 164 39 184 41 198 C44 204 50 202 52 196 C55 182 58 166 59 152 Z' },
  { g: 'core', d: 'M99 116 C92 116 86 118 85 124 L84 176 C86 186 92 190 99 190 Z' },
  { g: 'core', d: 'M81 118 C76 128 75 150 77 170 C78 178 82 182 83 176 L83 124 Z' },
  { g: 'pierna', d: 'M98 200 C88 198 76 202 74 216 C72 240 76 266 84 278 C90 282 96 278 97 270 C99 250 99 222 98 200 Z' },
  { g: 'pierna', d: 'M80 292 C74 304 74 330 80 350 C84 356 90 354 91 346 C93 328 92 306 89 294 Z' },
]
const BACK: Part[] = [
  { g: 'espalda', d: 'M99 64 C92 66 84 70 80 76 C88 80 94 86 99 94 Z' },
  { g: 'hombro', d: 'M80 74 C68 70 54 76 52 92 C51 100 56 104 62 100 C68 94 76 88 82 84 Z' },
  { g: 'espalda', d: 'M99 98 C92 90 84 84 78 88 C74 104 76 130 86 150 C92 158 99 160 99 154 Z' },
  { g: 'triceps', d: 'M54 104 C47 112 45 130 48 144 C51 150 58 148 61 140 C64 128 64 114 61 104 Z' },
  { g: null, d: 'M47 150 C41 164 39 184 41 198 C44 204 50 202 52 196 C55 182 58 166 59 152 Z' },
  { g: 'espalda', d: 'M99 160 C92 162 86 164 84 170 L84 186 C90 190 96 190 99 188 Z' },
  { g: 'pierna', d: 'M99 192 C88 190 76 194 74 206 C72 218 80 228 92 228 C97 228 99 222 99 214 Z' },
  { g: 'pierna', d: 'M97 232 C88 230 78 234 76 246 C75 262 80 276 86 280 C92 282 96 276 97 266 Z' },
  { g: 'pierna', d: 'M80 292 C74 304 74 330 80 350 C84 356 90 354 91 346 C93 328 92 306 89 294 Z' },
]
const FRONT_ORDER = ['pecho', 'hombro', 'biceps', 'core', 'pierna']
const BACK_ORDER = ['espalda', 'hombro', 'triceps', 'pierna']

export function Body({ value, onChange, off = [] }: { value: string[]; onChange: (v: string[]) => void; off?: string[] }) {
  const [side, setSide] = useState<'front' | 'back'>('front')
  const parts = side === 'front' ? FRONT : BACK
  const toggle = (g: string) => { if (off.includes(g)) return; onChange(value.includes(g) ? value.filter(x => x !== g) : [...value, g]) }
  const fill = (g: string | null) => !g ? '#221e4b' : value.includes(g) ? '#c8ff1e' : off.includes(g) ? '#1a1740' : '#3a3478'
  const shape = (p: Part, k: number) => <path key={k} d={p.d} fill={fill(p.g)} stroke="#0a0918" strokeWidth="2" strokeLinejoin="round" filter={p.g && value.includes(p.g) ? 'url(#glow)' : undefined}
    style={{ transition: 'fill 150ms ease-out', cursor: p.g && !off.includes(p.g) ? 'pointer' : 'default' }} onClick={() => p.g && toggle(p.g)} />
  const chips = side === 'front' ? FRONT_ORDER : BACK_ORDER
  return <div className="grid gap-3">
    <div className="mx-auto flex rounded-full bg-raise p-1 text-sm">{(['front', 'back'] as const).map(s => <button key={s} onClick={() => setSide(s)} aria-pressed={side === s} className={'relative rounded-full px-4 py-1.5 ' + (side === s ? 'text-ink-900' : 'text-mut')}>
      {side === s && <motion.span layoutId="bodyside" className="absolute inset-0 rounded-full bg-ember" transition={{ duration: .2, ease: 'easeOut' }} />}<span className="relative">{s === 'front' ? 'De frente' : 'De espalda'}</span></button>)}</div>
    <motion.svg key={side} initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .2, ease: 'easeOut' }} viewBox="30 4 140 360" className="mx-auto h-72 w-auto" role="img" aria-label={side === 'front' ? 'Cuerpo de frente' : 'Cuerpo de espalda'}>
      <defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <circle cx="100" cy="32" r="18" fill="#221e4b" stroke="#0a0918" strokeWidth="2" />
      <path d="M92 48 L108 48 L110 64 L90 64 Z" fill="#221e4b" />
      <path d="M82 64 C88 62 112 62 118 64 L128 76 L124 196 L76 196 L72 76 Z" fill="#221e4b" />
      <path d="M78 196 L122 196 L118 284 L104 284 L100 214 L96 284 L82 284 Z" fill="#221e4b" />
      <ellipse cx="86" cy="362" rx="9" ry="5" fill="#221e4b" /><ellipse cx="114" cy="362" rx="9" ry="5" fill="#221e4b" />
      <g>{parts.map(shape)}<g transform="translate(200 0) scale(-1 1)">{parts.map(shape)}</g></g>
    </motion.svg>
    <div className="flex flex-wrap justify-center gap-2">{chips.map(g => { const on = value.includes(g), no = off.includes(g)
      return <button key={g} disabled={no} onClick={() => toggle(g)} aria-pressed={on} className={'rounded-full border px-3 py-1.5 text-sm ' + (on ? 'border-ember bg-ember text-ink-900' : no ? 'border-line text-line line-through' : 'border-line text-ink')}>{GROUPS[g]}</button> })}</div>
    {off.length > 0 && <p className="text-center text-xs text-mut">Tachado: lo que tu rutina no entrena.</p>}
  </div>
}
