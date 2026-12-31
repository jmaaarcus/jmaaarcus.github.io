import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

type Group = T.Group
type Paint = number | T.Material
const ivory = 0xfff1d5,
  putty = 0xc1b49d,
  black = 0x252527,
  orange = 0xff5629
const material = (p: Paint) =>
  typeof p !== 'number' ? p : new T.MeshStandardMaterial({ color: p, roughness: 0.64 })

function group(parent: Group, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

function part(parent: Group, geometry: T.BufferGeometry, paint: Paint, x: number, y: number, z: number) {
  const m = new T.Mesh(geometry, material(paint))
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  return m
}

function box(
  g: Group,
  p: Paint,
  w: number,
  h: number,
  d: number,
  r: number,
  x: number,
  y: number,
  z: number,
  steps = 3,
) {
  return part(g, new RoundedBoxGeometry(w, h, d, steps, r), p, x, y, z)
}

function oval(g: Group, p: Paint, w: number, h: number, d: number, x: number, y: number, z: number) {
  const m = part(g, new T.SphereGeometry(1, 44, 28), p, x, y, z)
  m.scale.set(w / 2, h / 2, d / 2)
  return m
}

// An extruded panel with independent corner and edge radii, facing +Z.
function panel(
  g: Group,
  p: Paint,
  w: number,
  h: number,
  d: number,
  r: number,
  x: number,
  y: number,
  z: number,
  bevel = 0.018,
) {
  const a = w / 2 - bevel,
    b = h / 2 - bevel,
    c = r - bevel
  const s = new T.Shape()
  s.moveTo(-a + c, -b)
  s.lineTo(a - c, -b)
  s.absarc(a - c, -b + c, c, -Math.PI / 2, 0)
  s.lineTo(a, b - c)
  s.absarc(a - c, b - c, c, 0, Math.PI / 2)
  s.lineTo(-a + c, b)
  s.absarc(-a + c, b - c, c, Math.PI / 2, Math.PI)
  s.lineTo(-a, -b + c)
  s.absarc(-a + c, -b + c, c, Math.PI, Math.PI * 1.5)
  const shape = new T.ExtrudeGeometry(s, {
    depth: d,
    curveSegments: 10,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
  })
  return part(g, shape.translate(0, 0, -d / 2), p, x, y, z)
}

function cord(g: Group, paint: Paint, r: number, points: number[][]) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  return part(g, new T.TubeGeometry(curve, 90, r, 12, false), paint, 0, 0, 0)
}

function face(g: Group) {
  const canvas = typeof document === 'undefined'
    ? new OffscreenCanvas(800, 600)
    : document.createElement('canvas')
  canvas.width = 800
  canvas.height = 600
  const ctx = canvas.getContext('2d')!
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  // Curved CRT glass. Clip the four corners in the screen texture.
  const geo = new T.PlaneGeometry(2.96, 2.21, 36, 30)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / 1.48,
      v = pos.getY(i) / 1.105
    pos.setXYZ(
      i,
      pos.getX(i) * (1 - 0.032 * v * v),
      pos.getY(i) * (1 - 0.043 * u * u),
      0.106 * (1 - u * u) * (1 - v * v),
    )
  }
  const screen = part(g, geo, new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5 }), 0, 0.52, 1.637)
  screen.castShadow = false
  let previous = ''
  return (time: number, tapped: boolean, dx: number, dy: number) => {
    const blink = time > 0 && time % 4.8 > 4.65
    const px = Math.round(dx * 23),
      py = Math.round(dy * 16)
    const key = [blink, tapped, px, py].join()
    if (previous === key) return
    previous = key
    ctx.clearRect(0, 0, 800, 600)
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(0, 0, 800, 600, 72)
    ctx.clip()
    const light = ctx.createRadialGradient(420, 230, 40, 410, 250, 472)
    light.addColorStop(0, '#333734')
    light.addColorStop(0.78, '#1d2022')
    light.addColorStop(1, '#101213')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 800, 600)
    ctx.save()
    ctx.translate(px, py)
    ctx.fillStyle = '#ffdf47'
    ctx.shadowColor = '#ffd22999'
    ctx.shadowBlur = 24
    if (tapped) {
      ctx.fillStyle = '#ff7047'
      ctx.shadowColor = '#ff4417aa'
      const heart = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000']
      heart.forEach((row, y) =>
        [...row].forEach((n, x) => {
          if (n === '1') ctx.fillRect(400 + (x - 4) * 43, 298 + (y - 3) * 43, 44, 44)
        }),
      )
    } else {
      for (const x of [281, 461]) ctx.fillRect(x, blink ? 251 : 162, 58, blink ? 18 : 110)
      ctx.fillRect(223, 320, 46, 57)
      ctx.fillRect(531, 320, 46, 57)
      ctx.fillRect(269, 377, 53, 44)
      ctx.fillRect(478, 377, 53, 44)
      ctx.fillRect(322, 421, 156, 43)
      ctx.shadowBlur = 0
      ctx.fillStyle = '#ff9263'
      for (const x of [178, 554]) ctx.fillRect(x, 282, 68, 20)
    }
    ctx.restore()
    ctx.fillStyle = 'rgba(0,0,0,.15)'
    for (let y = 0; y < 600; y += 6) ctx.fillRect(0, y, 800, 2)
    const sheen = ctx.createLinearGradient(0, 0, 140, 390)
    sheen.addColorStop(0, 'rgba(255,255,255,0.22)')
    sheen.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = sheen
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(690, 0)
    ctx.quadraticCurveTo(120, 75, 0, 470)
    ctx.fill()
    ctx.restore()
    tex.needsUpdate = true
  }
}

function keyboard(machine: Group) {
  const kb = group(machine, -0.18, -1.89, 2.36)
  kb.rotation.set(0.18, -0.045, 0)
  box(kb, putty, 3.56, 0.2, 1.22, 0.085, 0, -0.065, 0)
  box(kb, ivory, 3.62, 0.22, 1.26, 0.095, 0, 0.01, 0)
  box(kb, 0x837d72, 3.39, 0.07, 1.065, 0.032, 0, 0.108, 0)
  const keycap = new RoundedBoxGeometry(0.212, 0.155, 0.212, 2, 0.038)
  const caps = [ivory, 0xe0d7c9, 0xff632f, 0xffc21a, 0x747976].map(material)
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
    [1, 1, 1, 6, 1, 1, 1, 1, 1],
  ]
  rows.forEach((row, j) => {
    let x = -1.645
    row.forEach((w, i) => {
      const accent = (j === 0 && i === 0) || (j === 2 && i === row.length - 1)
      const color = accent
        ? 2
        : w > 4
          ? 3
          : j === 3 && i >= 6
            ? 4
            : i === 0 || i === row.length - 1
              ? 1
              : 0
      const key = part(kb, keycap, caps[color], x + 0.1175 * w, 0.184, -0.37 + j * 0.246)
      key.scale.x = 1 + (w - 1) * 1.105
      x += 0.235 * w
    })
  })
  const mouse = group(machine, 2.15, -1.77, 1.76)
  mouse.rotation.y = 0.14
  box(mouse, 0x9f917b, 0.66, 0.19, 0.97, 0.095, 0, -0.085, 0)
  box(mouse, ivory, 0.68, 0.34, 1.02, 0.17, 0, 0.01, 0)
  box(mouse, 0xb4a894, 0.52, 0.055, 0.35, 0.026, 0, 0.16, -0.194)
  box(mouse, 0xe5dac6, 0.49, 0.084, 0.31, 0.04, 0, 0.175, -0.19)
  cord(machine, 0x514e45, 0.038, [
    [2.08, -1.76, 1.34],
    [2.1, -1.65, 0.72],
    [2.67, -1.61, 0.18],
    [2.78, -1.36, -0.58],
    [2.45, -1.12, -1.03],
    [1.12, -1.25, -1.6],
  ])
  cord(machine, putty, 0.043, [
    [-1.2, -1.89, 2.04],
    [-1.57, -1.86, 1.61],
    [-1.98, -1.69, 1.33],
    [-2.12, -1.42, 0.22],
    [-1.5, -1.3, -0.42],
  ])
}

export function computer(g: Group) {
  const plastic = new T.MeshStandardMaterial({ color: ivory, roughness: 0.48 })
  box(g, 0xb9ab95, 3.28, 0.37, 2.56, 0.13, 0, -1.79, -0.06)
  box(g, 0x817868, 3.38, 0.12, 2.52, 0.06, 0, -1.67, 0.05)
  box(g, 0xe2d6bc, 3.57, 3.53, 2.47, 0.25, 0, 0.116, -0.29, 6)
  box(g, 0x9e947e, 3.58, 3.57, 0.52, 0.19, 0, 0.12, 0.914)
  box(g, plastic, 3.68, 3.63, 0.59, 0.225, 0, 0.12, 1.208, 6)
  // Stepped monitor surround, then the smoked glass and animated pixels.
  panel(g, 0xc9bda3, 3.29, 2.56, 0.02, 0.325, 0, 0.52, 1.5, 0.053)
  panel(g, 0x80786c, 3.14, 2.41, 0.035, 0.28, 0, 0.52, 1.555, 0.044)
  panel(g, 0x222322, 3.025, 2.286, 0.046, 0.262, 0, 0.52, 1.582, 0.03)
  const animate = face(g)
  // Share each grille's geometry and material across its identical slots.
  const slots = (color: number, w: number, h: number, d: number, radius: number) => {
    const geometry = new RoundedBoxGeometry(w, h, d, 3, radius)
    const paint = material(color)
    return (x: number, y: number, z: number) => part(g, geometry, paint, x, y, z)
  }
  const upperVent = slots(0x655f54, 0.038, 0.8, 0.078, 0.019)
  const lowerVent = slots(0x4b463d, 0.03, 0.56, 0.072, 0.014)
  for (let i = 0; i < 10; i++) {
    const z = -1.08 + i * 0.158
    for (const side of [-1, 1]) {
      upperVent(side * 1.78, 1.17, z)
      lowerVent(side * 1.78, -1.086, z)
    }
  }
  const topVent = slots(0x766d5d, 0.075, 0.035, 0.64, 0.016)
  for (let i = 0; i < 13; i++) topVent(-1.02 + 0.17 * i, 1.881, -0.68)
  // Small power switch, indicator, disk drive and speaker slots.
  panel(g, 0x857867, 0.43, 0.43, 0.035, 0.1, -1.36, -1.185, 1.512)
  panel(g, orange, 0.338, 0.337, 0.093, 0.074, -1.36, -1.18, 1.581, 0.025)
  box(g, 0xffdec8, 0.033, 0.11, 0.025, 0.008, -1.36, -1.116, 1.651)
  const speaker = slots(0x756f62, 0.052, 0.295, 0.026, 0.012)
  for (let j = 0; j < 5; j++) speaker(-0.955 + 0.1 * j, -1.2, 1.505)
  panel(g, 0xa09785, 1.6, 0.216, 0.021, 0.074, 0.794, -1.075, 1.507)
  panel(g, 0x302f2c, 1.51, 0.124, 0.028, 0.054, 0.79, -1.081, 1.523)
  panel(g, 0xaaa18e, 0.35, 0.11, 0.022, 0.04, 1.345, -1.353, 1.52)
  oval(g, 0x4d483c, 0.107, 0.107, 0.048, 0.089, -1.353, 1.519)
  oval(g, new T.MeshBasicMaterial({ color: 0x94ff65 }), 0.075, 0.075, 0.047, 0.089, -1.353, 1.54)
  panel(g, 0x79756e, 2.62, 2.62, 0.06, 0.25, 0, 0.18, -1.52)
  panel(g, putty, 2.53, 2.53, 0.08, 0.23, 0, 0.18, -1.55)
  const rearVent = slots(0x655f54, 1.8, 0.065, 0.026, 0.012)
  for (let i = 0; i < 9; i++) rearVent(0, 0.94 - i * 0.164, -1.599)
  keyboard(g)
  return animate
}

export function koala(root: Group, withFolder = false) {
  const g = withFolder ? group(root, 0, 0.52, -0.6) : root
  const fur = 0xb1afc6
  for (const s of [-1, 1]) {
    oval(g, fur, 1.78, 1.86, 1.08, 1.58 * s, 0.81, -0.15)
    oval(g, 0xf9d0d2, 1.23, 1.26, 0.77, 1.63 * s, 0.82, 0.17)
    if (!withFolder) oval(g, fur, 1.07, 0.81, 1.34, s * 1.07, -1.43, 0.31)
  }
  oval(g, fur, 3.55, 3.05, 2.61, 0, 0.05, 0)
  oval(g, 0xfff5e2, 1.84, 1.29, 0.6, 0, -0.56, 1)
  oval(g, fur, 0.41, 0.72, 0.5, -0.19, 1.47, 0.03).rotation.z = 0.56
  oval(g, fur, 0.38, 0.65, 0.5, 0.15, 1.46, 0.025).rotation.z = -0.35
  for (const s of [-1, 1]) {
    oval(g, black, 0.296, 0.4, 0.25, 0.835 * s, 0.22, 1.134)
    oval(g, 0xffffff, 0.08, 0.094, 0.08, 0.835 * s - 0.034, 0.32, 1.23)
    oval(g, 0xff958e, 0.44, 0.216, 0.127, 1.04 * s, -0.166, 1.036).rotation.y = s * 0.45
  }
  oval(
    g,
    new T.MeshStandardMaterial({ color: 0x242129, roughness: 0.34 }),
    0.933,
    1.009,
    0.72,
    0,
    -0.12,
    1.385,
  )
  cord(g, black, 0.035, [
    [-0.225, -0.722, 1.29],
    [0, -0.835, 1.27],
    [0.225, -0.722, 1.29],
  ])
  if (!withFolder) return

  // An open manila folder with two loose sheets tucked behind the front flap.
  const folder = group(g, 0, -1.85, 1)
  panel(folder, 0xe69713, 3.9, 1.64, 0.12, 0.16, 0, -0.02, 0)
  panel(folder, 0xe69713, 1.15, 0.49, 0.11, 0.12, -1.37, 0.8, 0)
  panel(folder, 0xfff9e9, 3.52, 1.43, 0.044, 0.08, 0, 0.01, 0.14, 0.009).rotation.z = 0.121
  panel(folder, 0xfffefa, 3.49, 1.38, 0.044, 0.08, 0, 0, 0.25, 0.009).rotation.z = -0.091
  panel(folder, 0xffc426, 3.98, 1.34, 0.14, 0.18, 0, -0.2, 0.45, 0.042)
  for (const side of [-1, 1]) {
    oval(folder, fur, 0.88, 0.76, 0.93, side * 1.64, 0.42, 0.38).rotation.z = side * 0.48
  }

  // A small, raised PDF label and a decorative barcode.
  panel(folder, ivory, 2.25, 0.69, 0.036, 0.09, 0, -0.2, 0.55, 0.008)
  const label = document.createElement('canvas')
  label.width = 640
  label.height = 164
  const ctx = label.getContext('2d')!
  ctx.fillStyle = '#252527'
  ctx.font = 'bold 128px Arial, sans-serif'
  ctx.fillText('PDF', 10, 128)
  let x = 334
  for (const w of [7, 15, 4, 6, 15, 4, 9, 9, 5, 14, 6, 4, 9, 5, 15, 4, 7, 7, 12]) {
    ctx.fillRect(x, 31, w, 103)
    x += w + 7
  }
  const map = new T.CanvasTexture(label)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const ink = part(folder, new T.PlaneGeometry(2.04, 0.52), new T.MeshBasicMaterial({ map, alphaTest: 0.5 }), 0, -0.2, 0.58)
  ink.castShadow = false
}

export function lilypad(root: Group) {
  const g = group(root)
  g.rotation.z = -0.21
  const green = 0x167452
  panel(g, green, 2.89, 3.7, 0.1, 0.22, 0, 0, -0.26, 0.045)
  panel(g, ivory, 2.8, 3.56, 0.37, 0.2, 0.025, -0.01, 0, 0.04)
  for (let i = 0; i < 4; i++)
    panel(g, 0xddd1b6, 2.807, 3.575, 0.016, 0.211, 0.024, 0, -0.14 + i * 0.074, 0.002)
  panel(g, 0x1ba267, 2.91, 3.71, 0.135, 0.24, 0, 0, 0.251, 0.047)
  box(g, green, 0.27, 3.7, 0.692, 0.124, -1.322, 0, 0)
  panel(g, green, 1.88, 1.88, 0.049, 0.93, 0.068, 0.128, 0.367)
  for (let i = -2; i <= 2; i++) {
    const petal = group(g, 0.058, -0.165, 0.493)
    petal.rotation.z = i * 0.602
    oval(
      petal,
      i === 0 ? 0xfff7db : i % 2 ? 0xffc3ce : 0xfff2dc,
      0.5,
      1.09,
      0.233,
      0,
      0.31,
      0.04 - Math.abs(i) * 0.041,
    )
  }
  oval(g, 0xffc634, 0.47, 0.36, 0.246, 0.064, -0.16, 0.64)
  box(g, 0xffbd22, 0.137, 3.77, 0.78, 0.043, 1.042, 0, 0.022)
  const pen = group(g, 1.83, 0.19, 0.24)
  pen.rotation.z = -0.14
  const cylinder = (p: number, rt: number, rb: number, h: number, y: number) =>
    part(pen, new T.CylinderGeometry(rt, rb, h, 32), p, 0, y, 0)
  cylinder(0xffb51b, 0.144, 0.144, 2.84, 0)
  cylinder(0xdde0dd, 0.148, 0.148, 0.162, 1.36)
  cylinder(0xff775b, 0.14, 0.14, 0.239, 1.56)
  cylinder(0xfce4bc, 0.146, 0.04, 0.38, -1.61)
  cylinder(black, 0.046, 0, 0.145, -1.858)
}

export function elan(root: Group) {
  const sheets = group(root, -0.12, 0, 0)
  sheets.rotation.z = 0.15
  const blue = 0x3054bb
  for (let i = 0; i < 4; i++) {
    const leaf = group(sheets, 0, 0, 0.09 * (i - 2))
    leaf.rotation.z = 0.102 * (i - 3)
    panel(leaf, [blue, 0xb1c7e1, 0xe2e4e0, 0xfff9e9][i], 2.72, 3.55, 0.09, 0.135, 0, 0, 0)
  }
  panel(sheets, blue, 1.56, 0.23, 0.05, 0.065, -0.19, 1.06, 0.16)
  for (const [index, width] of [2.02, 1.86, 1.15, 2.03, 1.88, 1.57].entries()) {
    const y = 0.55 - index * 0.285 - (index >= 3 ? 0.15 : 0)
    if (index === 1 || index === 4) {
      panel(sheets, 0xffda36, 1.25, 0.23, 0.035, 0.05, index === 1 ? -0.4 : 0.3, y, 0.161)
    }
    box(sheets, 0x39445e, width, 0.076, 0.052, 0.025, -1.01 + width / 2, y, 0.201)
  }
  for (const x of [-0.95, -0.72]) box(sheets, orange, 0.084, 0.67, 0.1, 0.04, x, 1.58, 0.22)
  box(sheets, orange, 0.315, 0.086, 0.1, 0.04, -0.835, 1.9, 0.22)
  const pencil = group(root, 1.05, -0.19, 0.55)
  pencil.rotation.z = -0.62
  box(pencil, 0xffb620, 0.36, 2.27, 0.36, 0.085, 0, 0, 0)
  box(pencil, 0xfd7972, 0.36, 0.36, 0.36, 0.09, 0, 1.35, 0)
  box(pencil, 0x8494aa, 0.4, 0.24, 0.4, 0.07, 0, 1.15, 0)
  part(pencil, new T.CylinderGeometry(0.181, 0.055, 0.4, 8), 0xf6c491, 0, -1.33, 0)
  part(pencil, new T.CylinderGeometry(0.065, 0.012, 0.16, 8), black, 0, -1.6, 0)
}


// A navy document with a raised fold and inset code brackets.
export function yeet(root: Group) {
  const page = group(root)
  page.rotation.z = 0.14
  function layer(points: number[][], color: number, depth: number, z: number, bevel: number) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
    const geometry = new T.ExtrudeGeometry(shape, {
      depth, bevelSegments: 5, bevelThickness: bevel, bevelSize: bevel,
    })
    part(page, geometry, color, 0, 0, z)
  }
  layer([[-1.32,-1.65],[1.32,-1.65],[1.32,.83],[.5,1.65],[-1.32,1.65]], 0x213d6c, .28, -.22, .12)
  layer([[.48,1.63],[.48,.86],[1.25,.86]], 0xffb43b, .12, .18, .062)
  for (const side of [-1, 1]) {
    for (const half of [-1, 1]) {
      const arm = box(page, ivory, .77, .22, .18, .088, side*.72, -.12+half*.215, .235)
      arm.rotation.z = -side * half * Math.PI/4
    }
  }
  box(page, 0xffb43b, .155, 1.28, .155, .072, 0, -.12, .23).rotation.z = -.27
  for (const x of [-.83,-.43,-.03]) {
    oval(page, ivory, .18, .18, .13, x, 1.18, .21)
  }
  box(page, 0x90bbee, 1.18, .122, .11, .053, -.36, -1.17, .21)
}
