import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beam, E_CHARGE, landingEnergy, geometry, taper, dwell, pitch, gaussianDensity, damageFraction, profile, scanDose, gaussianLatticeFactor } from '../docs/.vitepress/theme/lib/models'
const near = (actual: number, expected: number, eps = 1e-9) => assert.ok(Math.abs(actual-expected) <= eps*Math.max(1,Math.abs(expected)), `${actual} ≠ ${expected}`)
test('30 kV, 100 pA: 30 keV, charge conservation and 3 µW', () => {
  const r = beam(30,100); near(r.energyEV,30000); near(r.particlesPerSecond,624150907.4460763); near(r.powerW,3e-6)
  near(r.particlesPerSecond*E_CHARGE,100e-12)
  near(beam(30,200).energyEV,r.energyEV); near(beam(30,200).powerW,2*r.powerW)
  assert.equal(beam(0,0).powerW,0)
})
test('electron deceleration uses signed sample potential; cutoff is explicit', () => {
  near(landingEnergy(5,-2000).energyEV,3000); near(landingEnergy(5,1000).energyEV,6000)
  assert.equal(landingEnergy(5,-5000).reachesSample,false); assert.equal(landingEnergy(5,-6000).reachesSample,false)
})
test('eucentric planar geometry at 0°, 52°, 90°', () => {
  assert.deepEqual(geometry(0),{semAngle:0,fibAngle:52}); assert.deepEqual(geometry(52),{semAngle:52,fibAngle:0})
  assert.deepEqual(geometry(90),{semAngle:90,fibAngle:38})
})
test('symmetric lamella taper: 1° residual at 5 µm, compensation and overcompensation', () => {
  near(taper(5,2,1).bottomMinusTopNm,174.55064928217585)
  near(taper(5,2,2).bottomMinusTopNm,0)
  near(taper(5,2,3).bottomMinusTopNm,-174.55064928217585)
  near(taper(10,2,1).bottomMinusTopNm,2*taper(5,2,1).bottomMinusTopNm)
})
test('10 pA × 1 µs yields 62.415 mean singly charged ions', () => {
  near(dwell(10,1),62.41509074460763); near(dwell(0,1),0); near(dwell(10,2),2*dwell(10,1))
})
test('linear overlap: no overlap, 50%, and near-full overlap', () => {
  near(pitch(20,0),20); near(pitch(20,50),10); near(pitch(20,95),1)
})
test('Gaussian peak quarters when σ doubles; radial integral equals total current', () => {
  near(gaussianDensity(100,10),100/(200*Math.PI)); near(gaussianDensity(100,20),gaussianDensity(100,10)/4)
  let sum=0; const dr=.01
  for(let r=dr/2;r<100;r+=dr) sum+=gaussianDensity(100,10,r)*2*Math.PI*r*dr
  near(sum,100,1e-6)
})
test('damage layer ring area: zero, 36%, half-radius and saturation', () => {
  near(damageFraction(200,0),0); near(damageFraction(200,20),.36)
  near(damageFraction(200,100),1); near(damageFraction(200,120),1)
})
test('1D beam tail preserves integrated current and increases far-field dose', () => {
  for(const tail of [0,.1,.4]) {
    let sum=0; const dx=.01
    for(let x=-50+dx/2;x<50;x+=dx) sum+=profile(x,1,tail)*dx
    near(sum,1,1e-8)
  }
  assert.ok(profile(5,1,.1)>profile(5,1,0))
})
test('reject invalid physical inputs and nonfinite numbers', () => {
  for(const run of [()=>beam(-1,10),()=>beam(1,NaN),()=>landingEnergy(2,Infinity),()=>geometry(91),()=>taper(1,45,0),()=>dwell(1,-1),()=>pitch(20,100),()=>pitch(0,0),()=>gaussianDensity(1,0),()=>damageFraction(0,1),()=>damageFraction(1,-1),()=>profile(0,1,2)]) assert.throws(run,RangeError)
})

test('rectangular scan lattice: independently changing Y scales fixed-dwell dose', () => {
  const baseline = scanDose(20, 50, 50, 10, 1, false)
  const changed = scanDose(20, 50, 75, 10, 1, false)
  assert.equal(baseline.px, 10)
  assert.equal(changed.py, 5)
  near(baseline.ionsPerNm2, 0.624150907446)
  near(changed.ionsPerNm2, 1.248301814892)
})

test('fixed-dose mode preserves reference fluence at zero and near-full overlap', () => {
  const open = scanDose(20, 0, 0, 10, 1, true)
  const dense = scanDose(20, 95, 95, 10, 1, true)
  near(open.dwellUs, 4)
  near(dense.dwellUs, 0.01)
  near(open.ionsPerNm2, dense.ionsPerNm2)
})

test('periodic dose is the same at spot centers far from the plot origin', () => {
  const sigma = 20 / Math.sqrt(8 * Math.log(2))
  for (const step of [1, 10, 20]) {
    near(gaussianLatticeFactor(30 * step, step, sigma), gaussianLatticeFactor(0, step, sigma))
    near(gaussianLatticeFactor(-30.5 * step, step, sigma), gaussianLatticeFactor(0.5 * step, step, sigma))
  }
  assert.throws(() => gaussianLatticeFactor(0, 0, sigma), RangeError)
})
