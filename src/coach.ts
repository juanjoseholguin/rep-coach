/* Coach de Rep: asistente sin IA de pago. Responde con reglas y con tus propios datos (rutina, racha, pesos). */
import type { State } from './store'
import { streak, today } from './store'
import { level } from './game'
import { show } from './more'

export const STARTERS = ['¿Qué me toca hoy?', '¿Cuándo subo el peso?', 'Me duele la espalda', 'La máquina está ocupada', '¿Cómo voy?', '¿Cuánto descanso?']
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const has = (q: string, ...w: string[]) => w.some(x => q.includes(x))

export function answer(raw: string, s: State): string {
  const q = norm(raw), N = s.routine.sessions.length, ses = s.routine.sessions[s.next % N], u = s.show ?? 'lb'
  const name = s.profile.name ? s.profile.name.split(' ')[0] : ''
  if (has(q, 'hola', 'buenas', 'hey', 'que mas', 'q mas')) return `¡Qué más${name ? ', ' + name : ''}! Pregúntame qué te toca, cómo subir peso, qué hacer si una máquina está ocupada o cómo vas.`
  if (has(q, 'duele', 'dolor', 'lesion', 'molest', 'espalda', 'lumbar', 'columna')) return 'Si algo duele (no es cansancio, es dolor), para ese ejercicio y no lo fuerces. Para cuidar la espalda alta y media: escápulas atrás y abajo, peso que puedas controlar, nada de rebotes y banco con respaldo en hombros. Cambia el ejercicio con el botón Cambiar por uno con apoyo. Si el dolor sigue días o baja por el brazo, consulta a un médico o fisioterapeuta.'
  if (has(q, 'hoy', 'toca', 'rutina', 'sesion', 'que hago', 'entreno')) {
    const done = s.done.some(d => d.date === today())
    return `${done ? 'Hoy ya entrenaste. La próxima es ' : 'Hoy toca '}${ses.name} (${ses.focus}): ${ses.ex.map(e => `${e.name} ${e.sets}×${e.reps}`).join(', ')}. Empieza con el calentamiento que te sale al abrir la sesión.`
  }
  if (has(q, 'subo', 'subir', 'aumentar', 'mas peso', 'progres', 'cuando sub')) return 'Cuando hagas el máximo de reps de la meta en todas las series (por ejemplo 12 de 8-12), al terminar te aviso y la próxima vez te pongo el peso subido. Si alguna serie se queda corta, mantén el peso.'
  if (has(q, 'ocupad', 'maquina', 'no hay', 'lleno', 'alternativa', 'cambiar ejercicio')) return 'Dentro de la sesión tienes dos salidas: "Máquina ocupada: hacerlo al final" lo manda al final de la lista, y "Cambiar" te da otro ejercicio del mismo músculo con otro equipo. Si está lleno todo un músculo, toca el muñequito de arriba y elige otro músculo.'
  if (has(q, 'como voy', 'progreso', 'racha', 'nivel', 'xp', 'estadistic')) {
    const sets = Object.values(s.log).flat().reduce((a, e) => a + e.sets.length, 0), lv = level(s.xp)
    const best = Object.entries(s.log).map(([id, L]) => { const w = L.map(e => e.sets[0]?.w ?? 0); return { id, d: (w.at(-1) ?? 0) - (w[0] ?? 0) } }).sort((a, b) => b.d - a.d)[0]
    const nm = best && best.d > 0 ? s.routine.sessions.flatMap(x => x.ex).find(e => e.id === best.id)?.name : null
    return `Llevas ${s.done.length} sesiones, ${sets} series y una racha de ${streak(s.done)} días. Eres nivel ${lv.n} (${lv.name}) y te faltan ${lv.to - s.xp} XP para el siguiente.${nm ? ` Donde más has subido: ${nm}, +${show(best.d, u)} ${u}.` : ''}`
  }
  if (has(q, 'descanso', 'descansar', 'pausa entre')) return 'Básicos pesados (press, remo, jalón): 90 a 120 s. Accesorios: 60 s. Abdomen y planchas: 45 s. El temporizador arranca solo al marcar cada serie.'
  if (has(q, 'estir', 'movilidad', 'gato')) return 'El estiramiento es opcional y está aparte, en Hoy > Estiramiento: gato-camello, banda para la espalda alta y movilidad de pecho, hombro y brazos. Hazlo antes o después de entrenar, no cuenta como sesión.'
  if (has(q, 'calent')) return 'El calentamiento sale al inicio de cada sesión: 5 min de caminadora suave y una serie de aproximación con la mitad del peso. Lo puedes saltar si ya llegaste caliente. Los estiramientos están aparte, en Hoy.'
  if (has(q, 'plancha', 'lado', 'lateral')) return 'En los ejercicios "por lado" el temporizador cuenta los dos lados: primero el izquierdo, te avisa para cambiar y luego el derecho. Solo ahí pasa a la siguiente serie.'
  if (has(q, 'cardio', 'grasa', 'caminadora', 'correr', 'bajar peso')) return s.profile.goal === 'grasa' ? 'Tu objetivo es bajar grasa, así que cada sesión cierra con caminadora inclinada. Mejor caminar rápido en pendiente que correr: cuida la espalda y quema parejo.' : 'Si quieres sumar cardio, 15 a 20 min de caminadora inclinada al final de la sesión sirve sin quitarle fuerza a las pesas.'
  if (has(q, 'comida', 'comer', 'proteina', 'dieta', 'nutric')) return 'Lo básico que ayuda al gimnasio: proteína en cada comida, agua durante el entreno y dormir bien. Para un plan de comidas a tu medida, lo mejor es un nutricionista.'
  if (has(q, 'musica', 'spotify', 'cancion')) return 'Toca Música en la barra de abajo o el botón de música dentro de la sesión. Conectas tu Spotify una vez y desde Rep pausas, sigues o cambias la canción que tengas sonando. Pausar y cambiar canción necesita Spotify Premium.'
  if (has(q, 'kg', 'libra', 'kilo', 'lb')) return `Ahora ves los pesos en ${u}. Cámbialo en Perfil o tocando "${u}" en la tabla de series. Tus registros no se pierden al cambiar.`
  if (has(q, 'pierna', 'piernas')) return 'Tu rutina no trae pierna porque así la armaste. Si algún día quieres, en Perfil > Editar perfil quitas pierna de "No entrena" y la rutina se rehace.'
  if (has(q, 'gracias', 'listo', 'vale', 'ok')) return '¡Con toda! Aquí estoy si necesitas algo más.'
  return 'Todavía no sé responder eso. Puedo ayudarte con qué te toca hoy, cuándo subir el peso, qué hacer si una máquina está ocupada, descansos, calentamiento, dolor de espalda, cardio, música y cómo vas.'
}
