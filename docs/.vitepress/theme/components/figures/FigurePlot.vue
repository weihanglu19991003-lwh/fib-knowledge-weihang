<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{
  title: string
  xlabel: string
  ylabel: string
  xmin: number
  xmax: number
  ymax: number
  curves: { points: number[]; label: string; ink: string }[]
  threshold?: number
  region?: [number, number]
}>()
const chart = { left: 57, top: 50, right: 337, bottom: 174 }
const px = (position: number) => chart.left + (position - props.xmin) / (props.xmax - props.xmin) * (chart.right - chart.left)
const py = (value: number) => chart.bottom - value / props.ymax * (chart.bottom - chart.top)
const format = (value: number) => Number(value.toPrecision(3)).toString()
const ticks = [0, 1, 2, 3, 4].map(n => n / 4)
const lines = computed(() => props.curves.map(curve => ({
  ...curve,
  path: curve.points.map((point,index) => `${index ? 'L' : 'M'}${px(props.xmin + index / (curve.points.length - 1) * (props.xmax - props.xmin)).toFixed(2)},${py(point).toFixed(2)}`).join(' ')
})))
</script>
<template>
  <svg class="scientific-svg" viewBox="0 0 360 268" role="img" :aria-label="title">
    <title>{{ title }}</title>
    <text x="18" y="24" class="panel-title">{{ title }}</text>
    <text x="57" y="43" class="small">{{ ylabel }}</text>
    <rect v-if="region" :x="px(region[0])" :width="px(region[1])-px(region[0])" y="50" height="124" class="dose-zone" data-graphic="dose-boundary" />
    <g v-for="part in ticks" :key="part">
      <path :d="`M57 ${py(part*ymax)}H337`" class="grid-line"/>
      <text x="51" :y="py(part*ymax)+4" text-anchor="end" class="tick">{{ format(part*ymax) }}</text>
      <text :x="px(xmin+part*(xmax-xmin))" y="190" text-anchor="middle" class="tick">{{ format(xmin+part*(xmax-xmin)) }}</text>
    </g>
    <path d="M57 50V174H337" class="instrument"/>
    <path v-if="threshold !== undefined" :d="`M57 ${py(threshold)}H337`" class="guide-line" />
    <path v-for="line in lines" :key="line.label" :d="line.path" :class="line.ink" :data-curve="line.label" class="curve"/>
    <text x="197" y="212" text-anchor="middle">{{ xlabel }}</text>
    <g v-for="(line,index) in lines" :key="line.label" :transform="`translate(${20 + 168*(index%2)},${232 + 19*Math.floor(index/2)})`">
      <path d="M0 0H23" :class="line.ink" class="curve"/>
      <text x="29" y="4" class="small">{{ line.label }}</text>
    </g>
  </svg>
</template>
