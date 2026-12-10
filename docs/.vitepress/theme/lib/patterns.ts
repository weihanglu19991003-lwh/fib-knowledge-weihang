export function inspectBitmap(buffer: ArrayBuffer) {
  const view = new DataView(buffer)
  if (view.byteLength < 54 || view.getUint16(0, false) !== 0x424d)
    throw Error('需要 Windows BMP 文件')
  const offset = view.getUint32(10, true),
    dib = view.getUint32(14, true)
  if (
    dib < 40 ||
    offset < 14 + dib ||
    view.getUint16(26, true) !== 1 ||
    view.getUint16(28, true) !== 24 ||
    view.getUint32(30, true) !== 0
  )
    throw Error('教学检查器仅支持未压缩 24-bit RGB BMP')
  const width = view.getInt32(18, true),
    height = view.getInt32(22, true)
  const stride = Math.ceil((width * 3) / 4) * 4
  if (
    width <= 0 ||
    height === 0 ||
    offset + stride * Math.abs(height) > buffer.byteLength
  )
    throw Error('BMP 尺寸或像素数据不完整')
  return { width, height: Math.abs(height), topDown: height < 0 }
}
export function bitmapDwell(g: number, b: number, patternNs: number) {
  if (
    ![g, b].every((n) => Number.isInteger(n) && n >= 0 && n <= 255) ||
    !(patternNs >= 100)
  )
    throw Error('通道限 0–255，教学最大驻留须 ≥100 ns')
  return g === 0 || b === 0 ? 0 : 100 + ((patternNs - 100) * (b - 1)) / 254
}
export function inspectStream(raw: string) {
  const lines = raw.trim().split(/\r?\n/)
  const header = lines[0].trim()
  if (!/^s16(?:,25ns)?(?:,DAC)?$/.test(header))
    throw Error('未知 Stream 文件头')
  if (header.endsWith(',DAC'))
    throw Error('已识别 DAC 变体；本检查器仅解析验证过的教学 ASCII 布局')
  const integer = (word: string) =>
    /^\d+$/.test(word) && Number.isSafeInteger(Number(word))
  const loops = Number(lines[1]),
    count = Number(lines[2])
  if (
    !integer(lines[1] ?? '') ||
    loops < 1 ||
    !integer(lines[2] ?? '') ||
    count !== lines.length - 3 ||
    count < 1 ||
    count > 200000
  )
    throw Error('循环数、声明点数或数据行数不一致（最多 20 万点）')
  let ticks = 0
  const unit = header.includes('25ns') ? 25 : 100
  for (let i = 3; i < lines.length; i++) {
    const cols = lines[i].trim().split(/\s+/),
      [t, x, y, gate = 1] = cols.map(Number)
    if (
      cols.length < 3 ||
      cols.length > 4 ||
      !cols.every(integer) ||
      t < 1 ||
      t * unit > 25000000 ||
      x >= 65536 ||
      y >= 56576 ||
      gate > 1
    )
      throw Error('第 ' + (i + 1) + ' 行超出教学检查范围')
    ticks += t * gate
  }
  return { loops, count, unit, seconds: ticks * loops * unit * 1e-9 }
}
export type Route =
  | 'Raster'
  | 'Serpentine'
  | 'Contour'
  | 'Rings'
  | 'Spiral'
  | 'Zones'
export function route(kind: Route, reverse: boolean) {
  const points: { x: number; y: number; gate: boolean; weight: number }[] = []
  function add(x: number, y: number, gate = true, weight = 1) {
    points.push({ x, y, gate, weight })
  }
  if (kind === 'Raster' || kind === 'Serpentine' || kind === 'Zones') {
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 14; i++) {
        const x = kind === 'Serpentine' && j % 2 ? 13 - i : i
        if (i === 0 && j > 0 && kind !== 'Serpentine') add(x, j, false, 0)
        add(x, j, true, kind === 'Zones' && x >= 7 ? 2 : 1)
      }
  } else if (kind === 'Contour') {
    for (let k = 0; k < 4; k++) {
      for (let i = k; i < 14 - k; i++) add(i, k)
      for (let j = k + 1; j < 8 - k; j++) add(13 - k, j)
      for (let i = 12 - k; i >= k; i--) add(i, 7 - k)
      for (let j = 6 - k; j > k; j--) add(k, j)
    }
  } else {
    for (let i = 0; i < 128; i++) {
      const a = (i * 2 * Math.PI) / 32,
        r = kind === 'Spiral' ? (i + 1) / 128 : (1 + Math.floor(i / 32)) / 4
      if (kind === 'Rings' && i > 0 && i % 32 === 0)
        add(6.5 + 6 * r, 3.5, false, 0)
      add(6.5 + 6 * r * Math.cos(a), 3.5 + 3 * r * Math.sin(a))
    }
  }
  if (reverse) {
    // Preserve which transit was blanked when reversing the visit order.
    const reversed = points.filter((p) => p.gate).reverse()
    const gaps = new Set(
      points
        .filter((p, i) => !p.gate && i > 0)
        .map((p) => points[points.indexOf(p) - 1]),
    )
    return reversed.flatMap((p) =>
      gaps.has(p) ? [{ ...p, gate: false, weight: 0 }, p] : [p],
    )
  }
  return points
}
