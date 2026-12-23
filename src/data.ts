export type Ex = { id: string; name: string; place: string; sets: number; reps: string; rest: number; cue: string; img: string | null; inc: number }
export type Session = { id: string; name: string; focus: string; note?: string; ex: Ex[] }
export type Routine = { name: string; minutes: number; sessions: Session[] }

export const IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'
type Row = [string, string, number, string, number, string, string | null]
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')
export const inc = (n: string) => /press/i.test(n) ? 5 : 2.5
const ex = (r: Row): Ex => ({ id: slug(r[0]), name: r[0], place: r[1], sets: r[2], reps: r[3], rest: r[4], cue: r[5], img: r[6], inc: inc(r[0]) })
const S = (id: string, name: string, focus: string, rows: Row[], note?: string): Session => ({ id, name, focus, note, ex: rows.map(ex) })
const walk = (m = 20): Row => ['Caminadora inclinada', 'Cardio', 1, `${m} min`, 0, 'Inclinación 10-12%, paso rápido, sin agarrarse.', 'Walking_Treadmill/0.jpg']
const plank: Row = ['Plancha', 'Piso', 3, '30-45 s', 45, 'Cuerpo recto, sin dejar caer la cadera.', 'Plank/0.jpg']
const side: Row = ['Plancha lateral', 'Piso', 3, '30 s por lado', 45, 'Cadera arriba, cuerpo recto.', 'Side_Bridge/0.jpg']
const deadbug: Row = ['Dead bug', 'Piso', 3, '10 por lado', 45, 'Boca arriba, lumbar pegada al piso. Estira brazo y pierna contraria.', 'Dead_Bug/0.jpg']
const birddog: Row = ['Bird dog', 'Piso', 3, '10 por lado', 45, 'En cuatro apoyos, estira brazo y pierna contraria.', null]
const pallof: Row = ['Pallof en polea', 'Polea', 3, '12 por lado', 45, 'De lado a la polea, empuja al frente sin girar.', 'Pallof_Press/0.jpg']
const shPress = (r: string, d: number): Row => ['Press de hombro con mancuerna sentado', 'Banco respaldo recto', 3, r, d, 'Espalda apoyada, sube sin chocar las mancuernas.', 'Dumbbell_Shoulder_Press/0.jpg']
const lat = (s: number, r: string): Row => ['Elevaciones laterales sentado', 'Banco respaldo recto', s, r, 45, 'Hasta la altura del hombro, codos un poco doblados.', 'Seated_Side_Lateral_Raise/0.jpg']
const rear: Row = ['Pájaros en pec deck', 'Máquina', 3, '15', 45, 'Sentado al revés, abre los brazos hacia atrás.', 'Reverse_Machine_Flyes/0.jpg']

export const JUAN: Routine = {
  name: 'Rutina sin pierna · 6 días', minutes: 90, sessions: [
    S('pecho_a', 'Pecho A', 'Pecho y bíceps', [
      ['Press inclinado con mancuerna', 'Banco inclinado', 4, '8-10', 90, 'Banco a 30°. Codos a 45° del cuerpo, baja al pecho, espalda sin arquear.', 'Incline_Dumbbell_Press/0.jpg'],
      ['Aperturas inclinadas', 'Banco inclinado', 3, '12-15', 60, 'Mancuernas livianas, codos un poco doblados, abre como abrazo.', 'Incline_Dumbbell_Flyes/0.jpg'],
      ['Curl inclinado con mancuerna', 'Banco inclinado', 3, '10-12', 60, 'Respaldo a 45°, brazos colgando, sube sin adelantar los codos.', 'Incline_Dumbbell_Curl/0.jpg'],
      ['Press de pecho en máquina', 'Máquina', 3, '8-10', 90, 'Manijas a mitad del pecho, sin bloquear los codos.', 'Machine_Bench_Press/0.jpg'],
      ['Curl predicador en máquina', 'Máquina', 3, '10-12', 60, 'Baja lento, 3 segundos.', 'Machine_Preacher_Curls/0.jpg'],
      deadbug, walk()]),
    S('hombro_a', 'Hombro A', 'Hombro y tríceps', [
      shPress('8-10', 90), lat(4, '12-15'),
      ['Tríceps sobre la cabeza', 'Banco respaldo recto', 3, '12', 60, 'Una mancuerna con dos manos, codos apuntando arriba.', 'Seated_Triceps_Press/0.jpg'],
      rear,
      ['Tríceps en polea con cuerda', 'Polea', 3, '12', 60, 'Codos pegados, abre la cuerda abajo.', 'Triceps_Pushdown_-_Rope_Attachment/0.jpg'],
      ['Fondos en máquina', 'Máquina', 3, '10', 75, 'Baja controlado.', 'Dip_Machine/0.jpg'],
      plank, walk()]),
    S('biceps', 'Bíceps', 'Bíceps, abdomen y glúteo', [
      ['Curl martillo sentado', 'Banco', 3, '10-12', 60, 'Palmas mirándose entre sí.', 'Hammer_Curls/0.jpg'],
      ['Curl en polea baja', 'Polea', 4, '10-12', 60, 'De pie, codos quietos.', 'Standing_Biceps_Cable_Curl/0.jpg'],
      pallof,
      ['Hip thrust en máquina', 'Máquina', 3, '12', 60, 'Espalda alta apoyada, sube la cadera apretando glúteos. Ayuda a la espalda.', 'Barbell_Hip_Thrust/0.jpg'],
      side, birddog, deadbug, walk()]),
    S('pecho_b', 'Pecho B', 'Pecho y bíceps', [
      ['Press plano con mancuerna', 'Banco plano', 4, '8-10', 90, 'Codos a 45°, baja al pecho.', 'Dumbbell_Bench_Press/0.jpg'],
      ['Aperturas planas', 'Banco plano', 3, '12-15', 60, 'Codos un poco doblados.', 'Dumbbell_Flyes/0.jpg'],
      ['Curl spider', 'Banco inclinado', 3, '12', 60, 'Boca abajo en el banco, brazos colgando.', 'Spider_Curl/0.jpg'],
      ['Press inclinado en máquina', 'Máquina', 3, '10', 90, 'Sin bloquear los codos.', 'Leverage_Incline_Chest_Press/0.jpg'],
      ['Curl bayesian en polea', 'Polea', 3, '12', 60, 'De espaldas a la polea, brazo detrás del cuerpo.', 'Standing_One-Arm_Cable_Curl/0.jpg'],
      plank, walk()]),
    S('espalda', 'Espalda', 'Espalda con apoyo y tríceps', [
      ['Remo con apoyo en el pecho', 'Banco inclinado', 3, '10-12', 75, 'Pecho apoyado, jala las mancuernas a la cadera.', 'Dumbbell_Incline_Row/0.jpg'],
      ['Jalón al pecho', 'Máquina', 4, '10', 90, 'Barra al pecho sin echarte atrás.', 'Wide-Grip_Lat_Pulldown/0.jpg'],
      ['Remo sentado en máquina', 'Máquina', 3, '12', 60, 'Espalda recta, jala con los codos.', 'Seated_Cable_Rows/0.jpg'],
      ['Face pull', 'Polea', 3, '15', 45, 'Cuerda a la cara, abre los codos.', 'Face_Pull/0.jpg'],
      ['Tríceps en polea con barra', 'Polea', 3, '12', 60, 'Codos pegados.', 'Triceps_Pushdown/0.jpg'],
      ['Tríceps a una mano en polea', 'Polea', 2, '12', 45, 'Controlado.', 'Cable_One_Arm_Tricep_Extension/0.jpg'],
      side, walk()], 'Si la espalda duele hoy, hazlo más liviano.'),
    S('hombro_b', 'Hombro B', 'Hombro y abdomen', [
      shPress('10', 75), lat(3, '15'), rear,
      ['Abducción en máquina', 'Máquina', 3, '15', 45, 'Abre las piernas contra los cojines. Ayuda a la espalda.', 'Thigh_Abductor/0.jpg'],
      pallof, birddog, plank, walk(25)]),
  ],
}
export const RULES = ['Calienta 5 min en caminadora y haz 1 serie liviana del primer ejercicio.', 'Las últimas 2 reps de cada serie deben costar.', 'Si completas el máximo de reps en todas las series, sube el peso la próxima vez.', 'Las sesiones van en orden: si un día no vas, al otro haces la misma. Domingo descanso.']

/* Biblioteca para armar rutinas de otras personas.
   m = grupo, q = equipo (g gimnasio, d mancuernas, c casa), x = zonas que carga */
type Lib = { r: Row; m: string; q: string; x: string }
const L = (r: Row, m: string, q: string, x = ''): Lib => ({ r, m, q, x })
const all = JUAN.sessions.flatMap(s => s.ex)
const find = (n: string) => { const e = all.find(e => e.name === n)!; return [e.name, e.place, e.sets, e.reps, e.rest, e.cue, e.img] as Row }
export const LIB: Lib[] = [
  L(find('Press inclinado con mancuerna'), 'pecho', 'gd', 'hombro'), L(find('Press plano con mancuerna'), 'pecho', 'gd', 'hombro'),
  L(find('Press de pecho en máquina'), 'pecho', 'g'), L(find('Aperturas planas'), 'pecho', 'gd', 'hombro'),
  L(['Flexiones', 'Piso', 3, '8-15', 60, 'Manos bajo los hombros, cuerpo recto.', 'Pushups/0.jpg'], 'pecho', 'gdc', 'muñeca'),
  L(find('Jalón al pecho'), 'espalda', 'g'), L(find('Remo con apoyo en el pecho'), 'espalda', 'gd'), L(find('Remo sentado en máquina'), 'espalda', 'g'),
  L(['Remo con mancuerna a una mano', 'Banco', 3, '10-12', 60, 'Rodilla y mano en el banco, jala a la cadera.', 'One-Arm_Dumbbell_Row/0.jpg'], 'espalda', 'gd', 'espalda'),
  L(['Remo con banda', 'Casa', 3, '15', 45, 'Jala hacia el ombligo apretando la espalda.', null], 'espalda', 'c'),
  L(shPressRow(), 'hombro', 'gd', 'hombro'), L(find('Elevaciones laterales sentado'), 'hombro', 'gd'), L(find('Pájaros en pec deck'), 'hombro', 'g'), L(find('Face pull'), 'hombro', 'g'),
  L(find('Curl martillo sentado'), 'biceps', 'gd', 'muñeca'), L(find('Curl inclinado con mancuerna'), 'biceps', 'gd'), L(find('Curl en polea baja'), 'biceps', 'g'), L(find('Curl predicador en máquina'), 'biceps', 'g'),
  L(find('Tríceps en polea con cuerda'), 'triceps', 'g'), L(find('Tríceps sobre la cabeza'), 'triceps', 'gd', 'hombro'), L(find('Fondos en máquina'), 'triceps', 'g', 'hombro'),
  L(['Prensa de piernas', 'Máquina', 3, '10-12', 90, 'Pies al ancho de cadera, no bloquees las rodillas.', 'Leg_Press/0.jpg'], 'pierna', 'g', 'rodilla'),
  L(['Sentadilla goblet', 'Mancuerna', 3, '10-12', 90, 'Mancuerna al pecho, baja con la espalda recta.', 'Goblet_Squat/0.jpg'], 'pierna', 'gdc', 'rodilla'),
  L(['Peso muerto rumano con mancuerna', 'Mancuerna', 3, '10', 90, 'Cadera atrás, espalda recta, mancuernas cerca de las piernas.', 'Stiff-Legged_Dumbbell_Deadlift/0.jpg'], 'pierna', 'gd', 'espalda'),
  L(find('Hip thrust en máquina'), 'pierna', 'g'),
  L(['Puente de glúteo', 'Piso', 3, '15', 45, 'Boca arriba, sube la cadera apretando glúteos.', 'Butt_Lift_Bridge/0.jpg'], 'pierna', 'gdc'),
  L(find('Plancha'), 'core', 'gdc'), L(find('Dead bug'), 'core', 'gdc'), L(find('Bird dog'), 'core', 'gdc'), L(find('Pallof en polea'), 'core', 'g'),
]
function shPressRow(): Row { return find('Press de hombro con mancuerna sentado') }

export type Profile = { name: string; goal: 'grasa' | 'musculo' | 'fuerza'; level: 'nuevo' | 'medio' | 'pro'; days: number; minutes: number; weight: number; height: number; age: number; skip: string[]; focus: string[]; gear: 'g' | 'd' | 'c' }
export const JUAN_PROFILE: Profile = { name: 'Juan', goal: 'grasa', level: 'medio', days: 6, minutes: 90, weight: 0, height: 0, age: 0, skip: ['pierna'], focus: ['pecho', 'biceps', 'core'], gear: 'g' }
const SPLITS: Record<number, string[][]> = {
  2: [['pecho', 'espalda', 'pierna', 'hombro', 'core'], ['pierna', 'pecho', 'espalda', 'biceps', 'triceps', 'core']],
  3: [['pecho', 'triceps', 'core'], ['espalda', 'biceps', 'core'], ['pierna', 'hombro', 'core']],
  4: [['pecho', 'biceps', 'core'], ['espalda', 'triceps', 'core'], ['pierna', 'core'], ['hombro', 'biceps', 'triceps', 'core']],
  5: [['pecho', 'biceps'], ['espalda', 'triceps', 'core'], ['pierna', 'core'], ['hombro', 'biceps'], ['pecho', 'espalda', 'core']],
  6: [['pecho', 'biceps', 'core'], ['hombro', 'triceps', 'core'], ['biceps', 'pierna', 'core'], ['pecho', 'biceps', 'core'], ['espalda', 'triceps', 'core'], ['hombro', 'core']],
}
export const GROUPS: Record<string, string> = { pecho: 'Pecho', espalda: 'Espalda', hombro: 'Hombro', biceps: 'Bíceps', triceps: 'Tríceps', pierna: 'Pierna', core: 'Abdomen' }
export const groupOf = (name: string) => LIB.find(l => l.r[0] === name)?.m
/** Ejercicios que trabajan lo mismo, para cambiar uno que no te guste. */
export const swaps = (e: Ex, gear = 'g') => { const m = groupOf(e.name); return m ? LIB.filter(l => l.m === m && l.r[0] !== e.name && l.q.includes(gear)).map(l => ex(l.r)) : [] }
export function build(p: Profile): Routine {
  const ok = LIB.filter(l => l.q.includes(p.gear) && !p.skip.includes(l.m))
  const per = Math.max(3, Math.round((p.minutes - (p.goal === 'grasa' ? 20 : 5)) / 11))
  const reps = { grasa: '12-15', musculo: '8-12', fuerza: '5-8' }[p.goal], rest = { grasa: 45, musculo: 75, fuerza: 120 }[p.goal]
  const sets = { nuevo: 2, medio: 3, pro: 4 }[p.level]
  const sessions = SPLITS[p.days].map((groups, i) => {
    const gs = [...new Set([...groups.filter(g => p.focus.includes(g)), ...groups])].filter(g => !p.skip.includes(g))
    const pick: Lib[] = []
    for (let k = 0; pick.length < per && k < 4; k++) for (const g of gs) { const c = ok.filter(l => l.m === g && !pick.includes(l))[k % 2] ?? ok.find(l => l.m === g && !pick.includes(l)); if (c && pick.length < per) pick.push(c) }
    const rows = pick.map(l => { const r = [...l.r] as Row; if (l.m !== 'core') { r[2] = sets; r[3] = reps; r[4] = rest } return r })
    if (p.goal === 'grasa') rows.push(walk(p.minutes >= 75 ? 20 : 12))
    const title = gs.filter(g => g !== 'core').map(g => GROUPS[g]).slice(0, 2).join(' y ') || 'Abdomen'
    return S(`d${i + 1}`, `Día ${i + 1}`, title, rows)
  })
  return { name: `Rutina de ${p.name || 'ti'} · ${p.days} días`, minutes: p.minutes, sessions }
}
