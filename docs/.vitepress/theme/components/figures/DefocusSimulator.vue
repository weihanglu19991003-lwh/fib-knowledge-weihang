<script setup lang="ts">
import { computed } from 'vue'
import type { FigureValues } from '../../lib/figure-config'
import { gaussianDensity } from '../../lib/models'
import { axisCeiling, series } from '../../lib/plot'
import FigurePlot from './FigurePlot.vue'
const props = defineProps<{ v: FigureValues }>()
const cases = [
  {offset:-1,label:'焦点在上'}, {offset:0,label:'样品面聚焦'}, {offset:1,label:'焦点在下'}
]
const sampleY = 131
const ray = (offset: number, direction: number) => {
  const sourceY = 71
  const exitY = 187
  const focusY = sampleY + offset * 23
  const xTop = -28 * direction
  const xBottom = 28 * direction
  const xOnSurface = offset < 0
    ? xBottom * (sampleY - focusY) / (exitY - focusY)
    : xTop * (focusY - sampleY) / (focusY - sourceY)
  const before = 'M'+xTop+' '+sourceY+(offset<0?'L0 '+focusY:'')+'L'+xOnSurface+' '+sampleY
  const extrapolated = 'M'+xOnSurface+' '+sampleY+(offset>0?'L0 '+focusY:'')+'L'+xBottom+' '+exitY
  return {before, extrapolated}
}
const extent = 120
const graph = computed(() => {
  const { i,sigma }=props.v
  const reference = gaussianDensity(i,10)
  const peak = gaussianDensity(i,sigma)
  return {
    ceiling: axisCeiling(Math.max(0.16,peak,reference)),
    curves:[
      {label:'参考 σ = 10 nm',ink:'bse dashed',points:series(-extent,extent,x=>gaussianDensity(i,10,x),481)},
      {label:'当前样品面',ink:'ion',points:series(-extent,extent,x=>gaussianDensity(i,sigma,x),481)}
    ]
  }
})
</script>
<template>
  <div class="figure-panels">
    <svg viewBox="0 0 360 268" class="scientific-svg" role="img" aria-label="离子束腰位于样品上方、表面和下方的三种示意">
      <title>样品面束宽与焦点位置示意</title>
      <text x="18" y="25" class="panel-title">A · 焦点与样品面</text>
      <g v-for="(state,index) in cases" :key="state.label" :transform="`translate(${63+index*117} 0)`">
        <rect v-if="v.focus===state.offset" x="-51" y="38" width="102" height="161" rx="4" class="selected-panel" data-graphic="focus-state"/>
        <text x="0" y="59" text-anchor="middle" class="small">{{ state.label }}</text>
        <rect x="-44" :y="sampleY" width="88" height="40" class="material"/>
        <g v-for="direction in [-1,1]" :key="direction">
          <path :d="ray(state.offset,direction).before" class="ion fine"/>
          <path :d="ray(state.offset,direction).extrapolated" class="ion fine dashed"/>
        </g>
        <path d="M0 70V190" class="guide-line"/>
        <circle cx="0" :cy="sampleY+state.offset*23" r="3" class="ion-dot"/>
        <path v-if="v.focus===state.offset" :d="`M${-Math.min(37,3+v.sigma*.65)} 131H${Math.min(37,3+v.sigma*.65)}`" class="ion" data-graphic="sample-width"/>
      </g>
      <text x="18" y="221" class="small">虚线为样品面之后的几何外推</text>
      <text x="18" y="244" class="small">焦点位置只显示概念，σ 由输入独立指定</text>
    </svg>
    <FigurePlot title="B · 样品面绝对电流密度" xlabel="过束心的位置（nm）" ylabel="j（pA/nm²）"
      :xmin="-extent" :xmax="extent" :ymax="graph.ceiling" :curves="graph.curves"/>
  </div>
</template>
