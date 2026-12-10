<script setup lang="ts">
import { computed } from 'vue'
import Inputs from './Inputs.vue'
import { useInputs, type Field } from './useInputs'
import { numberText as f } from '../../lib/operations'
const fields: Field[] = [
  ['beam', '标称直径 (nm)', 0.1, 1000],
  ['total', '界面显示 Total Diameter (nm)', 0.1, 5000],
  ['ox', 'X 重叠 (%)', -100, 99],
  ['oy', 'Y 重叠 (%)', -100, 99],
]
const {
  operation,
  linked,
  toggle,
  values: v,
  error,
  set,
} = useInputs(fields, [10, 20, 50, 25], { ox: 'overlapX', oy: 'overlapY' })
const pitch = computed(() => [
  v.total * (1 - v.ox / 100),
  v.total * (1 - v.oy / 100),
])
function zeroOverlap(factor: number) {
  operation.params.value.rid = String((factor - 1) * 100)
  set('total', v.beam * factor)
  set('ox', 0)
  set('oy', 0)
}
</script>
<template>
  <section class="op-box">
    <div class="op-title">从有效直径核对采样网格</div>
    <button type="button" :aria-pressed="linked" @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <Inputs :fields="fields" :values="v" @change="set" />
    <div class="op-actions">
      <button @click="zeroOverlap(1)">RID 0%，零重叠案例</button
      ><button @click="zeroOverlap(2)">RID 100%，零重叠案例</button>
    </div>
    <p v-if="error">{{ error }}</p>
    <p v-else>
      <button @click="operation.params.value.pitch = String(pitch[0])">
        将 X 步长用于物理路径
      </button>
      几何步长 X / Y 为 {{ f(pitch[0]) }} /
      {{ f(pitch[1]) }} nm。教材模型以有效直径为基准，两个按钮仅复现手册 7-20
      的边界算例。非零 Blur 或 Defocus 请填入界面实际显示的 Total
      Diameter，并核对设备报告的 Pitch。
    </p>
  </section>
</template>
