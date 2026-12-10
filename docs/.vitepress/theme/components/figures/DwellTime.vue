<script setup lang="ts">
import { computed, useId } from 'vue'
import ArrowHead from './ArrowHead.vue'
import type { FigureValues } from '../../lib/figure-config'
import { dwell } from '../../lib/models'
const direction = useId()
const props = defineProps<{ v: FigureValues }>()
const cells = Array.from({length:32}, (_,index) => {
  const row = Math.floor(index/8)
  const order = index % 8
  return { x: 48+(row%2 ? 7-order : order)*35, y: 65+row*34 }
})
const raster = cells.map(({x,y},index) => `${index?'L':'M'}${x} ${y}`).join('')
const examples = computed(() => {
  const totalTime = props.v.us*props.v.passes
  return [
    { label:'当前扫描', passes:props.v.passes, dwell:props.v.us, y:58 },
    { label:'短驻留多遍', passes:props.v.passes*2, dwell:props.v.us/2, y:117 },
    { label:'长驻留单遍', passes:1, dwell:totalTime, y:176 }
  ]
})
const timeHalo = computed(() => 8 + (Math.log10(props.v.us) + 1) * 2)
const fluxIndicators = computed(() => Math.floor(Math.log10(props.v.i) * 3) + 2)
const format = (n: number) => Number(n.toPrecision(4))
</script>
<template>
  <div class="figure-panels">
    <svg viewBox="0 0 360 255" class="scientific-svg" role="img" aria-label="二维蛇形栅格、当前与下一驻留点">
      <defs><ArrowHead :id="direction" :size="7" /></defs>
      <title>二维蛇形栅格的访问顺序</title>
      <text x="18" y="25" class="panel-title">A · 蛇形光栅</text>
      <rect x="27" y="48" width="288" height="140" class="material"/>
      <path :d="raster" class="guide-line"/>
      <path v-for="(y,i) in [65,99,133,167]" :key="y" :d="`M${i%2 ? 162 : 126} ${y}h${i%2 ? -24 : 24}`" class="instrument fine" :marker-end="'url(#' + direction + ')'"/>
      <circle :cx="cells[v.point-1].x" :cy="cells[v.point-1].y" :r="timeHalo" class="spot-circle" data-graphic="dwell-time"/>
      <circle v-for="({x,y},index) in cells" :key="index" :cx="x" :cy="y" :r="index===v.point-1?7:index===v.point%32?6:3"
        :class="index===v.point-1?'ion-dot':index===v.point%32?'scan-next':'scan-point'" :data-graphic="index===v.point-1?'dwell-point':undefined"/>
      <text x="27" y="217">{{ v.us }} µs / 点 · {{ v.passes }} 遍</text>
      <path v-for="index in fluxIndicators" :key="index" :d="`M${226 + (index-1)*7} 208v9`" class="ion fine" data-graphic="dwell-flux"/>
      <text x="27" y="240" class="small">{{ v.point }} 当前实心 · {{ v.point%32+1 }} 下一空心{{ v.point===32?'（下一遍）':'' }}</text>
    </svg>
    <svg viewBox="0 0 360 255" class="scientific-svg" role="img" aria-label="同剂量的驻留时间与遍数比较">
      <title>同电流、同每点剂量的照射时间分配</title>
      <text x="18" y="25" class="panel-title">B · 等总驻留，不同遍数</text>
      <g v-for="item in examples" :key="item.label" :transform="`translate(18 ${item.y})`">
        <text y="-2">{{ item.label }} · {{ format(item.dwell) }} µs × {{ item.passes }}</text>
        <rect v-for="index in item.passes" :key="index" :x="(index-1)*323/item.passes" y="9"
          :width="323/item.passes-Math.min(2,32/item.passes)" height="10" class="ion-dot"
          :data-graphic="item.label==='当前扫描'?'dwell-pass':undefined"/>
      </g>
      <text x="18" y="228" class="small">每点累计 {{ format(v.us*v.passes) }} µs · {{ format(dwell(v.i,v.us)*v.passes) }} 个离子</text>
      <text x="18" y="246" class="small">横条：等总曝光 · 未计回扫间隔</text>
    </svg>
  </div>
  <p class="figure-detail">当前点外圈按驻留时间对数扩大，短线数按电流对数增加。它们编码时间和通量，不表示束斑变大。</p>
</template>
