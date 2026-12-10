<script setup lang="ts">
import { computed, useId } from 'vue'
import ArrowHead from './ArrowHead.vue'
import type { FigureValues } from '../../lib/figure-config'
const direction = useId()
const props = defineProps<{ v: FigureValues }>()
const cases = computed(() => [
  { title: '本次设定', voltage: props.v.v, current: props.v.i },
  { title: '改变电压 · 固定电流', voltage: props.v.v > 15 ? 5 : 30, current: props.v.i },
  { title: '改变电流 · 固定电压', voltage: props.v.v, current: props.v.i > 100 ? 10 : 1000 }
])
const flux = (current: number) => (Math.log10(current) + 1) / (Math.log10(30000) + 1)
</script>
<template>
  <div class="figure-panels">
    <svg class="scientific-svg" viewBox="0 0 360 278" role="img" aria-label="Ga⁺ 离子柱纵截面与入射">
      <defs><ArrowHead :id="direction" /></defs>
      <title>Ga⁺ 离子柱纵截面与入射</title>
      <text x="18" y="25" class="panel-title">A · 从离子源到样品</text>
      <path d="M124 43H234V137L213 179H145L124 137Z" class="column-body"/>
      <path d="M171 53H187L179 75Z" class="source-tip"/>
      <path d="M148 93H171M187 93H210M146 130Q159 139 169 130M189 130Q199 139 212 130" class="instrument"/>
      <path d="M173 76L178 210 M185 76L180 210" class="ion fine"/>
      <path d="M179 76V218" class="ion" :marker-end="'url(#' + direction + ')'"/>
      <g v-for="point in Math.round(2+flux(v.i)*8)" :key="point">
        <circle :cx="177+(point%3)*2" :cy="103+point*9" r="2.4" class="ion-dot"/>
      </g>
      <path d="M73 218H280V242H73Z" class="material"/>
      <text x="245" y="62">Ga⁺ 离子源</text><path d="M192 56H240" class="guide-line"/>
      <text x="245" y="96">加速电极</text><path d="M206 91H240" class="guide-line"/>
      <text x="245" y="136">离子光学</text><path d="M212 131H240" class="guide-line"/>
      <text x="21" y="194">Ga⁺ 入射</text><path d="M97 189H164" class="guide-line"/>
      <text x="179" y="260" text-anchor="middle">样品截面 Sample</text>
    </svg>
    <svg class="scientific-svg" viewBox="0 0 360 278" role="img" aria-label="固定电压或固定电流的比较">
      <title>固定电压或固定电流的比较</title>
      <text x="18" y="25" class="panel-title">B · 分别改变 V 与 I</text>
      <g v-for="(state,index) in cases" :key="state.title" :transform="`translate(0 ${49+index*66})`">
        <text x="18" y="0" class="strong">{{ state.title }}</text>
        <text x="19" y="20" class="small">能量</text>
        <text x="19" y="39" class="small">通量</text>
        <path d="M59 16H249M59 35H249" class="grid-line"/>
        <rect x="59" y="12" :width="190*state.voltage/30" height="8" class="ion-dot" :data-graphic="index===0?'energy':undefined"/>
        <rect x="59" y="31" :width="190*flux(state.current)" height="8" class="sem-fill" :data-graphic="index===0?'flux':undefined"/>
        <text x="259" y="20" class="small">{{ state.voltage }} keV</text>
        <text x="259" y="39" class="small">{{ state.current >= 1000 ? state.current/1000+' nA' : state.current+' pA' }}</text>
      </g>
      <text x="18" y="261" class="small">能量线性 · 通量条按 log₁₀(I / pA) 平移缩放</text>
    </svg>
  </div>
</template>
