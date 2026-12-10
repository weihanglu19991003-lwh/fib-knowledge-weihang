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
  if (!cup) {
    return {
      d,
      outer: d.half,
      top: -v.g / 2,
      floor: v.g / 2,
      outline: d.path,
      hole: '',
    }
  }

  const inner = d.half
  const outer = inner + v.arm
  const l = v.l / 2,
    w = v.w / 2,
    g = v.g / 2
  const cavity = v.cavity ?? v.rise
  const shoulder = cavity + v.base
  const foot = (v.foot ?? outer * 0.74) / 2
  const post = v.post ?? Math.min(1.3, v.base + 0.4)
  const shoulderRadius = Math.min(post * 0.8, (outer - foot) * 0.75)
  const top = -v.rise
  const floor = shoulder + post
  const pad = Math.min(v.arm / 4, (v.rise - g) / 3, 0.28)
  const hollowWall = inner + v.arm * 0.24
  const hollowRadius = Math.min((cavity - g) * 0.72, hollowWall * 0.42)

  if (
    ![v.arm, v.base, v.rise, cavity, foot, post].every(Number.isFinite) ||
    !(
      v.arm >= 0.02 &&
      v.base >= 0.02 &&
      v.rise > g &&
      cavity - g > v.r &&
      foot > 0 &&
      foot < inner &&
      post > 0
    )
  )
    throw Error('检查加载臂、镂空与支撑脚尺寸')

  // Traverse the central bridge from left to right, with tangents at both gauge ends.
  function bridge(ySign: number) {
    const transition = Math.min(v.r, v.end * 0.75)
    const neck = l + 2 * v.r
    return [
      'H',
      -neck - transition,
      'Q',
      -neck,
      ySign * g,
      -neck + transition,
      (ySign * (g + w)) / 2,
      'Q',
      -l - transition,
      ySign * w,
      -l,
      ySign * w,
      'H',
      l,
      'Q',
      l + transition,
      ySign * w,
      neck - transition,
      (ySign * (g + w)) / 2,
      'Q',
      neck,
      ySign * g,
      neck + transition,
      ySign * g,
    ]
  }
  const outline = [
    'M',
    -outer,
    top + pad,
    'Q',
    -outer,
    top,
    -outer + pad,
    top,
    'H',
    -inner - pad,
    'Q',
    -inner,
    top,
    -inner,
    top + pad,
    'V',
    -g,
    ...bridge(-1),
    'H',
    inner,
    'V',
    top + pad,
    'Q',
    inner,
    top,
    inner + pad,
    top,
    'H',
    outer - pad,
    'Q',
    outer,
    top,
    outer,
    top + pad,
    'V',
    shoulder,
    'H',
    foot + shoulderRadius,
    'Q',
    foot,
    shoulder,
    foot,
    shoulder + shoulderRadius,
    'V',
    floor,
    'H',
    -foot,
    'V',
    shoulder + shoulderRadius,
    'Q',
    -foot,
    shoulder,
    -foot - shoulderRadius,
    shoulder,
    'H',
    -outer,
    'Z',
  ].join(' ')
  const hole = [
    'M',
    -hollowWall,
    g,
    ...bridge(1),
    'H',
    hollowWall,
    'V',
    cavity - hollowRadius,
    'Q',
    hollowWall,
    cavity,
    hollowWall - hollowRadius,
    cavity,
    'H',
    -hollowWall + hollowRadius,
    'Q',
    -hollowWall,
    cavity,
    -hollowWall,
    cavity - hollowRadius,
    'Z',
  ].join(' ')
  return { d, outer, top, floor, outline, hole }
}
