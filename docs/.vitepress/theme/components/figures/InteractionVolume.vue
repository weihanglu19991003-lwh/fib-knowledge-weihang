<script setup lang="ts">
import ArrowHead from './ArrowHead.vue'
import { useId } from 'vue'
import { electronEnvelope, electronCore, electronPaths, backscatter } from '../../lib/scattering'
import type { FigureValues } from '../../lib/figure-config'
defineProps<{ v: FigureValues }>()
const comparison = [1, 5, 30]
const scale = (voltage: number) => 0.2 + 0.8 * (voltage / 30) ** 0.7
const arrow = useId()
const exitScale = (voltage: number) => scale(voltage) * .87
</script>
<template>
  <div class="figure-panels">
    <svg
      viewBox="0 0 360 278"
      class="scientific-svg"
      role="img"
      aria-label="电子多重散射、SE 与 BSE 的产生和出射"
    >
      <defs>
        <ArrowHead :id="arrow" />
      </defs>
      <text x="17" y="27" class="panel-title">A · {{ v.v }} kV 的电子散射</text>
      <path d="M15 87h330v154H15Z" class="material" />
      <path d="M15 87h330" class="surface" />
      <path d="M123 87h103" class="se fine" />
      <g
        :transform="'translate(166 87) scale(' + scale(v.v) * 0.87 + ')'"
        data-graphic="interaction"
      >
        <path :d="electronEnvelope" class="electron-cloud" />
        <path :d="electronCore" class="scattering-core" />
        <path v-for="path in electronPaths" :key="path" :d="path" class="sem fine" />
        <path :d="backscatter" class="bse curve" />
      </g>
      <path
        :d="`M${166 + 56 * exitScale(v.v)} 87L237 49`"
        class="bse curve"
        :marker-end="'url(#' + arrow + ')'"
      />
      <path
        :d="`M${166 - 7 * exitScale(v.v)} ${87 + 11 * exitScale(v.v)}L${166 - 8 * exitScale(v.v)} 87Q138 75 125 66`"
        class="se"
        :marker-end="'url(#' + arrow + ')'"
      />
      <path d="M166 44v40" class="sem" :marker-end="'url(#' + arrow + ')'" />
      <text x="106" y="70" class="small">SE</text>
      <text x="245" y="48" class="small">BSE 逸出</text>
      <text x="20" y="107" class="small">浅表区</text>
      <path d="M63 102L120 89" class="annotation" />
      <text x="20" y="263" class="small">
        深处折线 · 多次散射　阴影 · 定性相互作用区域
      </text>
    </svg>
    <svg
      viewBox="0 0 360 278"
      class="scientific-svg"
      role="img"
      aria-label="固定样品材料、共同尺度下三档电压的示意截面"
    >
      <text x="17" y="27" class="panel-title">B · 同材质、同截面尺度</text>
      <path d="M16 101H344V239H16Z" class="material" />
      <path d="M16 101h328" class="surface" />
      <path d="M122 77v162M233 77v162" class="guide-line" />
      <g
        v-for="(voltage, index) in comparison"
        :key="voltage"
        :transform="'translate(' + (69 + 110 * index) + ' 101)'"
      >
        <text y="-47" text-anchor="middle">{{ voltage }} kV</text>
        <path d="M0-36v35" class="sem" :marker-end="'url(#' + arrow + ')'" />
        <g :transform="'scale(' + scale(voltage) * 0.7 + ')'">
          <path :d="electronEnvelope" class="electron-cloud" />
          <path :d="electronCore" class="scattering-core" />
          <path v-for="path in electronPaths" :key="path" :d="path" class="sem fine" />
          <path :d="backscatter" class="bse fine" />
        </g>
      </g>
      <text x="17" y="263" class="small">
        散射体积随入射能变化，阴影边界无法换算为实测深度。
      </text>
    </svg>
  </div>
</template>
