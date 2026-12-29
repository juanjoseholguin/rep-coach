/* Coach de Rep: asistente sin IA de pago. Responde con reglas y con tus propios datos (rutina, racha, pesos). */
import type { State } from './store'
import { streak, today } from './store'
import { level } from './game'
import { show } from './more'
import { en, t } from './i18n'

export const STARTERS = ['¿Qué me toca hoy?', '¿Cuándo subo el peso?', 'Me duele la espalda', 'La máquina está ocupada', '¿Cómo voy?', '¿Cuánto descanso?']
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const has = (q: string, ...w: string[]) => w.some(x => q.includes(x))

/** Same rules in English. Exercise and session names go through the translator. */
function answerEn(raw: string, s: State): string {
  const q = ' ' + norm(raw).replace(/[^a-z0-9']+/g, ' ') + ' ', N = s.routine.sessions.length, ses = s.routine.sessions[s.next % N], u = s.show ?? 'lb'
  const name = s.profile.name ? s.profile.name.split(' ')[0] : ''
  if (has(q, ' hello ', ' hi ', ' hey ', "what's up")) return `Hey${name ? ', ' + name : ''}! Ask me what is on today, how to add weight, what to do if a machine is taken or how you are doing.`
  if (has(q, 'hurt', ' pain', 'injur', ' sore', 'lower back', 'spine')) return 'If something hurts (pain, not tiredness), stop that exercise and do not push through it. To look after your back: shoulder blades back and down, a weight you can control, no bouncing, and a backrest for shoulder work. Use the Swap button to get a supported exercise. If the pain lasts for days or runs down your arm, see a doctor or a physiotherapist.'
  if (has(q, 'add weight', 'more weight', 'go up', 'increase', 'heavier', 'progression', 'overload')) return 'When you hit the top of the rep range in every set (for example 12 on 8-12), I tell you at the end and set the higher weight for next time. If any set falls short, keep the same weight.'
  if (has(q, 'how am i', 'progress', 'streak', ' level', ' xp ', ' stats')) {
    const sets = Object.values(s.log).flat().reduce((a, e) => a + e.sets.length, 0), lv = level(s.xp)
    const best = Object.entries(s.log).map(([id, L]) => { const w = L.map(e => e.sets[0]?.w ?? 0); return { id, d: (w.at(-1) ?? 0) - (w[0] ?? 0) } }).sort((a, b) => b.d - a.d)[0]
    const nm = best && best.d > 0 ? s.routine.sessions.flatMap(x => x.ex).find(e => e.id === best.id)?.name : null
    return `So far: ${s.done.length} sessions, ${sets} sets and a ${streak(s.done)}-day streak. You are level ${lv.n} (${t(lv.name)}), ${lv.to - s.xp} XP from the next one.${nm ? ` Your biggest gain: ${t(nm)}, +${show(best.d, u)} ${u}.` : ''}`
  }
  if (has(q, 'taken', 'busy', 'machine', 'alternative', 'crowded', ' swap', 'replace')) return 'Inside the session you have two ways out: "Machine taken: do it at the end" sends it to the end of the list, and "Swap" gives you another exercise for the same muscle with different equipment. If the whole area is full, tap the body icon at the top and pick another muscle.'
  if (has(q, 'rest ', 'resting', 'between sets')) return 'Heavy basics (press, row, pulldown): 90 to 120 s. Accessories: 60 s. Abs and planks: 45 s. The timer starts by itself when you tick a set.'
  if (has(q, 'warm')) return 'The warm-up opens every session: 5 easy minutes on the treadmill and one ramp-up set with half the weight. Skip it if you arrive warm. Stretches are separate, under Today.'
  if (has(q, 'stretch', 'mobility')) return 'Stretching is optional and lives in Today > Stretching: cat-camel, a band for the upper back, and mobility for chest, shoulders and arms. Do it before or after training; it does not count as a session.'
  if (has(q, 'plank', ' side ', 'sides')) return 'For "per side" exercises the timer covers both: left first, then it tells you to switch, then right. Only then does it move to the next set.'
  if (has(q, 'cardio', ' fat', 'treadmill', ' run', 'lose weight')) return s.profile.goal === 'grasa' ? 'Your goal is losing fat, so every session ends with an incline walk. A fast uphill walk beats running here: it is easier on your back and keeps a steady effort.' : 'If you want cardio, 15 to 20 min of incline walking at the end of the session works without taking strength away from the weights.'
  if (has(q, ' food', ' eat', 'protein', ' diet', 'nutrition')) return 'The basics that help: protein at every meal, water while you train and good sleep. For a meal plan made for you, see a nutritionist.'
  if (has(q, 'music', 'spotify', ' song')) return 'Tap Music in the bottom bar or the music button inside a session. Connect your Spotify once, then pause, resume or skip whatever is playing. Pausing and skipping needs Spotify Premium.'
  if (has(q, ' kg', 'pound', 'kilo', ' lb')) return `You see weights in ${u} now. Change it in Profile or by tapping "${u}" in the set table. Your logs stay intact.`
  if (has(q, ' leg')) return s.profile.skip.includes('pierna') ? 'Your routine has no legs because you chose that. To add them, go to Profile > Edit profile, remove Legs from "Not trained" and the routine is rebuilt.' : 'To give legs more room, go to Profile > Edit profile and put them first. You can also tap Train another muscle for a legs session today.'
  if (has(q, 'today', 'routine', 'session', 'workout', "what's on", 'what do i')) {
    const done = s.done.some(d => d.date === today())
    return `${done ? 'You already trained today. Next up is ' : 'Today is '}${t(ses.name)} (${t(ses.focus)}): ${ses.ex.map(e => `${t(e.name)} ${e.sets}×${t(e.reps)}`).join(', ')}. Start with the warm-up you see when you open the session.`
  }
  if (has(q, 'thank', ' ok ', 'great')) return 'Go get it! I am here if you need anything else.'
  return 'I cannot answer that yet. I can help with what is on today, when to add weight, what to do if a machine is taken, rest times, warm-up, back pain, cardio, music and how you are doing.'
}

export function answer(raw: string, s: State): string {
  if (en) return answerEn(raw, s)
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
