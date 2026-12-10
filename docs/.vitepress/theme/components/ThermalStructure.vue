<script setup lang="ts">
import ArrowHead from './figures/ArrowHead.vue'
import { useId } from 'vue'

type P = [number, number, number]
const point = ([x, y, z]: P) => [32 + x + 0.54 * y, 211 - 0.3 * y - z]
const vertices = (frame: P[], close = true) =>
  frame.map((v, i) => (i ? 'L' : 'M') + point(v).join(' ')).join(' ') +
  (close ? 'Z' : '')
function box(x: number, y: number, z: number, w: number, d: number, h: number) {
  const a = x + w,
    b = y + d,
    t = z + h
  return [
    {
      face: 'front',
      d: vertices([
        [x, y, z],
        [a, y, z],
        [a, y, t],
        [x, y, t],
      ]),
    },
    {
      face: 'side',
      d: vertices([
        [a, y, z],
        [a, b, z],
        [a, b, t],
        [a, y, t],
      ]),
    },
    {
      face: 'top',
      d: vertices([
        [x, y, t],
        [a, y, t],
        [a, b, t],
        [x, b, t],
      ]),
    },
  ]
}
function circle(x: number, y: number, z: number, r: number) {
  return Array.from(
    { length: 48 },
    (_, i): P => [
      x + r * Math.cos((i * Math.PI) / 24),
      y + r * Math.sin((i * Math.PI) / 24),
      z,
    ],
  )
}
const foot = circle(75, 43, 24, 25),
  tip = circle(75, 43, 115, 18)
const left = foot.reduce(
  (best, _, i) => (point(foot[i])[0] < point(foot[best])[0] ? i : best),
  0,
)
const front = Array.from({ length: 25 }, (_, i) => (left + i) % 48)
const side = vertices([
  ...front.map((i) => foot[i]),
  ...front
    .slice()
    .reverse()
    .map((i) => tip[i]),
])
const series = [
  {
    name: '块体',
    faces: box(0, 0, 0, 166, 90, 63),
    spot: [80, 42, 63] as P,
    streams: [
      [
        [80, 42, 62],
        [73, 24, 42],
        [38, 8, 29],
      ],
      [
        [80, 42, 62],
        [99, 25, 47],
        [137, 11, 33],
      ],
      [
        [80, 42, 62],
        [81, 39, 37],
        [83, 33, 9],
      ],
    ] as P[][],
    legend: '体内 · 向深处和两侧扩散',
    detail: '体内扩散截面大',
  },
  {
    name: '厚薄片',
    faces: [...box(0, 0, 0, 166, 74, 21), ...box(41, 21, 21, 98, 26, 88)],
    spot: [99, 29, 109] as P,
    streams: [
      [
        [99, 29, 109],
        [97, 28, 81],
        [79, 26, 29],
        [53, 20, 6],
      ],
      [
        [99, 29, 109],
        [107, 28, 73],
        [125, 26, 31],
        [146, 13, 13],
      ],
    ] as P[][],
    legend: '基体 · 较宽接触面',
    detail: '热流穿过片底进入基体',
  },
  {
    name: '悬臂薄片',
    faces: [
      ...box(0, 7, 0, 42, 58, 108),
      ...box(42, 37, 53, 13, 20, 37).map((f) => ({ ...f, face: 'weld' })),
      ...box(54, 43, 55, 134, 7, 36),
    ],
    spot: [150, 46, 91] as P,
    streams: [
      [
        [150, 46, 91],
        [141, 45, 76],
        [102, 45, 71],
        [58, 45, 71],
        [31, 45, 64],
      ],
      [
        [150, 46, 91],
        [134, 45, 65],
        [92, 45, 62],
        [55, 45, 62],
        [29, 44, 55],
      ],
    ] as P[][],
    legend: '焊点 · 热流汇入窄接触区',
    detail: '右端悬空，接触热阻可能占优',
  },
  {
    name: '微柱 / 纳米柱',
    faces: [
      ...box(0, 0, 0, 166, 85, 24),
      { face: 'side', d: side },
      { face: 'top', d: vertices(tip) },
    ],
    spot: [75, 43, 115] as P,
    streams: [
      [
        [75, 43, 115],
        [75, 43, 82],
        [76, 40, 28],
        [45, 20, 13],
      ],
      [
        [75, 43, 115],
        [79, 43, 82],
        [81, 38, 26],
        [119, 19, 13],
      ],
    ] as P[][],
    legend: '柱颈 · 先沿轴向，再在基底扩散',
    detail: '柱体横截面限制导热',
  },
]
function flux(path: P[]) {
  const flat = path.map(point)
  const first = flat[0]
  const ends = flat.slice(1)
  return (
    'M' +
    first.join(' ') +
    ends
      .map((p, i) => {
        const prev = flat[i]
        return (
          'Q' +
          (prev[0] + p[0]) / 2 +
          ' ' +
          (prev[1] + (p[1] - prev[1]) * 0.65) +
          ' ' +
          p.join(' ')
        )
      })
      .join(' ')
  )
}
const arrow = useId()
</script>
<template>
  <figure class="textbook-figure thermal-structure">
    <div class="op-views">
      <svg
        v-for="(s, i) in series"
        :key="s.name"
        viewBox="0 0 280 274"
        class="scientific-svg"
        role="img"
        :aria-label="s.name + '的热传导路径'"
      >
        <defs>
          <ArrowHead :id="arrow + i" :size="7" />
        </defs>
        <text x="17" y="27" class="panel-title">{{ s.name }}</text>
        <path
          v-for="(face, index) in s.faces"
          :key="index"
          :d="face.d"
          :class="'thermal-' + face.face"
        />
        <g :transform="'translate(' + point(s.spot).join(' ') + ')'">
          <ellipse rx="9" ry="4" class="thermal-source" />
          <path
            d="M-28-37L-1-2"
            class="ion beam"
            :marker-end="'url(#' + arrow + i + ')'"
          />
        </g>
        <path
          v-for="(line, j) in s.streams"
          :key="j"
          :d="flux(line)"
          class="se thermal-flux"
          :marker-end="'url(#' + arrow + i + ')'"
        />
        <text x="17" y="246" class="small">{{ s.legend }}</text>
        <text x="17" y="263" class="small">{{ s.detail }}</text>
      </svg>
    </div>
    <figcaption class="figure-caption">
      <strong>束流输入与传热路径</strong
      >橙色箭头止于自由表面，青绿虚线标出材料内部的热流方向。四图共用投影。焊点、片底和柱颈的实际热阻取决于接触面积、材料与边界。
    </figcaption>
  </figure>
</template>
