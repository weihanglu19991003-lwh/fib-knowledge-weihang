import test from 'node:test'
import assert from 'node:assert/strict'
import {
  exposure,
  imaging,
  removal,
  segmented,
  walls,
  calibration,
  interfaceDose,
} from '../docs/.vitepress/theme/lib/operations'
import {
  inspectBitmap,
  inspectStream,
  bitmapDwell,
  route,
} from '../docs/.vitepress/theme/lib/patterns'
import {
  blank,
  encodeCsv,
  decodeCsv,
  encodeJson,
  decodeJson,
} from '../docs/.vitepress/theme/lib/notebook'
import { dogbone, pillar } from '../docs/.vitepress/theme/lib/specimens'
const near = (a: number, b: number, t = 1e-8) =>
  assert.ok(Math.abs(a - b) < t, `${a} vs ${b}`)
test('SI beam example and equal charge at a different voltage', () => {
  const a = exposure(30, 80, 20)
  near(a.power, 2.4)
  near(a.charge, 1.6)
  near(a.energy, 48)
  near(a.particles / 1e9, 9.9864, 0.001)
  near(exposure(5, 80, 20).charge, a.charge)
})
test('unit dwell frame, square pixels and four-frame shot noise', () => {
  const base = imaging(5, 160.2176634, 1, 1000, 500, 1, 10, 0.1, 0.25)
  near(base.perPixel, 1000)
  near(base.snr, 10)
  near(base.frame, 0.5)
  near(base.area, 50)
  near(base.dose, 10)
  const small = imaging(5, 160.2176634, 1, 1000, 500, 4, 5, 0.1, 0.25)
  near(small.dose, 160)
  near(small.snr, 20)
  assert.throws(() => imaging(5, 20, 1, 0.5, 1024, 1, 10, 1, 1))
})
test('two K references and an independently measured test pit', () => {
  const a = removal(10, 5, 0.27, 0.054, 500)
  near(a.multiplier, 5)
  near(a.z, 25)
  near(removal(10, 5, 0.15, 0.054, 500).seconds, a.seconds)
  near(removal(10, 5, 0.27, 0.27, 500).z, 5)
  near(calibration(10, 100, 500), 0.2)
  assert.throws(() => removal(1, 1, 1, 0, 1))
})
test('finite pulse train, pause, partial final interval and RC limits', () => {
  const run = (int: number, gap: number, eta = 1) =>
    segmented(1, 1000, 5, int, gap, eta, 1e6, 1e-6, 0.25)
  const cont = run(5, 0),
    cut = run(2, 3)
  near(cont.peak, 1 - Math.exp(-5))
  near(cut.elapsed, 11)
  assert.deepEqual(cut.checks, [2, 7, 11])
  near(cut.volume, 1.25)
  assert.ok(cut.peak < cont.peak)
  near(cont.energy, cut.energy)
  near(run(2, 0).peak, cont.peak)
  near(run(2, 3, 0).peak, 0)
})
test('inverse and forward taper and impossible lamella', () => {
  const r = walls(5, 100, 187.268678, 0, 0, 52, 0.2)
  near(r.alpha, 0.5, 1e-6)
  near(r.after, 187.268678)
  const flat = walls(5, 100, 187.268678, 0.5, 0.5, 52, 0.2)
  near(flat.after, 100, 1e-5)
  near(flat.tiltA, 51.7)
  near(flat.tiltB, 52.7)
  assert.equal(walls(5, 20, 20, 1, 1, 52, 0).possible, false)
  assert.ok(walls(5, 100, 187, 0.5, 0, 52, 0).after > flat.after)
})
test('two-region milling conserves charge and removes equal compensated depth', () => {
  const a = interfaceDose(0.2, 0.1, 10, 1, 0.5, 100, false),
    b = interfaceDose(0.2, 0.1, 10, 1, 0.5, 100, true)
  near(a.hB, 0.5)
  near(b.hB, 1)
  const rounded = interfaceDose(0.27, 0.1, 10, 5, 0.5, 80, true)
  assert.equal(rounded.hA - rounded.hB, 0)
  near(b.charge, 75)
  near(b.time, 750)
  near(b.qB / b.qA, 2)
})
test('path order, blank moves and visit totals', () => {
  for (const k of [
    'Raster',
    'Serpentine',
    'Contour',
    'Rings',
    'Spiral',
    'Zones',
  ] as const) {
    const a = route(k, false),
      b = route(k, true)
    assert.deepEqual(
      b.filter((p) => p.gate),
      a.filter((p) => p.gate).reverse(),
    )
    assert.equal(
      a.reduce((s, p) => s + p.weight, 0),
      b.reduce((s, p) => s + p.weight, 0),
    )
  }
  assert.equal(route('Raster', false).filter((p) => !p.gate).length, 7)
  assert.equal(
    route('Zones', false).reduce((s, p) => s + p.weight, 0),
    168,
  )
})
test('stream count and gates at 100 and 25 ns, bounds, and 100k points', () => {
  const body = '\n2\n2\n4 0 0\n4 65535 56575 0'
  near(inspectStream('s16' + body).seconds, 8e-7)
  near(inspectStream('s16,25ns' + body).seconds, 2e-7)
  assert.throws(() => inspectStream('s16\n1\n25\n1 0 0'))
  assert.throws(() => inspectStream('s16\n1\n1\n1 0 56576'))
  near(
    inspectStream('s16\n1\n100000\n' + '1 0 0\n'.repeat(100000)).seconds,
    0.01,
  )
})
test('BMP requires complete RGB24 payload and honors channel endpoints', () => {
  const buf = new ArrayBuffer(58),
    v = new DataView(buf)
  v.setUint16(0, 0x424d)
  v.setUint32(10, 54, true)
  v.setUint32(14, 40, true)
  v.setInt32(18, 1, true)
  v.setInt32(22, -1, true)
  v.setUint16(26, 1, true)
  v.setUint16(28, 24, true)
  assert.deepEqual(inspectBitmap(buf), { width: 1, height: 1, topDown: true })
  assert.throws(() => inspectBitmap(buf.slice(0, 55)))
  v.setUint16(28, 8, true)
  assert.throws(() => inspectBitmap(buf))
  near(bitmapDwell(0, 200, 2000), 0)
  near(bitmapDwell(1, 0, 2000), 0)
  near(bitmapDwell(1, 1, 2000), 100)
  near(bitmapDwell(1, 255, 2000), 2000)
  near(bitmapDwell(1, 128, 2000), 1050)
})
test('nominal gauge, fillet limits, pillar annulus and saturation', () => {
  const d = dogbone(4, 1, 3, 1, 0.25)
  near(d.full, 7)
  near(d.areaGauge, 4)
  assert.throws(() => dogbone(4, 1, 2, 1, 0.5))
  const p = pillar(2, 4, 1, 0, 2)
  near(p.area, Math.PI)
  near(p.damage, 1)
  near(p.volume, 3 * Math.PI)
})
test('lossless JSON and quoted CSV interchange; invalid import is rejected', () => {
  const row = {
    ...blank('标定'),
    id: 'a',
    name: '试坑',
    note: '换行\n包含,"引号"',
  }
  assert.deepEqual(decodeCsv(encodeCsv([row])), [row])
  assert.deepEqual(decodeJson(encodeJson([row])), [row])
  assert.throws(() => decodeJson(encodeJson([row, row])))
  assert.throws(() => decodeCsv('wrong,header'))
  assert.throws(() => decodeJson('{"version":0}'))
})
