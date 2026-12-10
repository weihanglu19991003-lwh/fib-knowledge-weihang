<script setup lang="ts">
import type { FigureValues } from '../../lib/figure-config'
defineProps<{ v: FigureValues }>()
const comparison = [1, 5, 30]
const size = (voltage: number) => 0.28 + 0.72 * (voltage / 30) ** .7
const scatterPaths = [
  'M0 0L-5 21 -24 43 -17 64 -36 92 -30 114',
  'M0 0L5 25 28 56 22 83 39 114 26 125',
  'M0 0L-4 35 10 64 -5 86 6 126 0 148',
  'M0 0L6 27 -12 46 -26 37 -39 20 -47 0',
  'M0 0L10 31 33 50 48 30 55 16 62 0'
]
</script>
<template>
  <div class="figure-panels">
    <svg viewBox="0 0 360 270" class="scientific-svg" role="img" aria-label="电子轨迹、近表面 SE 和较深 BSE 的定性截面">
      <title>固定假想材料中的多重散射</title>
      <text x="18" y="25" class="panel-title">A · {{ v.v }} kV 下的散射截面</text>
      <path d="M15 86H345V240H15Z" class="material"/>
      <path d="M15 86H345" class="surface"/>
      <path d="M156 86Q180 83 204 86L199 91H161Z" class="se-fill"/>
      <text x="20" y="112" class="small">近表面 SE 逃逸区</text><path d="M130 106L157 89" class="guide-line"/>
      <path d="M180 40V85l-4 -7m4 7l4 -7" class="sem"/>
      <g :transform="`translate(180 86) scale(${size(v.v)*0.9})`" data-graphic="interaction">
        <path d="M0 0C-20 31 -61 51 -59 94C-58 131 -22 151 0 148C35 151 63 129 63 94C60 49 18 22 0 0Z" class="electron-cloud"/>
        <path v-for="(path,index) in scatterPaths" :key="path" :d="path" :class="index<3?'sem fine':'bse'"/>
        <path d="M-47 0l-9 -19m0 0l1 8m-1 -8l7 4M62 0l18 -23m0 0l-7 4m7 -4l-2 8" class="bse"/>
      </g>
      <path d="M175 85q-17 -16 -8 -35m0 0l-6 7m6 -7l2 8" class="se"/>
      <text x="232" y="53" class="small">逸出 BSE</text>
      <text x="18" y="261" class="small">锯齿线代表多次散射的示意路径</text>
    </svg>
    <svg viewBox="0 0 360 270" class="scientific-svg" role="img" aria-label="同一示意尺度比较 1、5 和 30 kV">
      <title>同一示意尺度比较 1、5 和 30 kV</title>
      <text x="18" y="25" class="panel-title">B · 固定材料比较</text>
      <g v-for="(voltage,index) in comparison" :key="voltage" :transform="`translate(${61+117*index} 93)`">
        <text y="-42" text-anchor="middle">{{ voltage }} kV</text>
        <path d="M-53 0H53V140H-53Z" class="material"/>
        <path d="M0 -30V0l-4 -7m4 7l4 -7" class="sem"/>
        <g :transform="`scale(${size(voltage)*0.9})`">
          <path d="M0 0C-20 31 -61 51 -59 94C-58 131 -22 151 0 148C35 151 63 129 63 94C60 49 18 22 0 0Z" class="electron-cloud"/>
          <path v-for="path in scatterPaths" :key="path" :d="path" class="sem fine"/>
        </g>
      </g>
      <text x="18" y="258" class="small">同一任意比例 · 未计算真实深度</text>
    </svg>
  </div>
</template>
