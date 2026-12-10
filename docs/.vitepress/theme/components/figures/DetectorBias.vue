<script setup lang="ts">
import { computed } from 'vue'
import type { FigureValues } from '../../lib/figure-config'
const props = defineProps<{ v: FigureValues }>()
const states = computed(() => [
  { title: '本次设定', bias: props.v.bias },
  { title: '负偏压', bias: -100 }, { title: '零偏压', bias: 0 }, { title: '正偏压', bias: 150 }
])
const sePath = (bias: number) => bias > 0
  ? `M115 153Q${152+bias/6} ${29+bias/10} 255 88`
  : bias < 0 ? `M115 153Q${185+bias/5} ${65-bias/6} 201 153` : 'M115 153L174 69'
</script>
<template>
  <div class="figure-panels">
    <svg v-for="state in states" :key="state.title" viewBox="0 0 360 204" class="scientific-svg" role="img" :aria-label="state.title+'，探测器栅极 '+state.bias+' V'">
      <title>{{ state.title }}下的收集极与轨迹</title>
      <text x="18" y="25" class="panel-title">{{ state.title }} · {{ state.bias > 0 ? '+' : '' }}{{ state.bias }} V</text>
      <path d="M32 153H322V178H32Z" class="material"/>
      <path d="M115 47V151l-4 -7m4 7l4 -7" class="sem"/>
      <path d="M252 70H310V106H252Z" class="column-body"/>
      <path d="M255 68V108M261 71V105M267 73V103" class="instrument"/>
      <text x="231" y="54" class="small">收集栅极</text>
      <path d="M22 89H77" class="guide-line"/><path :d="sePath(state.bias)" class="se" :data-graphic="state.title==='本次设定'?'se-path':undefined"/>
      <path d="M115 153L249 82l-8 1m8 -1l-5 7" class="bse"/>
      <text x="22" y="84" class="small se-label">低能 SE</text><text x="173" y="143" class="small bse-label">高能 BSE</text>
      <text x="32" y="197" class="small">样品参考 0 V · 路径示意</text>
    </svg>
  </div>
</template>
