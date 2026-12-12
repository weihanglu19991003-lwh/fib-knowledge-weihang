/** Paraxial, uniform-energy column. Quantities returned for display are in nm. */
export type ProbeInputs = {
  currentPA: number
  voltageKV: number
  brightness: number
  spreadEV: number
  sphericalMM: number
  chromaticMM: number
}
export const teachingProbe: ProbeInputs = {
  currentPA: 20,
  voltageKV: 5,
  brightness: 1e11,
  spreadEV: 0.6,
  sphericalMM: 2,
  chromaticMM: 2,
}

const h = 6.62607015e-34
const e = 1.602176634e-19
const mass = 9.1093837139e-31
const c = 299792458

export function wavelengthNM(volts: number) {
  const energy = e * volts
  return (
    (h * 1e9) /
    Math.sqrt(2 * mass * energy * (1 + energy / (2 * mass * c ** 2)))
  )
}

export function probeTerms(input: ProbeInputs, halfAngleMRad: number) {
  const angle = halfAngleMRad / 1000
  const volts = input.voltageKV * 1000
  const source =
    (2e9 * Math.sqrt((input.currentPA * 1e-12) / input.brightness)) /
    (Math.PI * angle)
  const diffraction = (0.61 * wavelengthNM(volts)) / angle
  const spherical = 0.5e6 * input.sphericalMM * angle ** 3
  const chromatic = (1e6 * input.chromaticMM * angle * input.spreadEV) / volts
  return {
    source,
    diffraction,
    spherical,
    chromatic,
    total: Math.hypot(source, diffraction, spherical, chromatic),
  }
}

/** d² = A/a² + C a² + S a⁶ with a in radians. Stable positive root for a⁴. */
export function optimumMRad(input: ProbeInputs) {
  const terms = probeTerms(input, 1000)
  const A = terms.source ** 2 + terms.diffraction ** 2
  const C = terms.chromatic ** 2
  const S = terms.spherical ** 2
  return 1000 * ((2 * A) / (C + Math.sqrt(C * C + 12 * S * A))) ** 0.25
}

/** Current marginal integrated over the transverse y coordinate in pA/nm. */
export function lineProfile(
  xNM: number,
  currentPA: number,
  coreNM: number,
  tailNM: number,
  fraction: number,
) {
  const normal = (s: number) =>
    Math.exp(-0.5 * (xNM / s) ** 2) / (Math.sqrt(2 * Math.PI) * s)
  const tail = currentPA * fraction * normal(tailNM)
  return { tail, total: tail + currentPA * (1 - fraction) * normal(coreNM) }
}
export function integratedLineCharge(currentPerNM: number, seconds: number) {
  return (currentPerNM * seconds) / 1000 // nC/nm
}

/** Kanaya–Okayama bulk-element range in µm (A in g/mol, density in g/cm³, E in keV). */
export function electronRangeUM(
  energyKeV: number,
  molarMass: number,
  density: number,
  atomicNumber: number,
) {
  return (
    (0.0276 * molarMass * energyKeV ** 1.67) / (density * atomicNumber ** 0.89)
  )
}

/** Two equal narrow lines with Gaussian lateral response. Peak efficiency 10%, dwell 1 µs. */
export function linePair(gapNM: number, sigmaNM: number, currentPA: number) {
  if (![gapNM, sigmaNM, currentPA].every((n) => Number.isFinite(n) && n > 0))
    throw Error('正的间距、宽度和电流')
  const noise = 1 / Math.sqrt((0.1 * currentPA * 1e-12 * 1e-6) / e)
  const raw = Array.from({ length: 321 }, (_, i) => {
    const nm = (i - 160) / 20
    const gaussian = (x: number) => Math.exp(-0.5 * (x / sigmaNM) ** 2)
    return { nm, value: gaussian(nm - gapNM / 2) + gaussian(nm + gapNM / 2) }
  })
  const peak = Math.max(...raw.map((p) => p.value))
  return {
    noise,
    two: gapNM > 2 * sigmaNM,
    samples: raw.map(({ nm, value }) => {
      const mean = value / peak
      return { nm, mean, deviation: Math.sqrt(mean) * noise }
    }),
  }
}
