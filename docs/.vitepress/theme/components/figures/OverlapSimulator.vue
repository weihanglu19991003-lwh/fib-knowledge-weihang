<script setup lang="ts">
import { computed } from 'vue'
import { scanDose, dwell, gaussianLatticeFactor } from '../../lib/models'
import { axisCeiling, series } from '../../lib/plot'
import type { FigureValues } from '../../lib/figure-config'
import FigurePlot from './FigurePlot.vue'
const props = defineProps<{ v: FigureValues; fixedDose: boolean }>()
const grid = computed(() => {
  const { d, i, us, overlap, oy } = props.v
  const scan = scanDose(d, overlap, oy, i, us, props.fixedDose)
  const sigma = d/Math.sqrt(8*Math.log(2))
  const ions = dwell(i,scan.dwellUs)
  const peak = ions/(2*Math.PI*sigma**2)
  const crossing = gaussianLatticeFactor(0, scan.py, sigma)
  const xmax = d*1.5
  const values = series(-xmax,xmax,x=>peak*crossing*gaussianLatticeFactor(x, scan.px, sigma))
  return { ...scan, xmax, ymax:axisCeiling(Math.max(...values,peak)), curves:[
    {label:'单点',ink:'bse dashed',points:series(-xmax,xmax,x=>peak*Math.exp(-((x/sigma)**2)/2))},
    {label:'点阵叠加',ink:'ion',points:values}
  ]}
})
const radius = 27
const x = (index: number) => 126+(index-1)*2*radius*grid.value.px/props.v.d
const y = (index: number) => 119+(index-1)*2*radius*grid.value.py/props.v.d
</script>
<template>
  <div class="figure-panels">
    <svg viewBox="0 0 360 268" class="scientific-svg" role="img" aria-label="独立 X/Y 步长的束斑网格">
      <title>圆形束斑与独立 X/Y 间距</title>
      <text x="18" y="25" class="panel-title">A · 束斑轮廓与点间距</text>
      <g v-for="row in 3" :key="row">
        <g v-for="column in 3" :key="column">
          <circle :cx="x(column-1)" :cy="y(row-1)" :r="radius" class="spot-circle" data-graphic="overlap-spot"/>
          <circle :cx="x(column-1)" :cy="y(row-1)" r="2" class="scan-point"/>
        </g>
      </g>
      <path :d="`M${x(1)} 222H${x(2)}m${x(1)-x(2)} -4v8m${x(2)-x(1)} -8v8 M226 ${y(1)}V${y(2)}m-4 ${y(1)-y(2)}h8m-8 ${y(2)-y(1)}h8`" class="dimension"/>
      <text x="128" y="246" class="small">pₓ {{ Number(grid.px.toPrecision(4)) }} nm</text>
      <text x="234" y="132" class="small">pᵧ {{ Number(grid.py.toPrecision(4)) }} nm</text>
      <text x="233" y="66" class="small">d {{ v.d }} nm</text>
      <text x="233" y="85" class="small">圆直径归一化</text>
    </svg>
    <FigurePlot title="B · 穿过点阵中心的剂量" xlabel="X（nm），Y = 0" ylabel="离子/nm² / 遍"
      :xmin="-grid.xmax" :xmax="grid.xmax" :ymax="grid.ymax" :curves="grid.curves"/>
  </div>
</template>
