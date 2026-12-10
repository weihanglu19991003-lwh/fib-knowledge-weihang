<script setup lang="ts">
import { computed } from 'vue'
import { profile } from '../../lib/models'
import { axisCeiling, series } from '../../lib/plot'
import type { FigureValues } from '../../lib/figure-config'
import FigurePlot from './FigurePlot.vue'
const props = defineProps<{ v: FigureValues }>()
const threshold = 0.2
const parts = computed(() => {
  const { sigma, tail, time } = props.v
  const xmax = Math.max(4, 8*sigma)
  const weight = tail / 100
  const total = (x: number) => profile(x, sigma, weight)
  const dose = (x: number) => total(x) * time
  let left = 0, right = xmax
  for (let step = 0; step < 40; step++) {
    const mid = (left + right) / 2
    if (dose(mid) >= threshold) left = mid
    else right = mid
  }
  return {
    xmax,
    peak: axisCeiling(total(0)),
    maxDose: axisCeiling(Math.max(dose(0), threshold)),
    width: left,
    traces: [
      { label: '核心', ink: 'sem', points: series(-xmax, xmax, x => (1-weight)*profile(x,sigma,0)) },
      { label: '宽尾', ink: 'bse dashed', points: series(-xmax, xmax, x => weight*profile(x,sigma*4,0)) },
      { label: '总分布', ink: 'ion', points: series(-xmax, xmax,total) }
    ],
    dose: [{ label: '累计剂量', ink: 'ion', points: series(-xmax, xmax,dose) }]
  }
})
</script>
<template>
  <div class="figure-panels">
    <FigurePlot title="A · 核心、尾部与总剖面" xlabel="横向位置 x（归一化）" ylabel="归一化线分布"
      :xmin="-parts.xmax" :xmax="parts.xmax" :ymax="parts.peak" :curves="parts.traces"/>
    <FigurePlot title="B · 累计剂量与阈值" xlabel="横向位置 x（归一化）" ylabel="累计剂量（相对单位）"
      :xmin="-parts.xmax" :xmax="parts.xmax" :ymax="parts.maxDose" :curves="parts.dose"
      :threshold="threshold" :region="parts.width>0?[-parts.width,parts.width]:undefined"/>
  </div>
</template>
