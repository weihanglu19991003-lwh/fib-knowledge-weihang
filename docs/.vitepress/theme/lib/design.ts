import { bridgeGeometry, pillar } from './specimens'
export type Kind = 'pillar' | 'dog' | 'ptp'
export type Design = {
  kind: Kind
  v: Record<string, number>
  phase: string
  pitch: number
  dwell: number
  pa: number
  passes: number
  reverse: boolean
  style: 'raster' | 'rings' | 'spiral'
  beam: number
  tail: number
}
export type Point = { x: number; y: number; gate: boolean; us: number }
type XY = { x: number; y: number }
// Flatten only the M/H/V/A/Q/Z vocabulary produced by our two closed contour generators.
export function flatten(path: string): XY[] {
  const tokens = path.match(/[A-Z]|[-+]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?/gi)!
  let i = 0
  const n = () => Number(tokens[i++]),
    points: XY[] = []
  const add = (x: number, y: number) => points.push({ x, y })
  while (i < tokens.length) {
    const command = tokens[i++],
      p = points.at(-1)!
    if (command === 'M') add(n(), n())
    else if (command === 'H') add(n(), p.y)
    else if (command === 'V') add(p.x, n())
    else if (command === 'A') {
      const r = n()
      n()
      n()
      n()
      const sweep = n(),
        x = n(),
        y = n()
      const sign = sweep ? 1 : -1,
        cx = (p.x + x - sign * (y - p.y)) / 2,
        cy = (p.y + y + sign * (x - p.x)) / 2
      const start = Math.atan2(p.y - cy, p.x - cx),
        count = Math.max(4, Math.ceil(Math.PI / 2 / Math.sqrt(0.0008 / r)))
      for (let j = 1; j < count; j++) {
        const a = start + (sign * j * Math.PI) / (2 * count)
        add(cx + r * Math.cos(a), cy + r * Math.sin(a))
      }
      add(x, y)
    } else if (command === 'Q') {
      const cx = n(),
        cy = n(),
        x = n(),
        y = n(),
        count = Math.max(
          8,
          Math.ceil(Math.sqrt(Math.hypot(cx - p.x, cy - p.y) / 0.0004)),
        )
      for (let j = 1; j <= count; j++) {
        const t = j / count,
          s = 1 - t
        add(
          s * s * p.x + 2 * s * t * cx + t * t * x,
          s * s * p.y + 2 * s * t * cy + t * t * y,
        )
      }
    } else if (command === 'Z') add(points[0].x, points[0].y)
    else throw Error('未识别的轮廓段')
  }
  return points
}
function edges(path: string) {
  const points = flatten(path)
  const first = points[0],
    last = points.at(-1)!
  if (first.x !== last.x || first.y !== last.y) throw Error('轮廓未闭合')
  const turn = (a: XY, b: XY, c: XY) =>
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
  for (let i = 1; i < points.length; i++)
    for (let j = i + 2; j < points.length; j++) {
      const a = points[i - 1],
        b = points[i],
        c = points[j - 1],
        d = points[j]
      if (
        turn(a, b, c) * turn(a, b, d) < 0 &&
        turn(c, d, a) * turn(c, d, b) < 0
      )
        throw Error('轮廓自交')
    }
  return points.slice(1).map((q, i) => {
    const p = points[i],
      dx = q.x - p.x,
      dy = q.y - p.y
    return { p, q, dx, dy, len: dx * dx + dy * dy }
  })
}
function clearance(x: number, y: number, segments: ReturnType<typeof edges>) {
  let inside = false,
    dist2 = Infinity
  for (const { p, q, dx, dy, len } of segments) {
    if (p.y > y !== q.y > y && x < p.x + ((y - p.y) * dx) / dy) inside = !inside
    const ux = x - p.x,
      uy = y - p.y,
      t = len ? Math.max(0, Math.min(1, (ux * dx + uy * dy) / len)) : 0
    dist2 = Math.min(dist2, (ux - t * dx) ** 2 + (uy - t * dy) ** 2)
  }
  return (inside ? -1 : 1) * Math.sqrt(dist2)
}
const maxVisits = 200000
export function makeDesign(d: Design) {
  const { v } = d,
    step = d.pitch / 1000
  if (
    ![step, d.dwell, d.pa, v.h, v.margin, d.beam, d.tail].every(
      (n) => Number.isFinite(n) && n > 0,
    ) ||
    !Number.isInteger(d.passes) ||
    d.passes < 1 ||
    d.passes > 32
  )
    throw Error('检查正的尺寸、步长、束流、驻留及 1–32 遍')
  if (!['粗加工', '过渡加工', '精加工'].includes(d.phase))
    throw Error('无效加工阶段')
  let width: number,
    height: number,
    cy = 0,
    paths: string[] = [],
    r0 = 0,
    r1 = 0
  let interfaceX = Infinity
  let distance: (x: number, y: number) => number
  if (d.kind === 'pillar') {
    const g = pillar(v.d, v.out, v.h, v.angle, v.damage)
    r0 = Math.max(v.d / 2, g.bottom)
    r1 = v.out / 2
    if (r0 + v.margin >= r1) throw Error('余量与柱底超出外圈')
    width = height = v.out
    distance = (x, y) => Math.hypot(x, y) - r0
    paths = [
      `M ${-r0} 0 a ${r0} ${r0} 0 1 0 ${2 * r0} 0 a ${r0} ${r0} 0 1 0 ${-2 * r0} 0 Z`,
    ]
  } else {
    const cup = d.kind === 'ptp'
    if (
      cup &&
      (!(v.arm > 0 && v.base > 0) ||
        v.rise - v.g / 2 <= v.r ||
        v.arm < 0.02 ||
        v.base < 0.02)
    )
      throw Error('两臂、内腔或支撑尺寸不足')
    const g = bridgeGeometry(v, cup)
    if (cup) {
      interfaceX = g.outer * (v.interface / 50 - 1)
      if (
        !Number.isFinite(interfaceX) ||
        v.interface < 0 ||
        v.interface > 100 ||
        !(Number.isFinite(v.relativeDose ?? 1) && (v.relativeDose ?? 1) > 0)
      )
        throw Error('界面位置或驻留倍率无效')
    }
    paths = [g.outline, ...(g.hole ? [g.hole] : [])]
    const outside = edges(g.outline)
    const hole = g.hole ? edges(g.hole) : null
    width = 2 * g.outer + 4 * v.margin
    height = g.floor - g.top + 4 * v.margin
    cy = (g.floor + g.top) / 2
    distance = (x, y) => {
      const body = clearance(x, y, outside)
      return (hole ? Math.max(body, -clearance(x, y, hole)) : body) - 0.0002
    }
  }
  const nx = Math.ceil(width / step),
    ny = Math.ceil(height / step)
  if (!Number.isSafeInteger(nx * ny) || nx * ny > 400000)
    throw Error('网格超过 40 万像素，请增大物理 Pitch 或缩小尺寸')
  const xmin = (-nx * step) / 2,
    ymin = cy - (ny * step) / 2
  const inside = (x: number, y: number) => {
    const s = distance(x, y)
    return (
      s > 0 &&
      (d.phase === '粗加工'
        ? s > v.margin
        : d.phase === '过渡加工'
          ? s > v.margin * 0.4 && s <= v.margin
          : s <= v.margin * 0.4)
    )
  }
  const visits: Point[] = []
  function point(x: number, y: number, gate: boolean) {
    if (visits.length >= maxVisits)
      throw Error('单遍超过 20 万访问点，请增大 Pitch')
    visits.push({
      x,
      y,
      gate,
      us: gate ? d.dwell * (x >= interfaceX ? (v.relativeDose ?? 1) : 1) : 0,
    })
  }
  if (d.kind === 'pillar' && d.style !== 'raster') {
    const lo =
      d.phase === '粗加工'
        ? r0 + v.margin
        : d.phase === '过渡加工'
          ? r0 + v.margin * 0.4
          : r0
    const hi =
      d.phase === '粗加工'
        ? r1
        : d.phase === '过渡加工'
          ? r0 + v.margin
          : r0 + v.margin * 0.4
    if (hi - lo < step / 2) throw Error('当前余量带过窄，请减小 Pitch')
    if (d.style === 'rings') {
      for (let r = lo + step / 2; r < hi; r += step) {
        const count = Math.max(3, Math.ceil((2 * Math.PI * r) / step))
        point(r, 0, false)
        for (let j = 0; j < count; j++) {
          const a = (2 * Math.PI * j) / count
          point(r * Math.cos(a), r * Math.sin(a), true)
        }
      }
    } else {
      let a = 0,
        r = lo + step / 2
      point(r, 0, false)
      while (r < hi) {
        point(r * Math.cos(a), r * Math.sin(a), true)
        a += step / Math.hypot(r, step / (2 * Math.PI))
        r = lo + step / 2 + (step * a) / (2 * Math.PI)
      }
    }
  } else {
    for (let j = 0; j < ny; j++) {
      let previous = false
      for (let k = 0; k < nx; k++) {
        const i = j % 2 ? nx - 1 - k : k,
          x = xmin + (i + 0.5) * step,
          y = ymin + (j + 0.5) * step
        const active =
          (d.kind !== 'pillar' || Math.hypot(x, y) <= r1) &&
          Math.abs(x) <= width / 2 &&
          Math.abs(y - cy) <= height / 2 &&
          inside(x, y)
        if (active) {
          if (!previous) point(x, y, false)
          point(x, y, true)
        }
        previous = active
      }
    }
  }
  if (!visits.length) throw Error('当前区域没有采样点，请减小 Pitch 或调整余量')
  if (d.reverse) {
    const chunks: Point[][] = []
    for (const p of visits) {
      if (!p.gate) chunks.push([])
      else chunks.at(-1)!.push(p)
    }
    visits.length = 0
    for (const c of chunks.reverse()) {
      c.reverse()
      point(c[0].x, c[0].y, false)
      for (const p of c) visits.push(p)
    }
  }
  if (visits.length * d.passes > maxVisits)
    throw Error('多遍合计超过 20 万访问点，请增大步长或减少遍数')
  const mask = new Uint8Array(nx * ny),
    dose = new Float64Array(nx * ny)
  if (d.kind === 'pillar' && d.style !== 'raster') {
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x = xmin + (i + 0.5) * step,
          y = ymin + (j + 0.5) * step
        mask[j * nx + i] = Number(Math.hypot(x, y) <= r1 && inside(x, y))
      }
  }
  const points: Point[] = []
  let us = 0,
    edge = Infinity,
    open = 0
  for (let pass = 0; pass < d.passes; pass++)
    for (const p of visits) {
      points.push(p)
      if (!p.gate) continue
      const i = Math.floor((p.x - xmin) / step),
        j = Math.floor((p.y - ymin) / step),
        idx = j * nx + i
      if (d.kind !== 'pillar' || d.style === 'raster') mask[idx] = 1
      dose[idx] += p.us
      us += p.us
      open++
      if (!pass) edge = Math.min(edge, distance(p.x, p.y))
    }
  return {
    d,
    nx,
    ny,
    step,
    xmin,
    ymin,
    paths,
    points,
    open,
    us,
    charge: us * d.pa * 1e-9,
    edge,
    mask,
    dose,
  }
}
export type Plan = ReturnType<typeof makeDesign>
