import { beam, dwell } from './models'

function positive(...values: number[]) {
  if (values.some((value) => !Number.isFinite(value) || value <= 0))
    throw Error('请输入大于零的有限数值')
}
function nonnegative(...values: number[]) {
  if (values.some((value) => !Number.isFinite(value) || value < 0))
    throw Error('请输入非负有限数值')
}
export function exposure(kV: number, pA: number, seconds: number) {
  nonnegative(seconds)
  const { powerW, particlesPerSecond } = beam(kV, pA)
  return {
    power: powerW * 1e6,
    charge: (pA * seconds) / 1000,
    energy: powerW * seconds * 1e6,
    particles: particlesPerSecond * seconds,
  }
}
export function imaging(
  kV: number,
  pA: number,
  us: number,
  nx: number,
  ny: number,
  frames: number,
  hfw: number,
  efficiency: number,
  k?: number,
) {
  positive(us, nx, ny, frames, hfw)
  if (k !== undefined) positive(k)
  if (![nx, ny, frames].every(Number.isSafeInteger))
    throw Error('像素和帧数须为整数')
  if (!(efficiency >= 0 && efficiency <= 1))
    throw Error('探测比例需在 0–1 之间')
  const frame = nx * ny * us * 1e-6
  const total = exposure(kV, pA, frame * frames)
  const perPixel = dwell(pA, us)
  const area = (hfw ** 2 * ny) / nx
  return {
    ...total,
    frame,
    area,
    perPixel,
    dose: total.particles / (area * 1e6),
    snr: Math.sqrt(perPixel * frames * efficiency),
    volume: k === undefined ? NaN : total.charge * k,
  }
}
export function removal(
  area: number,
  target: number,
  kRef: number,
  kMaterial: number,
  pA: number,
) {
  positive(area, target, kRef, kMaterial, pA)
  const volume = area * target
  const charge = volume / kMaterial
  return {
    multiplier: kRef / kMaterial,
    z: (target * kRef) / kMaterial,
    volume,
    charge,
    seconds: (charge * 1000) / pA,
  }
}
export function calibration(volume: number, seconds: number, pA: number) {
  positive(volume, seconds, pA)
  return volume / ((seconds * pA) / 1000)
}
export function segmented(
  kV: number,
  pA: number,
  on: number,
  interval: number,
  gap: number,
  eta: number,
  resistance: number,
  capacity: number,
  k?: number,
) {
  positive(on, interval, resistance, capacity)
  if (k !== undefined) positive(k)
  nonnegative(gap)
  if (!(eta >= 0 && eta <= 1)) throw Error('吸收比例需在 0–1 之间')
  const segments = Math.ceil(on / interval)
  if (segments > 256) throw Error('每个方案最多比较 256 段')
  const total = exposure(kV, pA, on)
  const steady = eta * total.power * 1e-6 * resistance
  const tau = resistance * capacity
  const points = [{ t: 0, temp: 0 }]
  const checks: number[] = []
  let t = 0,
    temp = 0,
    peak = 0
  function advance(duration: number, target: number) {
    for (let i = 1; i <= 20; i++)
      points.push({
        t: t + (duration * i) / 20,
        temp: target + (temp - target) * Math.exp((-duration * i) / (20 * tau)),
      })
    t += duration
    temp = points[points.length - 1].temp
    peak = Math.max(peak, temp)
  }
  for (let n = 0; n < segments; n++) {
    advance(Math.min(on - n * interval, interval), steady)
    checks.push(t)
    if (n < segments - 1 && gap > 0) advance(gap, 0)
  }
  return {
    ...total,
    points,
    checks,
    peak,
    elapsed: t,
    seconds: on,
    shot: exposure(kV, pA, Math.min(interval, on)),
    volume: k === undefined ? NaN : k * total.charge,
  }
}
const rad = Math.PI / 180
export function walls(
  h: number,
  top: number,
  bottom: number,
  betaA: number,
  betaB: number,
  ref: number,
  mount: number,
) {
  positive(h, top, bottom)
  if (![betaA, betaB, ref, mount].every(Number.isFinite))
    throw Error('角度须为有限值')
  const alpha = Math.atan2(bottom - top, 2000 * h) / rad
  if (Math.max(Math.abs(alpha - betaA), Math.abs(alpha - betaB)) >= 89)
    throw Error('残余角超出模型范围')
  const offsetA = 1000 * h * Math.tan((alpha - betaA) * rad)
  const offsetB = 1000 * h * Math.tan((alpha - betaB) * rad)
  const after = top + offsetA + offsetB
  return {
    alpha,
    offsetA,
    offsetB,
    after,
    possible: after > 0,
    tiltA: ref + mount - betaA,
    tiltB: ref + mount + betaB,
  }
}
export function interfaceDose(
  kA: number,
  kB: number,
  area: number,
  z: number,
  fraction: number,
  pA: number,
  compensated: boolean,
) {
  positive(kA, kB, area, z, pA)
  if (!(fraction >= 0 && fraction <= 1)) throw Error('比例超出范围')
  const qA = z / kA,
    qB = compensated ? z / kB : qA
  const charge = area * (fraction * qA + (1 - fraction) * qB)
  return {
    qA,
    qB,
    charge,
    hA: z,
    hB: compensated ? z : qB * kB,
    time: (charge * 1000) / pA,
  }
}
export const numberText = (x: number) =>
  Number.isFinite(x)
    ? Number(x.toPrecision(4)).toLocaleString('en-US', {
        maximumSignificantDigits: 4,
      })
    : '—'
