<script setup lang="ts">
import { computed, ref } from 'vue'
import { useOperation } from '../../lib/context'
import { calibration, numberText as f } from '../../lib/operations'

const op = useOperation()
const current = op.numeric('current'),
  time = op.numeric('total'),
  area = op.numeric('area'),
  kRef = op.numeric('kRef')
const depth = ref(1),
  volume = ref<number | null>(null)
const result = computed(() => {
  try {
    const k = calibration(
      typeof volume.value === 'number'
        ? volume.value
        : area.value * depth.value,
      time.value,
      current.value,
    )
    return { k, charge: (current.value * time.value) / 1000 }
  } catch {
    return null
  }
})
function apply() {
  if (!result.value) return
  op.params.value.k = String(result.value.k)
  op.shared.measured.value = true
}
</script>
<template>
  <section class="op-box" aria-label="测试坑标定">
    <h3 class="op-title">用测试坑标定有效 K</h3>
    <div class="op-inputs">
      <label
        >电流 (pA)<input v-model.number="current" type="number" step="any"
      /></label>
      <label
        >实际开束 (s)<input v-model.number="time" type="number" step="any"
      /></label>
      <label
        >坑底面积 (µm²)<input v-model.number="area" type="number" step="any"
      /></label>
      <label
        >平均深度 (µm)<input v-model.number="depth" type="number" step="any"
      /></label>
      <label
        >或输入实测体积 (µm³)<input
          v-model.number="volume"
          type="number"
          step="any"
      /></label>
    </div>
    <p v-if="result">
      电荷 {{ f(result.charge) }} nC · 有效 K {{ f(result.k) }} µm³/nC<span
        v-if="kRef > 0"
      >
        · 相对参考 K 的 Z 倍率 {{ f(kRef / result.k) }}×</span
      >
    </p>
    <p v-else role="status">填写正的体积（或面积和深度）、电流及开束时间。</p>
    <button @click="apply" :disabled="!result">将 K 用于本次计算</button>
    <p class="op-note">
      实测体积优先。侧壁有锥度或底面明显不平时，用实测轮廓积分。
    </p>
  </section>
</template>
