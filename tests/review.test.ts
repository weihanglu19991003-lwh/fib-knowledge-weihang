import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  makeDesign,
  phaseBand,
  type Design,
} from '../docs/.vitepress/theme/lib/design'
import {
  designFile,
  verifyFile,
  bitmapTiming,
  streamDuration,
  type Mapping,
} from '../docs/.vitepress/theme/lib/design-files'
import { linePair } from '../docs/.vitepress/theme/lib/probe'
import { imaging } from '../docs/.vitepress/theme/lib/operations'

const pillar: Design = {
  kind: 'pillar',
  v: { d: 2, out: 8, h: 6, angle: 1, damage: 0.03, margin: 0.2 },
  phase: '精加工',
  pitch: 60,
  dwell: 1,
  pa: 80,
  passes: 1,
  reverse: false,
  style: 'rings',
  beam: 20,
  tail: 50,
}
const map: Mapping = { rotation: 0, flipY: false, tick: 25 }

test('independent BMP pixel check against the analytic pillar annulus, including reverse and repeat', () => {
  // r(6 µm) = 1 µm + 6 µm tan(1°). The final 40% of 200 nm is 80 nm.
  const keptNM = 1104.73038957
  for (const pitch of [50, 60]) {
    for (const style of ['rings', 'spiral'] as const) {
      const p = makeDesign({
        ...pillar,
        pitch,
        style,
        reverse: true,
        passes: 2,
      })
      assert.equal(p.points[p.points.length / 2].gate, false)
      assert.ok(p.reassigned > 0)
      assert.equal(p.unmapped, 0)
      assert.ok(Math.abs(p.dose.reduce((a, b) => a + b, 0) - p.us) < 1e-9)
      const file = designFile('bmp', p, map)
      const header = new DataView(file.buffer),
        width = header.getUint32(18, true),
        height = header.getUint32(22, true)
      const start = header.getUint32(10, true),
        stride = (width * 3 + 3) & ~3
      let open = 0,
        clearance = Infinity
      for (let row = 0; row < height; row++)
        for (let x = 0; x < width; x++) {
          const b = start + row * stride + x * 3
          if (!file[b + 1] || !file[b]) continue
          open++
          const radius =
            pitch * Math.hypot(x + 0.5 - width / 2, row + 0.5 - height / 2)
          assert.ok(radius > keptNM && radius <= keptNM + 80)
          clearance = Math.min(clearance, radius - keptNM)
        }
      assert.ok(open > 0)
      assert.ok(Math.abs(p.pixelEdge * 1000 - clearance) < 1e-5)
      if (pitch === 60 && style === 'rings') assert.equal(open, 110)
      const changed = file.slice()
      const centre =
        start + stride * Math.floor(height / 2) + 3 * Math.floor(width / 2)
      changed[centre] = changed[centre + 1] = 255
      assert.throws(() => verifyFile('bmp', changed, p, map), /掩膜/)
      for (const rotation of [0, 90, 180, 270] as const) {
        const m = { ...map, rotation, flipY: true }
        assert.equal(
          verifyFile('bmp', designFile('bmp', p, m), p, m).open,
          open,
        )
      }
    }
  }
})
test('sub-tick requests cannot silently raise charge in a bitmap or Stream', () => {
  const p = makeDesign({ ...pillar, dwell: 0.01 })
  assert.throws(() => bitmapTiming(p), /100 ns/)
  assert.throws(() => designFile('str', p, map), /25 ns/)
  assert.equal(
    verifyFile('csv', designFile('csv', p, map), p, map).open,
    p.open,
  )
  const q = makeDesign({ ...pillar, dwell: 0.345 })
  assert.ok(Math.abs(streamDuration(q, map) - 119 * 0.35) < 1e-8)
  assert.equal(phaseBand('过渡加工', 0.25).lo, 0.1)
  assert.equal(phaseBand('精加工', 0.25).hi, 0.1)
  assert.throws(() => phaseBand('未知', 1))
})
test('two-line profile separates peak splitting, fixed width and count noise', () => {
  const a = linePair(3, 1, 20),
    b = linePair(3, 2, 20),
    c = linePair(3, 2, 80)
  assert.ok(a.two && !b.two && !c.two)
  assert.equal(linePair(4, 2, 20).two, false)
  assert.ok(a.samples[160].mean < 0.65)
  assert.ok(Math.abs(a.noise - 0.283035) < 1e-5)
  assert.equal(b.noise / c.noise, 2)
  assert.deepEqual(
    b.samples.map((s) => s.mean),
    c.samples.map((s) => s.mean),
  )
  assert.equal(c.samples[160].mean, 1)
  assert.throws(() => linePair(3, 0, 20))
})
test('missing K preserves imaging dose, never reports zero removal', () => {
  const p = imaging(30, 41, 1, 1024, 768, 1, 20, 0.1)
  assert.ok(Number.isNaN(p.volume))
  assert.ok(Math.abs(p.charge - 0.032243712) < 1e-10)
  assert.throws(() => imaging(30, 41, 1, 1024, 768, 1, 20, 0.1, 0))
})
