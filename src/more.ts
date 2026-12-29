import { en, t } from './i18n'
import { LIB, GROUPS, groupOf, type Ex, type Profile, type Session } from './data'

/* Más ejercicios de gimnasio por músculo, para que las alternativas sean distintas de verdad.
   q = equipo (g gimnasio, d mancuernas, c casa), x = zonas que carga */
type Row = [string, string, number, string, number, string, string | null]
const add = (m: string, q: string, x: string, ...rows: Row[]) => rows.forEach(r => LIB.push({ r, m, q, x }))
const has = (n: string) => LIB.some(l => l.r[0] === n)
const own = (m: string, q: string, x: string, rows: Row[]) => add(m, q, x, ...rows.filter(r => !has(r[0])))

own('pecho', 'gd', 'hombro', [
  ['Aperturas inclinadas', 'Banco inclinado', 3, '12-15', 60, 'Mancuernas livianas, codos un poco doblados, abre como abrazo.', 'Incline_Dumbbell_Flyes/0.jpg'],
  ['Press con mancuerna agarre neutro', 'Banco plano', 3, '10', 75, 'Palmas mirándose. Más suave para el hombro.', 'Dumbbell_Bench_Press_with_Neutral_Grip/0.jpg']])
own('pecho', 'g', '', [
  ['Press inclinado en máquina', 'Máquina', 3, '10', 90, 'Sin bloquear los codos.', 'Leverage_Incline_Chest_Press/0.jpg'],
  ['Pec deck', 'Máquina', 3, '12-15', 60, 'Codos a la altura del pecho, junta sin chocar las manos.', 'Butterfly/0.jpg'],
  ['Cruce de poleas', 'Polea', 3, '12-15', 60, 'Poleas altas, un pie adelante, junta las manos abajo al frente.', 'Cable_Crossover/0.jpg'],
  ['Aperturas en polea baja', 'Polea', 3, '12-15', 60, 'Poleas abajo, sube las manos hasta la altura del pecho.', 'Low_Cable_Crossover/0.jpg'],
  ['Press de pecho en polea', 'Polea', 3, '10-12', 75, 'De pie entre las poleas, empuja al frente sin arquear la espalda.', 'Cable_Chest_Press/0.jpg'],
  ['Press inclinado en Smith', 'Máquina Smith', 3, '8-10', 90, 'Banco a 30°, baja la barra a la parte alta del pecho.', 'Smith_Machine_Incline_Bench_Press/0.jpg']])
own('pecho', 'gdc', 'muñeca', [['Flexiones inclinadas', 'Banco', 3, '12-15', 45, 'Manos en el banco, cuerpo recto de pies a cabeza.', 'Incline_Push-Up/0.jpg']])
own('espalda', 'g', '', [
  ['Jalón agarre cerrado', 'Máquina', 3, '10-12', 75, 'Agarre en V, lleva el triángulo al pecho sin echarte atrás.', 'V-Bar_Pulldown/0.jpg'],
  ['Jalón agarre supino', 'Polea', 3, '10-12', 75, 'Palmas hacia ti, baja los codos hacia la cadera.', 'Underhand_Cable_Pulldowns/0.jpg'],
  ['Jalón con brazos rectos', 'Polea', 3, '12-15', 45, 'Brazos casi rectos, baja la barra hasta los muslos.', 'Straight-Arm_Pulldown/0.jpg'],
  ['Remo alto en máquina', 'Máquina', 3, '10-12', 75, 'Pecho pegado al cojín, jala con los codos.', 'Leverage_High_Row/0.jpg'],
  ['Remo en máquina con apoyo', 'Máquina', 3, '10-12', 75, 'Pecho apoyado, puedes ir un brazo a la vez.', 'Leverage_Iso_Row/0.jpg'],
  ['Remo en polea a una mano', 'Polea', 3, '12', 60, 'Sentado, jala hacia la cadera sin girar el tronco.', 'Seated_One-arm_Cable_Pulley_Rows/0.jpg']])
own('hombro', 'g', '', [
  ['Press de hombro en máquina', 'Máquina', 3, '10', 75, 'Espalda pegada al respaldo, sube sin bloquear.', 'Machine_Shoulder_Military_Press/0.jpg'],
  ['Press de hombro en polea', 'Polea', 3, '10-12', 75, 'Sentado entre las poleas, empuja hacia arriba.', 'Seated_Cable_Shoulder_Press/0.jpg'],
  ['Elevación lateral en polea', 'Polea', 3, '12-15', 45, 'Polea baja del lado contrario, sube hasta el hombro.', 'Cable_Seated_Lateral_Raise/0.jpg'],
  ['Pájaros en polea', 'Polea', 3, '15', 45, 'Cruza los cables y abre los brazos hacia atrás.', 'Cable_Rear_Delt_Fly/0.jpg'],
  ['Elevación frontal en polea', 'Polea', 3, '12', 45, 'Sube hasta la altura de los ojos, sin balancearte.', 'Front_Cable_Raise/0.jpg']])
own('hombro', 'gd', '', [
  ['Press Arnold', 'Banco respaldo recto', 3, '10', 75, 'Empieza con palmas hacia ti y gíralas mientras subes.', 'Arnold_Dumbbell_Press/0.jpg'],
  ['Pájaros con pecho en banco', 'Banco inclinado', 3, '15', 45, 'Pecho apoyado en el banco, abre los brazos.', 'Dumbbell_Lying_Rear_Lateral_Raise/0.jpg']])
own('biceps', 'gd', '', [
  ['Curl spider', 'Banco inclinado', 3, '12', 60, 'Boca abajo en el banco, brazos colgando.', 'Spider_Curl/0.jpg'],
  ['Curl concentrado', 'Banco', 3, '10-12', 45, 'Codo apoyado en el muslo, sube lento.', 'Concentration_Curls/0.jpg'],
  ['Curl con barra Z', 'Barra Z', 3, '10', 60, 'Codos pegados, sin balancear el cuerpo.', 'EZ-Bar_Curl/0.jpg'],
  ['Curl Zottman', 'Mancuerna', 3, '10', 60, 'Sube con palmas arriba y baja con palmas abajo.', 'Zottman_Curl/0.jpg']])
own('biceps', 'g', '', [
  ['Curl bayesian en polea', 'Polea', 3, '12', 60, 'De espaldas a la polea, brazo detrás del cuerpo.', 'Standing_One-Arm_Cable_Curl/0.jpg'],
  ['Curl martillo en polea con cuerda', 'Polea', 3, '12', 45, 'Cuerda, palmas mirándose, codos quietos.', 'Cable_Hammer_Curls_-_Rope_Attachment/0.jpg'],
  ['Curl en máquina', 'Máquina', 3, '10-12', 60, 'Codos fijos en el cojín, baja en 3 segundos.', 'Machine_Bicep_Curl/0.jpg'],
  ['Curl en polea alta', 'Polea', 3, '12-15', 45, 'Brazos en cruz, lleva las manos hacia la cabeza.', 'High_Cable_Curls/0.jpg']])
own('triceps', 'g', '', [
  ['Tríceps en polea con barra', 'Polea', 3, '12', 60, 'Codos pegados.', 'Triceps_Pushdown/0.jpg'],
  ['Tríceps a una mano en polea', 'Polea', 2, '12', 45, 'Controlado.', 'Cable_One_Arm_Tricep_Extension/0.jpg'],
  ['Extensión sobre la cabeza en polea', 'Polea', 3, '12', 60, 'De espaldas a la polea, estira los brazos arriba.', 'Cable_Rope_Overhead_Triceps_Extension/0.jpg'],
  ['Extensión de tríceps en máquina', 'Máquina', 3, '12', 60, 'Codos en el cojín, baja controlado.', 'Machine_Triceps_Extension/0.jpg'],
  ['Tríceps agarre invertido en polea', 'Polea', 3, '12', 45, 'Palmas hacia arriba, codos pegados.', 'Reverse_Grip_Triceps_Pushdown/0.jpg']])
own('triceps', 'gd', '', [
  ['Patada de tríceps', 'Banco', 3, '12', 45, 'Codo alto y quieto, estira el brazo hacia atrás.', 'Tricep_Dumbbell_Kickback/0.jpg'],
  ['Rompecráneos con mancuerna', 'Banco plano', 3, '10-12', 60, 'Acostado, baja las mancuernas junto a la cabeza.', 'Lying_Dumbbell_Tricep_Extension/0.jpg']])
own('core', 'gdc', '', [
  ['Plancha lateral', 'Piso', 3, '30 s por lado', 45, 'Cadera arriba, cuerpo recto.', 'Side_Bridge/0.jpg'],
  ['Crunch inverso', 'Piso', 3, '12-15', 45, 'Sube la cadera del piso con control.', 'Reverse_Crunch/0.jpg']])
own('core', 'g', '', [
  ['Crunch en polea', 'Polea', 3, '12-15', 45, 'De rodillas, enrolla el tronco hacia el piso.', 'Cable_Crunch/0.jpg'],
  ['Crunch en máquina', 'Máquina', 3, '12-15', 45, 'Bota el aire al cerrar, sin jalar con los brazos.', 'Ab_Crunch_Machine/0.jpg'],
  ['Leñador en polea', 'Polea', 3, '12 por lado', 45, 'Gira desde el tronco, de arriba hacia abajo.', 'Standing_Cable_Wood_Chop/0.jpg']])
own('pierna', 'g', '', [['Abducción en máquina', 'Máquina', 3, '15', 45, 'Abre las piernas contra los cojines.', 'Thigh_Abductor/0.jpg']])

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')
const toEx = (r: Row): Ex => ({ id: slug(r[0]), name: r[0], place: r[1], sets: r[2], reps: r[3], rest: r[4], cue: r[5], img: r[6], inc: /press/i.test(r[0]) ? 5 : 2.5 })

/** Alternativas distintas: mismo músculo, que no estén ya en la sesión, con otro equipo primero y sin cargar la espalda. */
export const alts = (e: Ex, gear = 'g', inSession: string[] = []) => {
  const m = groupOf(e.name); if (!m) return []
  const score = (l: (typeof LIB)[number]) => (l.r[1] === e.place ? 1 : 0) + (l.x.includes('espalda') ? 3 : 0) + (l.r[6] ? 0 : 2)
  return LIB.filter(l => l.m === m && l.r[0] !== e.name && !inSession.includes(l.r[0]) && l.q.includes(gear) && l.r[6] !== e.img)
    .sort((a, b) => score(a) - score(b)).map(l => toEx(l.r))
}

/** Arma una sesión al momento con los músculos que elijas en el cuerpo. */
export const buildFor = (groups: string[], p: Profile, skipNames: string[] = []): Session => {
  const per = groups.length === 1 ? 5 : groups.length === 2 ? 3 : 2
  const picked: Row[] = []
  for (const g of groups) {
    const pool = LIB.filter(l => l.m === g && l.q.includes(p.gear) && !skipNames.includes(l.r[0]) && !l.x.includes('espalda'))
    const seen = new Set<string>()
    pool.forEach(l => { if (picked.filter(r => groupOf(r[0]) === g).length < per && !seen.has(l.r[1] + (l.r[6] ?? ''))) { seen.add(l.r[1]); picked.push([...l.r] as Row) } })
    pool.forEach(l => { if (picked.filter(r => groupOf(r[0]) === g).length < per && !picked.some(r => r[0] === l.r[0])) picked.push([...l.r] as Row) })
  }
  if (p.goal === 'grasa') picked.push(['Caminadora inclinada', 'Cardio', 1, '20 min', 0, 'Inclinación 10-12%, paso rápido, sin agarrarse.', 'Walking_Treadmill/0.jpg'])
  const name = groups.map(g => GROUPS[g]).join(' y ')
  return { id: 'custom', name, focus: name, ex: picked.map(toEx) }
}
export const ytUrl = (name: string) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(t(name) + (en ? ' proper form' : ' técnica gimnasio'))

/* Pesos: se guardan siempre en lb; se muestran en la unidad que elijas. */
export const KG = 2.20462
export const show = (lb: number, u?: string) => u === 'kg' ? Math.round(lb / KG * 2) / 2 : Math.round(lb * 2) / 2
export const toLbs = (v: number, u?: string) => u === 'kg' ? v * KG : v
