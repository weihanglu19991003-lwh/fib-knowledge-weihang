import test from 'node:test'
import assert from 'node:assert/strict'
import { makeDesign, type Design } from '../docs/.vitepress/theme/lib/design'
import {
  designFile,
  verifyFile,
  readRgb,
  type ExportKind,
  type Mapping,
} from '../docs/.vitepress/theme/lib/design-files'
import {
  initial,
  createOperation,
  conditionKeys,
} from '../docs/.vitepress/theme/lib/context'
import {
  blank,
  decodeCsv,
  encodeCsv,
  decodeJson,
  encodeJson,
} from '../docs/.vitepress/theme/lib/notebook'
import {
  differences,
  materialRow,
} from '../docs/.vitepress/theme/lib/materials'

const v = {
  d: 2,
  out: 6,
  h: 1,
  angle: 0,
  damage: 0.01,
  margin: 0.45,
  l: 3,
  w: 0.8,
  g: 2.4,
  r: 0.25,
  end: 0.65,
  arm: 0.8,
  rise: 3,
  base: 0.8,
  cavity: 3,
  interface: 50,
}
const d: Design = {
  kind: 'pillar',
  v,
  phase: '粗加工',
  pitch: 200,
  dwell: 0.345,
  pa: 80,
  passes: 2,
  reverse: false,
  style: 'rings',
  beam: 25,
  tail: 50,
}
const m: Mapping = { rotation: 90, flipY: true, tick: 25 }
test('each physical geometry changes the mask and path with dimensions', () => {
  for (const kind of ['dog', 'ptp', 'pillar'] as const) {
    const a = makeDesign({ ...d, kind }),
      b = makeDesign({ ...d, kind, v: { ...v, d: 2.6, l: 4, arm: 1.2 } })
    assert.notDeepEqual(a.mask, b.mask)
    assert.notDeepEqual(a.points, b.points)
    assert.ok(a.edge > 0)
    assert.ok(a.paths.every((p) => p.trim().endsWith('Z')))
    if (kind === 'pillar')
      for (const p of a.points.filter((p) => p.gate))
        assert.ok(Math.hypot(p.x, p.y) > 1.45 && Math.hypot(p.x, p.y) < 3)
    if (kind === 'dog')
      assert.ok(
        a.points.every((p) => !(Math.abs(p.x) < 1.5 && Math.abs(p.y) < 0.4)),
      )
  }
  assert.throws(() =>
    makeDesign({ ...d, kind: 'ptp', v: { ...v, cavity: 0.5 } }),
  )
  assert.throws(() => makeDesign({ ...d, pitch: 0.1 }))
})
test('disjoint stock allowances, reverse start/blank moves and pass state', () => {
  const phase = (name: string) =>
    makeDesign({ ...d, kind: 'dog', phase: name, pitch: 100 })
  const coarse = phase('粗加工'),
    middle = phase('过渡加工'),
    fine = phase('精加工')
  assert.ok(
    coarse.mask.every((t, i) => t === 0 || !(middle.mask[i] || fine.mask[i])),
  )
  assert.ok(middle.mask.every((t, i) => !t || !fine.mask[i]))
  for (const style of ['rings', 'spiral', 'raster'] as const) {
    const p = makeDesign({ ...d, style }),
      back = makeDesign({ ...d, style, reverse: true })
    assert.equal(p.points[0].gate, false)
    assert.deepEqual(p.points[0], p.points[p.points.length / 2])
    assert.equal(back.points[0].gate, false)
    assert.deepEqual(
      p.points.filter((q) => q.gate).at(-1),
      back.points.find((q) => q.gate),
    )
    assert.ok(Math.abs(p.charge - p.open * 0.345 * 80e-9) < 1e-12)
  }
})
test('round trips preserve physical positions and ordered gates or redistributed bitmap dose', () => {
  const p = makeDesign({ ...d, kind: 'dog' })
  for (const kind of [
    'csv',
    'json',
    'svg',
    'mask',
    'str',
    'bmp',
  ] as ExportKind[]) {
    const bytes = designFile(kind, p, m),
      r = verifyFile(kind, bytes, p, m)
    if (kind === 'str') assert.ok(Math.abs(r.us - p.open * 0.35) < 1e-8)
    else assert.ok(Math.abs(r.us - p.us) < 1e-7)
    if (kind === 'bmp') {
      const rgb = readRgb(bytes.buffer, 0.345 * 2 * 1000)
      assert.equal(rgb.width, p.ny)
      assert.equal(rgb.height, p.nx)
    }
    if (kind === 'csv' || kind === 'str') {
      const lines = new TextDecoder().decode(bytes).split('\n')
      const i = kind === 'csv' ? 1 : 3
      ;[lines[i], lines[i + 1]] = [lines[i + 1], lines[i]]
      assert.throws(() =>
        verifyFile(kind, new TextEncoder().encode(lines.join('\n')), p, m),
      )
    }
  }
})
test('conditions, CSV formula protection, unit and numeric validation', () => {
  const r = materialRow({
    ...blank('材料倍率'),
    ...initial,
    state: '单晶',
    orientation: '100',
    incidence: '5',
    direction: '从外向内',
    name: 'A',
    id: 'a',
    source: '个人',
    note: '=1+1',
  })
  assert.deepEqual(differences(r, r), [])
  for (const key of conditionKeys)
    assert.ok(differences(r, { ...r, [key]: '' }).includes(key))
  assert.match(encodeCsv([r]), /"'=1\+1"/)
  assert.equal(decodeCsv(encodeCsv([r]))[0].note, r.note)
  assert.throws(() => decodeJson(encodeJson([{ ...r, current: '20 nA' }])))
  const op = createOperation()
  op.apply(r, true)
  op.values.orientation = '111'
  assert.equal(op.values.k, '')
})

test('PTP interface changes dwell on one side of the bridge and conserves accumulated charge', () => {
  const p = makeDesign({
    ...d,
    kind: 'ptp',
    v: { ...v, relativeDose: 2 },
    style: 'raster',
  })
  const lit = p.points.filter((q) => q.gate)
  assert.ok(lit.some((q) => q.x < 0) && lit.some((q) => q.x > 0))
  assert.ok(lit.every((q) => q.us === d.dwell * (q.x >= 0 ? 2 : 1)))
  const shifted = makeDesign({ ...p.d, v: { ...p.d.v, interface: 80 } })
  assert.ok(shifted.us < p.us)
  const file = designFile('bmp', p, m)
  assert.ok(
    Math.abs(verifyFile('bmp', file, p, m).charge - p.charge) < p.charge * 0.01,
  )
})

test('cup PTP keeps the loading arms, tensile bridge and support foot, and mills its hollow', () => {
  const plan = makeDesign({
    ...d,
    kind: 'ptp',
    phase: '粗加工',
    style: 'raster',
    pitch: 100,
  })
  const exposed = plan.points.filter((point) => point.gate)
  const near = (x: number, y: number) =>
    exposed.some((point) => Math.hypot(point.x - x, point.y - y) < 0.22)
  assert.ok(near(0, -2), 'top opening')
  assert.ok(near(0, 1.5), 'closed inner hollow')
  assert.ok(near(2.15, 4.8), 'clearance beside the rounded support foot')
  assert.ok(!near(0, 0), 'gauge section')
  assert.ok(!near(-3.05, -2), 'loading arm')
  assert.ok(!near(0, 4.8), 'support foot')
  const outlined = new TextDecoder().decode(designFile('svg', plan, m))
  assert.match(outlined, /fill-rule="evenodd"/)
})
