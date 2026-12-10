export function dogbone(
  length: number,
  width: number,
  grip: number,
  end: number,
  r: number,
) {
  if (
    ![length, width, end, grip, r].every((x) => Number.isFinite(x) && x > 0) ||
    grip - width < 4 * r
  )
    throw Error('夹持宽与标距宽的差须至少为四倍圆角半径')
  const l = length / 2,
    w = width / 2,
    g = grip / 2,
    s = l + r,
    t = l + 2 * r,
    a = t + end
  const arc = (sweep: number, x: number, y: number) =>
    'A' + r + ' ' + r + ' 0 0 ' + sweep + ' ' + x + ' ' + y
  const path = [
    'M',
    -a,
    -g,
    'H',
    -t,
    arc(1, -s, -g + r),
    'V',
    -w - r,
    arc(0, -l, -w),
    'H',
    l,
    arc(0, s, -w - r),
    'V',
    -g + r,
    arc(1, t, -g),
    'H',
    a,
    'V',
    g,
    'H',
    t,
    arc(1, s, g - r),
    'V',
    w + r,
    arc(0, l, w),
    'H',
    -l,
    arc(0, -s, w + r),
    'V',
    g - r,
    arc(1, -t, g),
    'H',
    -a,
    'Z',
  ].join(' ')
  return { path, half: a, full: 2 * a, areaGauge: width * length }
}
export function pillar(
  d: number,
  outer: number,
  height: number,
  taper: number,
  damage: number,
) {
  if (
    ![d, outer, height, damage, taper].every(Number.isFinite) ||
    !(d > 0 && height > 0 && damage >= 0 && outer > d)
  )
    throw Error('请检查柱径、深度与外圈')
  const r = d / 2,
    bottom = r + height * Math.tan((taper * Math.PI) / 180)
  if (bottom <= 0 || bottom >= outer / 2)
    throw Error('柱底超出环形加工区或已消失')
  const volume =
    Math.PI *
    height *
    ((outer / 2) ** 2 - (r * r + r * bottom + bottom * bottom) / 3)
  return {
    bottom,
    volume,
    area: Math.PI * r * r,
    aspect: height / d,
    damage: 1 - (Math.max(0, r - damage) / r) ** 2,
  }
}

export function bridgeGeometry(v: Record<string, number>, cup: boolean) {
  const d = dogbone(v.l, v.w, v.g, v.end, v.r)
  // Bridge and arms share solid contact along the grip ends.
  const cavity = v.cavity ?? v.rise
  const outer = d.half + (cup ? v.arm : 0),
    top = cup ? -v.rise : -v.g / 2,
    floor = cup ? cavity + v.base : v.g / 2
  if (cup && (v.rise <= v.g / 2 || cavity - v.g / 2 <= v.r))
    throw Error('加载臂高度须超过夹持段半宽')
  const armPath = cup
    ? [
        'M',
        -outer,
        top,
        'H',
        -d.half,
        'V',
        cavity - v.r,
        'Q',
        -d.half,
        cavity,
        -d.half + v.r,
        cavity,
        'H',
        d.half - v.r,
        'Q',
        d.half,
        cavity,
        d.half,
        cavity - v.r,
        'V',
        top,
        'H',
        outer,
        'V',
        floor,
        'H',
        -outer,
        'Z',
      ].join(' ')
    : ''
  return { d, outer, top, floor, armPath, depth: v.h }
}
