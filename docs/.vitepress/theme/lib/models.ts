/** SI elementary charge, exact by the 2019 SI definition. All model inputs have explicit units. */
export const E_CHARGE = 1.602176634e-19
function finite(...xs: number[]) { if (xs.some(x => !Number.isFinite(x))) throw new RangeError('输入必须是有限数值') }
function nonnegative(...xs: number[]) { finite(...xs); if (xs.some(x => x < 0)) throw new RangeError('输入不能为负数') }
export function beam(kV: number, pA: number) {
  nonnegative(kV, pA)
  return { energyEV: kV * 1000, particlesPerSecond: pA * 1e-12 / E_CHARGE, powerW: kV * pA * 1e-9 }
}
export function landingEnergy(kV: number, sampleV: number) {
  nonnegative(kV); finite(sampleV)
  const energyEV = 1000 * kV + sampleV
  return { energyEV, reachesSample: energyEV > 0 }
}
export function geometry(tiltDeg: number) {
  finite(tiltDeg)
  if (tiltDeg < 0 || tiltDeg > 90) throw new RangeError('倾角需为 0–90°')
  return { semAngle: tiltDeg, fibAngle: Math.abs(52 - tiltDeg) }
}
/** Per-wall taper; symmetric two-sided lamella, both walls compensated equally. */
export function taper(heightUm: number, initialDeg: number, compensationDeg: number) {
  nonnegative(heightUm); finite(initialDeg, compensationDeg)
  if (Math.abs(initialDeg) >= 45 || Math.abs(compensationDeg) >= 45) throw new RangeError('模型限于小于 45° 的角度')
  const residualDeg = initialDeg - compensationDeg
  if (Math.abs(residualDeg) >= 89) throw new RangeError('残余角超出模型范围')
  return { residualDeg, bottomMinusTopNm: 2 * heightUm * 1000 * Math.tan(residualDeg * Math.PI / 180) }
}
export function dwell(pA: number, us: number) { nonnegative(pA, us); return pA * us * 1e-18 / E_CHARGE }
export function pitch(diameterNm: number, overlapPercent: number) {
  nonnegative(diameterNm); finite(overlapPercent)
  if (diameterNm === 0 || overlapPercent < 0 || overlapPercent >= 100) throw new RangeError('束斑须大于零，重叠率为 0–<100%')
  return diameterNm * (1 - overlapPercent / 100)
}
export function gaussianDensity(pA: number, sigmaNm: number, rNm = 0) {
  nonnegative(pA); finite(sigmaNm, rNm)
  if (sigmaNm <= 0) throw new RangeError('σ 须大于零')
  return pA / (2 * Math.PI * sigmaNm ** 2) * Math.exp(-(rNm ** 2) / (2 * sigmaNm ** 2))
}
export function damageFraction(diameterNm: number, layerNm: number) {
  nonnegative(diameterNm, layerNm)
  if (diameterNm === 0) throw new RangeError('柱径须大于零')
  return 1 - (Math.max(0, diameterNm - 2 * layerNm) / diameterNm) ** 2
}
/** Pedagogical normalized Gaussian plus wider tail, unit integral, not a calibrated beam. */
export function profile(x: number, sigma: number, tailFraction: number) {
  finite(x, sigma, tailFraction)
  if (sigma <= 0 || tailFraction < 0 || tailFraction > 1) throw new RangeError('无效束流参数')
  const g = (s: number) => Math.exp(-x * x / (2 * s * s)) / (Math.sqrt(2 * Math.PI) * s)
  return (1 - tailFraction) * g(sigma) + tailFraction * g(sigma * 4)
}

/** Uniform interior lattice, one charge state, no edge effects or blanking. */
export function scanDose(diameterNm: number, overlapX: number, overlapY: number, currentPA: number, referenceUs: number, fixedDose: boolean) {
  const px = pitch(diameterNm, overlapX)
  const py = pitch(diameterNm, overlapY)
  const referenceArea = (diameterNm / 2) ** 2
  const dwellUs = fixedDose ? referenceUs * px * py / referenceArea : referenceUs
  return { px, py, dwellUs, ionsPerNm2: dwell(currentPA, dwellUs) / (px * py) }
}

/** Dimensionless Gaussian sum of a periodic lattice, with terms about 5 σ from the sample. */
export function gaussianLatticeFactor(position: number, pitchNm: number, sigmaNm: number) {
  finite(position, pitchNm, sigmaNm)
  if (pitchNm <= 0 || sigmaNm <= 0) throw new RangeError('步长和 σ 须大于零')
  const nearest = Math.round(position / pitchNm)
  const neighbors = Math.ceil(5 * sigmaNm / pitchNm)
  let sum = 0
  for (let index = nearest - neighbors; index <= nearest + neighbors; index++) {
    const distance = (position - index * pitchNm) / sigmaNm
    sum += Math.exp(-distance * distance / 2)
  }
  return sum
}
