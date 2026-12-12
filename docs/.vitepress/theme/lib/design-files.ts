import { inspectBitmap, inspectStream, bitmapDwell } from './patterns'
import { makeDesign, type Design, type Plan, type Point } from './design'
export type ExportKind = 'csv' | 'json' | 'svg' | 'mask' | 'bmp' | 'str'
const encoder = new TextEncoder(),
  decoder = new TextDecoder()
export type Mapping = {
  rotation: 0 | 90 | 180 | 270
  flipY: boolean
  tick: 25 | 100
}
const invert = (n: number, size: number) => size - 1 - n
function cell(i: number, j: number, p: Plan, m: Mapping) {
  if (m.flipY) j = invert(j, p.ny)
  switch (m.rotation) {
    case 90:
      return [invert(j, p.ny), i]
    case 180:
      return [invert(i, p.nx), invert(j, p.ny)]
    case 270:
      return [j, invert(i, p.nx)]
    default:
      return [i, j]
  }
}
export function bitmapTiming(p: Plan) {
  if (p.unmapped)
    throw Error(
      '有 ' +
        p.unmapped +
        ' 次访问在一个步长内没有可用像素。请减小 Pitch，或选择坐标文件。',
    )
  let maxNs = 0
  for (const [i, us] of p.dose.entries()) {
    if (!us) continue
    if (!p.mask[i]) throw Error('开束像素中心超出本阶段掩膜')
    if (us < 0.1)
      throw Error(
        '像素累计驻留低于 100 ns，Bitmap 无法表达。可改用 CSV 保存原值。',
      )
    maxNs = Math.max(maxNs, us * 1000)
  }
  return maxNs
}
function bitmapData(p: Plan, m: Mapping) {
  const swap = m.rotation % 180 !== 0,
    w = swap ? p.ny : p.nx,
    h = swap ? p.nx : p.ny,
    stride = Math.ceil((w * 3) / 4) * 4
  const b = new Uint8Array(54 + stride * h),
    v = new DataView(b.buffer)
  v.setUint16(0, 0x424d)
  v.setUint32(2, b.length, true)
  v.setUint32(10, 54, true)
  v.setUint32(14, 40, true)
  v.setInt32(18, w, true)
  v.setInt32(22, h, true)
  v.setUint16(26, 1, true)
  v.setUint16(28, 24, true)
  v.setUint32(34, stride * h, true)
  const maxNs = bitmapTiming(p)
  for (let j = 0; j < p.ny; j++)
    for (let i = 0; i < p.nx; i++) {
      const t = p.dose[j * p.nx + i] * 1000
      if (!t) continue
      const [x, y] = cell(i, j, p, m),
        o = 54 + (h - 1 - y) * stride + 3 * x
      b[o] =
        maxNs === 100
          ? 255
          : Math.min(
              255,
              Math.max(1, 1 + Math.round(((t - 100) * 254) / (maxNs - 100))),
            )
      b[o + 1] = 255
    }
  return { bytes: b, w, h, maxNs }
}
export function readRgb(buffer: ArrayBuffer, maxNs: number) {
  const { width, height, topDown } = inspectBitmap(buffer)
  if (width * height > 4000000 || !Number.isFinite(maxNs) || maxNs < 100)
    throw Error('像素数量或 Pattern 驻留超出离线检查范围')
  const view = new DataView(buffer),
    offset = view.getUint32(10, true),
    stride = Math.ceil((width * 3) / 4) * 4
  const dose = new Float64Array(width * height)
  let open = 0,
    us = 0
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const o = offset + (topDown ? y : height - y - 1) * stride + x * 3
      const t =
        bitmapDwell(view.getUint8(o + 1), view.getUint8(o), maxNs) / 1000
      dose[y * width + x] = t
      if (t) {
        open++
        us += t
      }
    }
  return { width, height, dose, open, us, topDown }
}
function dac(p: Point, plan: Plan, m: Mapping) {
  let x = (p.x - plan.xmin) / (plan.nx * plan.step) - 0.5,
    y = (p.y - plan.ymin) / (plan.ny * plan.step) - 0.5
  // Isotropic physical scaling into a rectangular, centered teaching DAC window.
  x *= plan.nx * plan.step
  y *= plan.ny * plan.step
  if (m.flipY) y = -y
  const a = (m.rotation * Math.PI) / 180,
    dx = x * Math.cos(a) - y * Math.sin(a),
    dy = x * Math.sin(a) + y * Math.cos(a)
  const scale = Math.min(
    65534 / ((m.rotation % 180 ? plan.ny : plan.nx) * plan.step),
    56574 / ((m.rotation % 180 ? plan.nx : plan.ny) * plan.step),
  )
  return [Math.round(32767 + dx * scale), Math.round(28287 + dy * scale)]
}
function ticks(p: Point, m: Mapping) {
  if (!p.gate) return 1
  if (p.us * 1000 < m.tick)
    throw Error(
      '单点驻留低于一个 ' +
        m.tick +
        ' ns 时钟周期，改选时钟或用 CSV 保留原值。',
    )
  const count = Math.round((p.us * 1000) / m.tick)
  if (count * m.tick > 25000000) throw Error('单点驻留超出教学时钟范围')
  return count
}
export function streamDuration(p: Plan, m: Mapping) {
  return p.points.reduce(
    (us, point) => (point.gate ? us + (ticks(point, m) * m.tick) / 1000 : us),
    0,
  )
}
const meta = (p: Plan, m: Mapping) => ({
  version: 1,
  units: 'µm, µs, pA',
  frame: '中心 X 向右、Y 向下；设计坐标',
  design: p.d,
  mapping: m,
})
const csvHeader = 'index,x_um,y_um,gate,dwell_us'
function maskPath(p: Plan) {
  const chunks: string[] = []
  for (let y = 0; y < p.ny; y++)
    for (let x = 0; x < p.nx; ) {
      if (!p.mask[y * p.nx + x]) {
        x++
        continue
      }
      const start = x
      while (x < p.nx && p.mask[y * p.nx + x]) x++
      chunks.push(
        'M' + start + ' ' + y + 'h' + (x - start) + 'v1h-' + (x - start) + 'Z',
      )
    }
  return chunks.join('')
}
export function designFile(
  kind: ExportKind,
  p: Plan,
  m: Mapping,
): Uint8Array<ArrayBuffer> {
  if (kind === 'bmp') return bitmapData(p, m).bytes
  let content = ''
  if (kind === 'csv')
    content = [
      csvHeader,
      ...p.points.map((a, i) => [i, a.x, a.y, +a.gate, a.us].join(',')),
    ].join('\n')
  if (kind === 'str')
    content = [
      m.tick === 25 ? 's16,25ns' : 's16',
      '1',
      String(p.points.length),
      ...p.points.map((a) => [ticks(a, m), ...dac(a, p, m), +a.gate].join(' ')),
    ].join('\n')
  if (kind === 'json') content = JSON.stringify(meta(p, m), null, 2)
  if (kind === 'svg' || kind === 'mask') {
    const view =
      kind === 'mask'
        ? [0, 0, p.nx, p.ny]
        : [p.xmin, p.ymin, p.nx * p.step, p.ny * p.step]
    const path =
      kind === 'mask'
        ? ['<path fill="black" d="' + maskPath(p) + '"/>']
        : [
            '<path fill="#bacdd6" fill-rule="evenodd" stroke="#263e4a" stroke-width=".018" d="' +
              p.paths.join(' ') +
              '"/>',
          ]
    content =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      (p.nx * p.step) / 1000 +
      'mm" height="' +
      (p.ny * p.step) / 1000 +
      'mm" viewBox="' +
      view.join(' ') +
      '"><metadata>' +
      JSON.stringify(meta(p, m))
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;') +
      '</metadata>' +
      path.join('') +
      '</svg>'
  }
  return encoder.encode(content)
}
export function verifyFile(
  kind: ExportKind,
  bytes: Uint8Array<ArrayBuffer>,
  p: Plan,
  m: Mapping,
) {
  let us = p.us,
    open = p.open,
    count = p.points.length
  if (kind === 'bmp') {
    const maxNs = bitmapTiming(p),
      r = readRgb(
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength,
        ),
        maxNs,
      )
    if (
      r.width !== (m.rotation % 180 ? p.ny : p.nx) ||
      r.height !== (m.rotation % 180 ? p.nx : p.ny)
    )
      throw Error('像素尺寸不符')
    for (let y = 0; y < p.ny; y++)
      for (let x = 0; x < p.nx; x++) {
        const [i, j] = cell(x, y, p, m),
          a = p.dose[y * p.nx + x],
          b = r.dose[j * r.width + i]
        if (b > 0 && !p.mask[y * p.nx + x])
          throw Error('回读像素超出本阶段掩膜')
        const quantized =
          a === 0
            ? 0
            : maxNs === 100
              ? 0.1
              : (100 +
                  (Math.max(
                    0,
                    Math.min(
                      254,
                      Math.round(((a * 1000 - 100) * 254) / (maxNs - 100)),
                    ),
                  ) *
                    (maxNs - 100)) /
                    254) /
                1000
        if (Math.abs(quantized - b) > 1e-9) throw Error('像素位置或驻留不符')
      }
    us = r.us
    open = r.open
    count = r.width * r.height
    return {
      us,
      open,
      count,
      charge: us * p.d.pa * 1e-9,
      note:
        '像素平面重排，合并重复访问；导入时图形最大驻留 ' +
        maxNs +
        ' ns，未计设备内部时钟舍入。',
    }
  }
  const s = decoder.decode(bytes)
  if (kind === 'json' || kind === 'svg' || kind === 'mask') {
    const raw =
      kind === 'json' ? s : s.match(/<metadata>(.*?)<\/metadata>/)?.[1]
    const data = JSON.parse(raw ?? '')
    if (JSON.stringify(data) !== JSON.stringify(meta(p, m)))
      throw Error('几何或映射参数不一致')
    const rebuilt = makeDesign(data.design as Design)
    if (
      rebuilt.points.length !== count ||
      rebuilt.us !== us ||
      rebuilt.points.some((q, i) => !same(q, p.points[i]))
    )
      throw Error('重建路径不一致')
    if (kind !== 'json' && s !== decoder.decode(designFile(kind, rebuilt, m)))
      throw Error('轮廓或掩膜不一致')
  } else {
    const lines = s.trim().split(/\r?\n/)
    if (kind === 'str') {
      const r = inspectStream(s)
      if (r.unit !== m.tick || r.loops !== 1) throw Error('Stream 头不一致')
      lines.splice(0, 3)
    } else if (lines.shift() !== csvHeader) throw Error('坐标单位或列名不符')
    if (lines.length !== count) throw Error('访问点数不一致')
    us = 0
    open = 0
    for (let i = 0; i < count; i++) {
      const a = p.points[i],
        words = lines[i].split(kind === 'str' ? /\s+/ : /,/)
      if (words.some((w) => !w.trim() || !Number.isFinite(Number(w))))
        throw Error('存在空坐标或无效数字')
      const cols = words.map(Number)
      if (kind === 'str') {
        const [x, y] = dac(a, p, m)
        if (
          cols.length !== 4 ||
          cols[0] !== ticks(a, m) ||
          cols[1] !== x ||
          cols[2] !== y ||
          cols[3] !== +a.gate
        )
          throw Error('DAC、驻留或点序不一致')
        us += (cols[0] * m.tick * cols[3]) / 1000
      } else {
        if (
          cols.length !== 5 ||
          cols[0] !== i ||
          cols[1] !== a.x ||
          cols[2] !== a.y ||
          cols[3] !== +a.gate ||
          cols[4] !== a.us
        )
          throw Error('物理坐标、门控或点序不符')
        us += cols[4]
      }
      if (a.gate) open++
    }
  }
  return {
    us,
    open,
    count,
    charge: us * p.d.pa * 1e-9,
    note:
      kind === 'str'
        ? '时间按所选时钟量化，空跳占一个停束 tick；DAC 窗口为教学映射。'
        : '完整设计与回读一致',
  }
}
function same(a: Point, b: Point) {
  return a.x === b.x && a.y === b.y && a.gate === b.gate && a.us === b.us
}
