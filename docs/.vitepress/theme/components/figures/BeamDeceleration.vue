<script setup lang="ts">
import { computed, useId } from 'vue'
import { landingEnergy } from '../../lib/models'
import ArrowHead from './ArrowHead.vue'
import type { FigureValues } from '../../lib/figure-config'
const direction = useId()
const props = defineProps<{ v: FigureValues }>()
const landing = computed(() => landingEnergy(props.v.v, props.v.bias))
const landingText = computed(() => landing.value.reachesSample ? (landing.value.energyEV / 1000).toPrecision(3)+' keV' : '未到达')
const fieldEnd = computed(() => 154 - (Math.abs(props.v.bias)/10000)*60)
</script>
<template>
  <div class="figure-panels">
    <svg v-for="(retarded,i) in [false,true]" :key="String(retarded)" viewBox="0 0 360 270" class="scientific-svg" role="img" :aria-label="retarded?'样品偏压与入射能':'零偏压的等入射能对照'">
      <defs><ArrowHead :id="direction + i" /></defs>
      <title>{{ retarded ? '柱压与样品电势的组合' : '等入射能的零偏压对照' }}</title>
      <text x="18" y="25" class="panel-title">{{ retarded?'B · 样品偏压':'A · 普通低柱压对照' }}</text>
      <path d="M126 47H234V111L212 130H148L126 111Z" class="column-body"/>
      <path d="M151 84H172M188 84H209" class="instrument"/>
      <text x="248" y="70" class="small">电子柱</text>
      <text x="248" y="90" class="small">{{ retarded ? v.v+' kV' : landingText }}</text>
      <path d="M38 210H322V235H38Z" class="material"/>
      <g v-if="retarded && v.bias !== 0" class="bse" data-graphic="field">
        <path v-for="x in [102,124,237,259]" :key="x" :d="v.bias<0?`M${x} ${fieldEnd}V199`:`M${x} 199V${fieldEnd}`" :marker-end="'url(#' + direction + i + ')'"/>
      </g>
      <path v-if="landing.reachesSample" d="M180 54V210" class="sem" :marker-end="'url(#' + direction + i + ')'" data-graphic="landing"/>
      <path v-else-if="retarded" d="M180 54V170Q187 191 198 170L213 139" class="sem" :marker-end="'url(#' + direction + i + ')'" data-graphic="landing"/>
      <path v-if="landing.reachesSample" :d="retarded && v.bias<0 ? 'M180 209Q206 166 235 141' : 'M180 209L219 178'" class="se" :marker-end="'url(#' + direction + i + ')'"/>
      <text x="22" y="145" class="small">{{ retarded ? (v.bias<0?'减速场 E':v.bias>0?'加速场 E':'无偏压场') : '无偏压场' }}</text>
      <text x="21" y="195" class="small">入射 {{ landingText }}</text>
      <text x="179" y="226" text-anchor="middle">样品 {{ retarded ? v.bias : 0 }} V</text>
      <text x="18" y="256" class="small">{{ landing.reachesSample?'青绿色：出射电子（路径示意）':'截止情形没有等入射能成像对照' }}</text>
    </svg>
  </div>
</template>
