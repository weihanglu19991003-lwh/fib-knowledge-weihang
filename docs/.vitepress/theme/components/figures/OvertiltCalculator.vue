<script setup lang="ts">
import { computed, useId } from 'vue'
import { taper } from '../../lib/models'
import ArrowHead from './ArrowHead.vue'
import type { FigureValues } from '../../lib/figure-config'
const direction = useId()
const props = defineProps<{ v: FigureValues }>()
const panels = computed(() => {
  const { h, angle, comp } = props.v
  const before = taper(h, angle, 0), after = taper(h, angle, comp)
  // Geometry uses a shared height scale and a separate, exaggerated width scale.
  const heightPx = 24+112*h/20
  const topWidth = 84
  const bottom = (deg: number) => Math.max(12, Math.min(204, topWidth+1.9*heightPx*Math.tan(deg*Math.PI/180)))
  return [
    { title: 'A · 初始锥度', residual: before.residualDeg, difference: before.bottomMinusTopNm, bottomWidth: bottom(before.residualDeg), compensation: 0, heightPx },
    { title: 'B · 补偿后', residual: after.residualDeg, difference: after.bottomMinusTopNm, bottomWidth: bottom(after.residualDeg), compensation: comp, heightPx }
  ]
})
const tangentArc = (slope: number) => {
  const radius = 35
  const angle = Math.atan(slope)
  return 'M208,134 A35,35 0 0 '+(angle<0?1:0)+' '+(208+radius*Math.sin(angle))+','+(99+radius*Math.cos(angle))
}
const format = (value: number) => Number(value.toPrecision(4))
</script>
<template>
  <div class="figure-panels">
    <svg v-for="(panel,index) in panels" :key="panel.title" viewBox="0 0 360 302" class="scientific-svg" role="img" :aria-label="panel.title">
      <defs><ArrowHead :id="direction + index" /></defs>
      <title>{{ panel.title }}的双侧薄片截面</title>
      <text x="18" y="25" class="panel-title">{{ panel.title }}</text>
      <path :d="`M124 90V${109+panel.heightPx}M208 90V${109+panel.heightPx}`" class="guide-line"/>
      <polygon :points="`124,99 208,99 ${166+panel.bottomWidth/2},${99+panel.heightPx} ${166-panel.bottomWidth/2},${99+panel.heightPx}`"
        class="material" :data-graphic="index?'compensated-wall':'initial-wall'"/>
      <path v-if="panel.heightPx>39 && Math.abs(panel.residual)>0.01"
        :d="tangentArc((panel.bottomWidth-84)/(2*panel.heightPx))" class="bse" data-graphic="wall-angle"/>
      <rect x="124" y="84" width="84" height="15" class="cap-material"/>
      <text x="213" y="94" class="small">Pt/C 保护层</text>
      <path d="M124 73H208m-84 -4v8m84 -8v8" class="dimension"/>
      <text x="166" y="63" text-anchor="middle" class="small">顶部厚度</text>
      <g :transform="`translate(0 ${116+panel.heightPx})`">
        <path :d="`M${166-panel.bottomWidth/2} 0H${166+panel.bottomWidth/2}m${-panel.bottomWidth} -4v8m${panel.bottomWidth} -8v8`" class="dimension"/>
        <text x="166" y="18" text-anchor="middle" class="small">底部厚度</text>
      </g>
      <path :d="`M283 100V${99+panel.heightPx}m-4 ${-panel.heightPx+1}h8m-8 ${panel.heightPx-1}h8`" class="dimension"/>
      <text x="289" :y="104+panel.heightPx/2" class="small">{{ v.h }} µm</text>
      <g :transform="`rotate(${-panel.compensation},75,144)`" :data-graphic="index?'compensation-ray':undefined">
        <path d="M75 89V144" class="ion" :marker-end="'url(#' + direction + index + ')'"/>
      </g>
      <text x="19" y="77" class="small ion-label">Ga⁺</text>
      <text x="18" y="264" class="small">α {{ v.angle }}° · β {{ panel.compensation }}° · 残余 {{ format(panel.residual) }}°</text>
      <text x="18" y="287" class="strong">底 − 顶 {{ format(panel.difference) }} nm</text>
    </svg>
  </div>
  <p class="figure-detail">两幅共用显示尺度。高度映射为 24 + 5.6 × H[µm] 图形单位，侧向偏移按高度画幅与残余角正切绘制，并放大 1.9 倍。顶部宽度为示意参考，真实厚差以计算值为准。</p>
</template>
