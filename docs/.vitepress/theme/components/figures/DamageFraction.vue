<script setup lang="ts">
import { computed } from 'vue'
import type { FigureValues } from '../../lib/figure-config'
import { damageFraction } from '../../lib/models'
const props=defineProps<{ v: FigureValues }>()
const core = computed(()=>Math.max(0,1-2*props.v.layer/props.v.d))
const damaged = computed(()=>Number((damageFraction(props.v.d,props.v.layer)*100).toPrecision(4)))
</script>
<template>
  <div class="figure-panels">
    <svg viewBox="0 0 360 260" class="scientific-svg" role="img" aria-label="受加工圆柱的轴测图与截面位置">
      <title>加工圆柱和横截面位置</title>
      <text x="18" y="25" class="panel-title">A · 微柱侧壁</text>
      <path d="M98 82C98 61 219 61 219 82V199C219 221 98 221 98 199Z" class="material"/>
      <path d="M98 82A60.5 20 0 0 0 219 82V199A60.5 20 0 0 1 98 199Z" :class="v.layer>0?'damage-fill':'material'" data-graphic="pillar-wall"/>
      <ellipse cx="158.5" cy="82" rx="60.5" ry="20" class="damage-fill"/>
      <ellipse v-if="core>0" cx="158.5" cy="82" :rx="60.5*core" :ry="20*core" class="core-fill"/>
      <ellipse cx="158.5" cy="143" rx="60.5" ry="20" class="guide-line"/>
      <path d="M216 143H288" class="guide-line"/>
      <text x="241" y="135" class="small">横截面</text>
      <text x="19" y="249" class="small">直径归一化 · 仅考虑均匀侧壁层</text>
    </svg>
    <svg viewBox="0 0 360 260" class="scientific-svg" role="img" aria-label="侧壁损伤圆环、未损伤核心与尺寸标识">
      <title>圆环面积与总截面积的比值</title>
      <text x="18" y="25" class="panel-title">B · 横截面积</text>
      <circle cx="143" cy="122" r="68" class="damage-fill"/>
      <circle cx="143" cy="122" :r="68*core" class="core-fill" data-graphic="damage-core"/>
      <path d="M75 204H211m-136 -4v8m136 -8v8" class="dimension"/>
      <path :d="`M${143+68*core} 122H211`" class="dimension"/>
      <path d="M210 121L231 97H339" class="guide-line"/>
      <text x="143" y="227" text-anchor="middle" class="small">D = {{ v.d }} nm</text>
      <text x="233" y="88" class="small">δ 输入 {{ v.layer }} nm</text>
      <text x="233" y="128" class="small">损伤 {{ damaged }}%</text>
      <text x="233" y="149" class="small">核心 {{ Number((100-damaged).toPrecision(4)) }}%</text>
      <text x="18" y="250" class="small">{{ core===0 ? 'δ ≥ D/2 · 核心面积归零' : '蓝灰核心 · 橙色假设损伤层' }}</text>
    </svg>
  </div>
</template>
