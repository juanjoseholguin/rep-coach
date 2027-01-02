import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/* Cuerpo 3D para tocar un músculo. Se arma con formas suaves (sin modelos externos):
   un maniquí oscuro y encima los músculos, cada uno con el grupo de la biblioteca (pecho, espalda...). */
export type View = 'front' | 'side' | 'back'
type Props = { value: string | null; view: View; onPick: (g: string) => void; onHover?: (g: string | null) => void }

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const UP = V(0, 1, 0)
const AZ: Record<View, number> = { front: 0, side: Math.PI / 2, back: Math.PI }

/* Perfil del torso (radio, altura). El corte es una elipse: ancho = r, fondo = r * DEPTH. */
const TORSO: [number, number][] = [[.001, .86], [.15, .885], [.168, .94], [.156, 1.02], [.136, 1.09], [.142, 1.16], [.16, 1.24], [.178, 1.32], [.19, 1.38], [.186, 1.44], [.15, 1.49], [.085, 1.525], [.05, 1.54], [.001, 1.545]]
const DEPTH = .62
const rAt = (y: number) => { for (let i = 1; i < TORSO.length; i++) { const [r0, y0] = TORSO[i - 1], [r1, y1] = TORSO[i]; if (y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0) } return 0 }
/** Punto de la piel del torso a esa altura y ese ancho, por delante (s = 1) o por detrás (s = -1). */
const skin = (x: number, y: number, s: number, lift = 0) => { const r = rAt(y); return V(x, y, s * (r * DEPTH * Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) + lift)) }

const ell = (sx: number, sy: number, sz: number) => { const g = new THREE.SphereGeometry(1, 40, 28); g.scale(sx, sy, sz); return g }
/** Cápsula que se adelgaza: r1 abajo, r2 arriba, len entre los centros. */
function capsule(r1: number, r2: number, len: number) {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.cos(a), -len / 2 + r1 * Math.sin(a))) }
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; pts.push(new THREE.Vector2(r2 * Math.cos(a), len / 2 + r2 * Math.sin(a))) }
  return new THREE.LatheGeometry(pts, 36)
}
/** Pone una pieza entre a y b (o en un punto del tramo), apuntando a lo largo del hueso. */
function place(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, t = .5, off = V(0, 0, 0)) {
  m.position.copy(a).lerp(b, t).add(off); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); return m
}

export default function Body3D({ value, view, onPick, onHover }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const api = useRef<{ select: (g: string | null) => void; turn: (v: View) => void } | null>(null)
  const pick = useRef(onPick); pick.current = onPick
  const hov = useRef(onHover); hov.current = onHover

  useEffect(() => {
    const el = host.current!; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace; el.appendChild(renderer.domElement)
    Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%', touchAction: 'pan-y' })

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer); const room = new RoomEnvironment()
    const env = pmrem.fromScene(room, .04).texture; scene.environment = env; scene.environmentIntensity = .55
    const camera = new THREE.PerspectiveCamera(26, 1, .1, 30); camera.position.set(0, .98, 4.55)

    const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(1.6, 2.6, 2.8); scene.add(key)
    const rim = new THREE.DirectionalLight('#3fe0c0', 3.2); rim.position.set(-2.4, 1.8, -2.6); scene.add(rim)
    const rim2 = new THREE.DirectionalLight('#e2f53c', 1.2); rim2.position.set(2.6, .6, -2.2); scene.add(rim2)
    scene.add(new THREE.HemisphereLight('#cfeee6', '#07100f', .5))

    /* Maniquí */
    const skinMat = new THREE.MeshPhysicalMaterial({ color: '#0b201c', roughness: .62, clearcoat: .25, clearcoatRoughness: .5, sheen: .35, sheenColor: new THREE.Color('#3fe0c0'), sheenRoughness: .5 })
    const body = new THREE.Group(); scene.add(body)
    const geos: THREE.BufferGeometry[] = []
    const add = (g: THREE.BufferGeometry, mat: THREE.Material, p?: THREE.Vector3) => { geos.push(g); const m = new THREE.Mesh(g, mat); if (p) m.position.copy(p); body.add(m); return m }
    const curve = new THREE.SplineCurve(TORSO.map(([r, y]) => new THREE.Vector2(r, y)))
    const torso = new THREE.LatheGeometry(curve.getPoints(80).map(p => new THREE.Vector2(Math.max(p.x, .001), p.y)), 64); torso.scale(1, 1, DEPTH); add(torso, skinMat)
    add(ell(.168, .095, .112), skinMat, V(0, .9, 0))
    add(ell(.094, .118, .106), skinMat, V(0, 1.665, .008))
    add(capsule(.052, .046, .07), skinMat, V(0, 1.57, -.005))
    const S = [1, -1]
    const joints = S.map(s => ({ s, A: V(s * .205, 1.415, 0), E: V(s * .248, 1.135, -.012), W: V(s * .272, .885, .018), H: V(s * .09, .885, 0), K: V(s * .1, .5, .012), N: V(s * .096, .1, -.006) }))
    for (const { s, A, E, W, H, K, N } of joints) {
      place(add(capsule(.042, .05, A.distanceTo(E)), skinMat), E, A, .5)
      place(add(capsule(.03, .041, E.distanceTo(W)), skinMat), W, E, .5)
      add(ell(.028, .056, .019), skinMat, V(s * .278, .82, .026))
      place(add(capsule(.056, .088, H.distanceTo(K)), skinMat), K, H, .5)
      place(add(capsule(.036, .056, K.distanceTo(N)), skinMat), N, K, .5)
      add(ell(.04, .03, .092), skinMat, V(s * .1, .04, .04))
    }

    /* Músculos: un material por grupo, para pintarlos juntos */
    const GROUPS = ['pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'core', 'pierna']
    const mats: Record<string, THREE.MeshPhysicalMaterial> = {}
    for (const g of GROUPS) mats[g] = new THREE.MeshPhysicalMaterial({ color: '#2e6a5d', roughness: .38, clearcoat: .7, clearcoatRoughness: .3, sheen: .4, sheenColor: new THREE.Color('#9ff5e0'), emissive: new THREE.Color('#e2f53c'), emissiveIntensity: 0 })
    const hits: THREE.Mesh[] = []
    const mus = (g: string, geo: THREE.BufferGeometry, p?: THREE.Vector3) => { const m = add(geo, mats[g], p); m.userData.g = g; hits.push(m); return m }
    for (const { s, A, E, H, K, N } of joints) {
      const pec = mus('pecho', ell(.086, .058, .036), skin(s * .082, 1.35, 1, -.012)); pec.rotation.set(-.12, s * .28, s * -.16)
      mus('hombro', ell(.056, .066, .058), V(s * .206, 1.428, .002)).rotation.z = s * -.35
      place(mus('biceps', ell(.037, .088, .034)), A, E, .5, V(s * .004, 0, .027))
      place(mus('triceps', ell(.039, .095, .035)), A, E, .46, V(s * .006, 0, -.03))
      const lat = mus('espalda', ell(.072, .13, .036), skin(s * .095, 1.27, -1, -.016)); lat.rotation.set(.1, s * -.35, s * .22)
      mus('espalda', ell(.026, .09, .022), skin(s * .032, 1.07, -1, -.008))
      const obl = mus('core', ell(.032, .075, .05), skin(s * .118, 1.12, 1, -.03)); obl.rotation.set(0, s * .5, s * .08)
      mus('pierna', ell(.088, .082, .066), V(s * .074, .89, -.058))
      place(mus('pierna', ell(.062, .15, .046)), H, K, .45, V(s * .004, 0, .044))
      place(mus('pierna', ell(.036, .07, .036)), H, K, .78, V(s * -.028, 0, .04))
      place(mus('pierna', ell(.056, .15, .042)), H, K, .5, V(0, 0, -.046))
      place(mus('pierna', ell(.043, .1, .04)), K, N, .28, V(0, 0, -.03))
      for (const [y, w] of [[1.245, .05], [1.182, .052], [1.118, .052], [1.05, .048]]) {
        const b = mus('core', new RoundedBoxGeometry(w, .052, .03, 3, .013), skin(s * .031, y, 1, -.008)); b.rotation.y = s * .12
      }
    }
    const trap = mus('espalda', ell(.11, .085, .034), skin(0, 1.43, -1, -.02)); trap.rotation.x = .25

    /* Piso: sombra suave y un anillo que late */
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d')!
    const grad = cx.createRadialGradient(128, 128, 0, 128, 128, 128); grad.addColorStop(0, 'rgba(0,0,0,.75)'); grad.addColorStop(.55, 'rgba(0,0,0,.35)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = grad; cx.fillRect(0, 0, 256, 256)
    const shadowTex = new THREE.CanvasTexture(cv)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = .002; scene.add(floor)
    const ringMat = new THREE.MeshBasicMaterial({ color: '#e2f53c', transparent: true, opacity: .5, depthWrite: false })
    const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .43, 96), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = .004; scene.add(ring)
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(.5, .503, 96), new THREE.MeshBasicMaterial({ color: '#3fe0c0', transparent: true, opacity: .25, depthWrite: false })); ring2.rotation.x = -Math.PI / 2; ring2.position.y = .004; scene.add(ring2)
    geos.push(floor.geometry, ring.geometry, ring2.geometry)

    /* Cámara: gira alrededor, sin desplazar, con un poco de zoom */
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, .8, 0); controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = .08
    controls.minDistance = 2.6; controls.maxDistance = 5.4; controls.minPolarAngle = 1.05; controls.maxPolarAngle = 1.85; controls.rotateSpeed = .8
    controls.autoRotate = !calm; controls.autoRotateSpeed = .7; controls.update()
    renderer.domElement.style.touchAction = 'pan-y'

    let selected: string | null = null, hover: string | null = null, goal: number | null = null
    const paint = () => { for (const g of GROUPS) { const m = mats[g], on = g === selected, h = g === hover
      m.color.set(on ? '#e2f53c' : h ? '#4a9a86' : '#2e6a5d'); m.emissive.set(on ? '#b8cc1f' : '#e2f53c'); m.emissiveIntensity = on ? .35 : h ? .12 : 0 } }
    const stop = () => { controls.autoRotate = false }
    api.current = {
      select: g => { selected = g; paint() },
      turn: v => { goal = AZ[v]; stop() },
    }

    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2()
    const hit = (e: PointerEvent) => { const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); return (ray.intersectObjects(hits, false)[0]?.object.userData.g as string | undefined) ?? null }
    let down: { x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; stop() }
    const onUp = (e: PointerEvent) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7) { const g = hit(e); if (g) pick.current(g) } down = null }
    const onMove = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.buttons) return; const g = hit(e); if (g !== hover) { hover = g; paint(); renderer.domElement.style.cursor = g ? 'pointer' : 'grab'; hov.current?.(g) } }
    const onLeave = () => { if (hover) { hover = null; paint(); hov.current?.(null) } }
    const cnv = renderer.domElement
    cnv.addEventListener('pointerdown', onDown); cnv.addEventListener('pointerup', onUp); cnv.addEventListener('pointermove', onMove); cnv.addEventListener('pointerleave', onLeave)

    const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
    const ro = new ResizeObserver(fit); ro.observe(el); fit()

    const sph = new THREE.Spherical(), off = new THREE.Vector3(), clock = new THREE.Clock()
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop); if (document.hidden) return
      const t = clock.getElapsedTime()
      if (goal != null) {
        off.copy(camera.position).sub(controls.target); sph.setFromVector3(off)
        let d = goal - sph.theta; d = Math.atan2(Math.sin(d), Math.cos(d))
        sph.theta += d * (calm ? 1 : .14); off.setFromSpherical(sph); camera.position.copy(controls.target).add(off)
        if (Math.abs(d) < .002) goal = null
      }
      if (selected && !calm) mats[selected].emissiveIntensity = .28 + .14 * Math.sin(t * 3.2)
      const k = calm ? 0 : (t * .5) % 1
      ring.scale.setScalar(1 + k * .35); ringMat.opacity = .55 * (1 - k)
      controls.update(); renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); api.current = null
      cnv.removeEventListener('pointerdown', onDown); cnv.removeEventListener('pointerup', onUp); cnv.removeEventListener('pointermove', onMove); cnv.removeEventListener('pointerleave', onLeave)
      geos.forEach(g => g.dispose()); Object.values(mats).forEach(m => m.dispose()); skinMat.dispose(); ringMat.dispose(); shadowTex.dispose(); env.dispose(); pmrem.dispose(); room.dispose()
      renderer.dispose(); el.removeChild(cnv)
    }
  }, [])

  useEffect(() => { api.current?.select(value) }, [value])
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } api.current?.turn(view) }, [view])
  return <div ref={host} className="h-[460px] w-full" role="img" aria-label="Cuerpo 3D: toca un músculo para ver sus ejercicios" />
}
