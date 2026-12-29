/* JSX runtime that runs every visible text through the translator.
   The code and the saved data stay in Spanish; only what is drawn changes. */
import * as R from 'react/jsx-runtime'
import { en, t } from '../i18n'
const ATTRS = ['aria-label', 'placeholder', 'alt', 'title', 'label'] as const
const child = (c: unknown): unknown => typeof c === 'string' ? t(c) : Array.isArray(c) ? c.map(x => typeof x === 'string' ? t(x) : x) : c
const tr = (p: Record<string, unknown>) => {
  const o = { ...p }
  if ('children' in o) o.children = child(o.children)
  for (const a of ATTRS) if (typeof o[a] === 'string') o[a] = t(o[a] as string)
  return o
}
export const Fragment = R.Fragment
export const jsx: typeof R.jsx = (type, props, key) => R.jsx(type, en ? tr(props as Record<string, unknown>) : props, key)
export const jsxs: typeof R.jsxs = (type, props, key) => R.jsxs(type, en ? tr(props as Record<string, unknown>) : props, key)
