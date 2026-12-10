<script setup lang="ts">
import { useId } from 'vue'
import ArrowHead from './ArrowHead.vue'
import type { FigureValues } from '../../lib/figure-config'
const direction = useId()
defineProps<{ v: FigureValues }>()
const cx = 177, cy = 215
const point = (angle: number, r: number) => [cx-r*Math.sin(angle*Math.PI/180),cy-r*Math.cos(angle*Math.PI/180)]
function arc(start: number, end: number, r: number) {
  const a = point(start,r), b = point(end,r)
  return `M${a.join(',')}A${r},${r} 0 0 ${end<start?1:0} ${b.join(',')}`
}
</script>
<template>
  <div class="figure-panels figure-single">
    <svg viewBox="0 0 360 288" class="scientific-svg" role="img" aria-label="52 度双柱与样品台共心倾斜">
      <defs><ArrowHead :id="direction" /></defs>
      <title>52° 双柱与样品台共心倾斜</title>
      <text x="18" y="24" class="panel-title">共心截面 · 入射角以外法线为参考</text>
      <g v-for="axis in [0,52]" :key="axis" :transform="`rotate(${-axis},177,215)`">
        <path d="M155 69H199V118L191 133H163L155 118Z" class="column-body"/>
        <path d="M163 115H172M182 115H191" class="instrument"/>
        <path d="M177 78V211" :marker-end="'url(#' + direction + ')'" :class="axis===0?'sem':'ion'"/>
      </g>
      <text x="209" y="88" class="sem-label">SEM 镜筒</text>
      <text x="18" y="111" class="ion-label">FIB 镜筒</text>
      <path :d="arc(0,52,74)" class="guide-line"/>
      <text x="144" y="142" class="small">52°</text>
      <g :transform="`rotate(${-v.tilt},177,215)`" data-graphic="stage">
        <path d="M126 219H228V231H126Z" class="column-body"/>
        <path d="M148 215H206V219H148Z" class="material"/>
        <path d="M177 215V103" :marker-end="'url(#' + direction + ')'" class="normal-line"/>
      </g>
      <path v-if="v.tilt>0" :d="arc(0,v.tilt,36)" class="sem" data-graphic="sem-angle"/>
      <path v-if="v.tilt!==52" :d="arc(52,v.tilt,51)" class="ion" data-graphic="fib-angle"/>
      <circle cx="177" cy="215" r="4.5" class="coincidence"/>
      <path d="M183 215L239 239H341" class="guide-line"/>
      <text x="240" y="258" class="small">Coincidence 共心点</text>
      <text x="19" y="265" class="small">虚线样品法线 · 倾角 {{ v.tilt }}°</text>
    </svg>
  </div>
</template>
