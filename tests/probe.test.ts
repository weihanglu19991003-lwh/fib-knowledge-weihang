import test from 'node:test'
import assert from 'node:assert/strict'
import {
  electronRangeUM,
  integratedLineCharge,
  lineProfile,
  optimumMRad,
  probeTerms,
  teachingProbe,
  wavelengthNM,
} from '../docs/.vitepress/theme/lib/probe'

function near(actual: number, target: number, tolerance: number) {
  assert.ok(Math.abs(actual - target) < tolerance, `${actual} vs ${target}`)
}

test('relativistic wavelengths reproduce standard electron wavelengths in pm', () => {
  for (const [v, pm] of [
    [1000, 38.76],
    [5000, 17.3],
    [30000, 6.98],
  ]) {
    near(wavelengthNM(v) * 1000, pm, 0.025)
  }
})

test('10 mrad budget and the independent minimum of the squared-width table', () => {
  const t = probeTerms(teachingProbe, 10)
  near(t.source, 0.9003, 0.001)
  near(t.diffraction, 1.055, 0.002)
  near(t.spherical, 1, 1e-12)
  near(t.chromatic, 2.4, 1e-12)
  near(t.total, 2.947, 0.002)
  near(optimumMRad(teachingProbe), 7.34, 0.01)
  near(
    probeTerms(teachingProbe, optimumMRad(teachingProbe)).total,
    2.614,
    0.003,
  )
  const twice = probeTerms({ ...teachingProbe, currentPA: 80 }, 10)
  near(twice.source / t.source, 2, 1e-12)
  near(twice.chromatic, t.chromatic, 1e-12)
  for (const input of [
    teachingProbe,
    { ...teachingProbe, voltageKV: 0.1, spreadEV: 5 },
    { ...teachingProbe, currentPA: 10000, brightness: 1e8 },
  ]) {
    const best = optimumMRad(input)
    for (const a of [0.5, 0.99, 1.01, 2])
      assert.ok(
        probeTerms(input, best * a).total > probeTerms(input, best).total,
      )
  }
})

test('full transverse integrals recover current and charge including the wide tail', () => {
  for (const [p, t, c, w, f] of [
    [20, 10, 12, 46, 0.09],
    [100, 2, 27, 81, 0.16],
    [100, 10, 27, 81, 0.16],
  ]) {
    let amps = 0,
      charge = 0,
      tail = 0
    for (let x = -1000; x < 1000; x += 0.5) {
      const v = lineProfile(x, p, c, w, f)
      amps += v.total * 0.5
      charge += integratedLineCharge(v.total, t) * 0.5
      tail += v.tail * 0.5
    }
    near(amps, p, 1e-9)
    near(charge, p === 100 && t === 10 ? 1 : 0.2, 1e-9)
    near(tail, p * f, 1e-9)
  }
})

test('bulk silicon reference ranges and their ratio agree with the chapter example', () => {
  near(electronRangeUM(5, 28.09, 2.33, 14), 0.467, 0.003)
  near(electronRangeUM(15, 28.09, 2.33, 14), 2.92, 0.02)
})
