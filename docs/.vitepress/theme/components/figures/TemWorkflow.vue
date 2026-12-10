<script setup lang="ts">
import { useId } from 'vue'
import ArrowHead from './ArrowHead.vue'

type Point = [number, number]
const direction = useId()
const stages = [
  ['定位与保护层', '沉积层覆盖目标区域和两侧余量'],
  ['开槽与预减薄', '两槽露出侧壁，中央条带仍在基体上'],
  ['释放与转移', '针尖焊牢后释放并转移薄片'],
  ['上网与交替减薄', '薄片焊到网格立柱，再分两面减薄'],
  ['低能清理与检查', '用低能清理前序受损表层'],
]

function polygon(...points: Point[]) {
  return 'M' + points.join('L') + 'Z'
}

function surface(u: number, v: number, height = 0): Point {
  return [31 + 163 * u + 83 * v, 120 + 40 * u - 47 * v - height]
}

function patch(u0: number, v0: number, u1: number, v1: number, height = 0) {
  return polygon(
    surface(u0, v0, height),
    surface(u1, v0, height),
    surface(u1, v1, height),
    surface(u0, v1, height),
  )
}

const stockFront = polygon(surface(0, 0), surface(1, 0), surface(1, 0, -32), surface(0, 0, -32))
const stockEnd = polygon(surface(1, 0), surface(1, 1), surface(1, 1, -32), surface(1, 0, -32))
const capTop = patch(.28, .38, .74, .58, 6)
const capFront = polygon(surface(.28, .38, 6), surface(.74, .38, 6), surface(.74, .38), surface(.28, .38))
const capEnd = polygon(surface(.74, .38, 6), surface(.74, .58, 6), surface(.74, .58), surface(.74, .38))
const trenches = [[.11, .31], [.66, .86]].map(([start, end]) => ({
  mouth: patch(.14, start, .85, end),
  floor: patch(.14, start, .85, end, -16),
  wall: polygon(surface(.14, end), surface(.85, end), surface(.85, end, -16), surface(.14, end, -16)),
}))

function foil(u: number, v: number, drop = 0): Point {
  return [105 + 152 * u + 11 * v, 115 - 39 * u + 7 * v + drop]
}

const foilTop = polygon(foil(0, 0), foil(1, 0), foil(1, 1), foil(0, 1))
const foilFront = polygon(foil(0, 1), foil(1, 1), foil(1, 1, 56), foil(0, 1, 56))
const foilEnd = polygon(foil(0, 0), foil(0, 1), foil(0, 1, 56), foil(0, 0, 56))
const foilCap = polygon(foil(0, 0, -5), foil(1, 0, -5), foil(1, 1, -5), foil(0, 1, -5))
const foilCapFront = polygon(foil(0, 1, -5), foil(1, 1, -5), foil(1, 1), foil(0, 1))
const foilCapEnd = polygon(foil(0, 0, -5), foil(0, 1, -5), foil(0, 1), foil(0, 0))
const window = polygon(foil(.3, 1, 15), foil(.72, 1, 15), foil(.72, 1, 43), foil(.3, 1, 43))

const shank: Point = [29, 59]
const tip: Point = [111, 117.5]
const shaftAngle = Math.atan2(tip[1] - shank[1], tip[0] - shank[0])
function needleAt(t: number, radius = 0): Point {
  return [
    shank[0] + (tip[0] - shank[0]) * t - Math.sin(shaftAngle) * radius,
    shank[1] + (tip[1] - shank[1]) * t + Math.cos(shaftAngle) * radius,
  ]
}
const needle = `M${needleAt(0, -5.4)}L${needleAt(.43, -5.4)}
  Q${needleAt(.6, -5.4)} ${needleAt(.79, -2.8)}
  Q${needleAt(.92, -1.8)} ${tip}
  Q${needleAt(.92, 1.8)} ${needleAt(.79, 2.8)}
  Q${needleAt(.6, 5.4)} ${needleAt(.43, 5.4)}
  L${needleAt(0, 5.4)}Z`
const needleHighlight = `M${needleAt(.04, -2.25)}L${needleAt(.43, -2.25)}
  Q${needleAt(.62, -2.25)} ${needleAt(.78, -1.15)}`
</script>

<template>
  <svg
    v-for="([title, note], step) in stages"
    :key="title"
    viewBox="0 0 318 230"
    class="scientific-svg"
    role="img"
    :aria-label="title"
  >
    <defs>
      <ArrowHead :id="direction + step" />
      <clipPath v-for="(trench, i) in trenches" :key="i" :id="direction + '-trench' + step + i">
        <path :d="trench.mouth" />
      </clipPath>
    </defs>
    <text x="16" y="29" class="panel-title">{{ title }}</text>
    <g v-if="step < 2">
      <path :d="stockEnd" class="thermal-side" />
      <path :d="stockFront" class="thermal-front" />
      <path :d="patch(0, 0, 1, 1)" class="thermal-top" />
      <g v-if="step === 1">
        <g v-for="(trench, i) in trenches" :key="i">
          <path :d="trench.mouth" class="tem-trench" />
          <g :clip-path="'url(#' + direction + '-trench' + step + i + ')'">
            <path :d="trench.wall" class="thermal-side" />
            <path :d="trench.floor" class="thermal-front" />
          </g>
        </g>
      </g>
      <path :d="capEnd" class="tem-cap-side" />
      <path :d="capFront" class="tem-cap-side" />
      <path :d="capTop" class="cap-material" />
      <path :d="patch(.39, .43, .66, .53, 6)" class="bse dashed fine" />
      <path d="M173 116l66 47h46" class="annotation" />
      <text x="238" y="181" class="small">ROI 投影</text>
      <g v-if="step === 0">
        <path d="M269 50l8 10-45 30q-3 3-7-3l-3-4Z" class="thermal-side" />
        <path d="M269 50l2 5-44 32-5-4Z" class="thermal-top" />
        <ellipse cx="227" cy="86" rx="4" ry="2.1" transform="rotate(50 227 86)" class="tem-nozzle" />
        <path d="M225 89Q211 94 193 105M223 87Q206 92 178 104M227 90Q217 103 197 112" class="se fine dashed" />
        <path d="M245 70l49-16v-8" class="annotation" />
        <text x="239" y="39" class="small">GIS 喷嘴</text>
        <path d="M120 103L80 79H47" class="annotation" />
        <text x="21" y="69" class="small">保护层</text>
      </g>
      <path v-else d="M118 62l19 48" class="ion" :marker-end="'url(#' + direction + step + ')'" />
    </g>
    <g v-else>
      <g v-if="step >= 3">
        <path d="M36 173l55-19 50 30-55 18Z" class="cap-material" />
        <path d="M36 173l50 29v5l-50-28Z M86 202l55-18v5l-55 18Z" class="tem-cap-side" />
        <path d="M87 97l13-6 12 8-13 6Z" class="cap-material" />
        <path d="M87 97l12 8v69l-12-8Z M99 105l13-6v70l-13 5Z" class="tem-cap-side" />
      </g>
      <path :d="foilEnd" class="thermal-side" />
      <path :d="foilFront" class="thermal-front" />
      <path :d="foilTop" class="thermal-top" />
      <path :d="foilCapEnd" class="tem-cap-side" />
      <path :d="foilCapFront" class="tem-cap-side" />
      <path :d="foilCap" class="cap-material" />
      <g v-if="step === 2">
        <path d="M108 117q5-5 12-3 7 2 6 5-2 3-8 4-7 1-10-2Z" class="tem-weld" />
        <path d="M116 123q6-3 10-4 3 5 0 9-4 4-10 2-3-3 0-7Z" class="tem-weld" />
        <path :d="needle" class="thermal-side" />
        <ellipse
          :cx="shank[0]"
          :cy="shank[1]"
          rx="2.1"
          ry="5.4"
          :transform="`rotate(${(shaftAngle * 180) / Math.PI} ${shank.join(' ')})`"
          class="thermal-top"
        />
        <path :d="needleHighlight" class="needle-highlight" />
        <path d="M117 127l-31 22H32" class="annotation" />
        <text x="25" y="165" class="small">针尖焊接区</text>
        <path d="M188 97l20-36h78" class="annotation" />
        <text x="212" y="55" class="small">保护层</text>
      </g>
      <path v-else d="M105 127l11 2 5 36-7 11-9-7-6-10 1-24Z" class="tem-weld" />
      <path
        v-for="beam in step === 3 ? ['M214 48l-19 60', 'M143 62l12 60'] : []"
        :key="beam"
        :d="beam"
        class="ion"
        :marker-end="'url(#' + direction + step + ')'"
      />
      <g v-if="step === 4">
        <path :d="window" class="electron-cloud" />
        <path d="M270 59l-49 53" class="ion" :marker-end="'url(#' + direction + step + ')'" />
        <path d="M207 130l21 35h59" class="annotation" />
        <text x="232" y="181" class="small">电子透明区</text>
      </g>
    </g>
    <text x="16" y="220" class="small">{{ note }}</text>
  </svg>
</template>
