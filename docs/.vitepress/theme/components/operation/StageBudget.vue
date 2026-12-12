<script setup lang="ts">
import { computed, ref } from 'vue'
import { defaults } from '../../lib/reference-parameters'
import { useOperation } from '../../lib/context'
import { exposure, numberText as f } from '../../lib/operations'
const props = defineProps<{ stage: string }>()
const selected = ref(props.stage)
const stages =
  props.stage === '5 kV 清理' ? ['5 kV 清理', '2 kV 清理'] : [props.stage]
const example = computed(() => defaults[selected.value])
const { numeric, params, linked, toggle, shared } = useOperation()
const t = numeric('thickness'),
  target = numeric('targetThickness'),
  reserve = numeric('reserve'),
  interval = numeric('segment'),
  a = ref(50)
function applyCase() {
  const r = example.value
  if (!r) return
  for (const k of ['voltage', 'current', 'pattern', 'device', 'dwell'] as const)
    if (r[k]) params.value[k] = r[k]!
  if (r.k) params.value.k = r.k
  if (linked.value) shared.source.value = r.source || '个人阶段案例'
}
const budget = computed(() =>
  Number.isFinite(t.value) &&
  Number.isFinite(target.value) &&
  Number.isFinite(reserve.value) &&
  t.value > 0 &&
  target.value > 0 &&
  reserve.value >= 0
    ? t.value - target.value - reserve.value
    : null,
)
const total = computed(() =>
  Number.isFinite(interval.value) &&
  interval.value > 0 &&
  Number(params.value.voltage) > 0 &&
  Number(params.value.current) >= 0 &&
  params.value.current !== ''
    ? exposure(
        Number(params.value.voltage),
        Number(params.value.current),
        interval.value,
      )
    : null,
)
</script>
<template>
  <section class="op-box">
    <div class="op-title">本阶段的电荷与两侧余量</div>
    <button @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <div class="op-inputs">
      <label
        >阶段<select v-model="selected">
          <option v-for="s in stages">{{ s }}</option>
        </select></label
      >
      <label
        >本次开束 (s)<input type="number" min="0.1" v-model.number="interval"
      /></label>
    </div>
    <button @click="applyCase">采用此阶段案例</button>
    <span class="op-note">{{
      example.dwell
        ? '同时载入单点驻留 ' + example.dwell + ' µs'
        : '保留当前单点驻留'
    }}</span>
    <p>
      参考 · {{ example.source }} · {{ example.voltage }} kV ·
      {{ example.current }} pA · {{ example.pattern }}。<span v-if="total"
        >当前 {{ params.voltage }} kV / {{ params.current }} pA，驻留
        {{ params.dwell }} µs，本次电荷 {{ f(total.charge) }} nC，入射能量
        {{ f(total.energy) }} µJ。</span
      >
    </p>
    <div class="op-inputs">
      <label
        >实测当前厚度 (nm)<input
          type="number"
          min="1"
          v-model.number="t" /></label
      ><label
        >最终目标厚度 (nm)<input type="number" min="1" v-model.number="target"
      /></label>
      <label
        >留给后续阶段的总余量 (nm)<input
          type="number"
          min="0"
          v-model.number="reserve" /></label
      ><label
        >A 面分配比例 {{ a }}%<input
          type="range"
          min="0"
          max="100"
          v-model.number="a"
      /></label>
    </div>
    <p role="status">
      {{
        budget === null
          ? '请核对输入厚度。'
          : budget < 0
            ? '可用厚度不足，需重新评估目标和预留量。'
            : '当前两面可去除 A ' +
              f((budget * a) / 100) +
              ' nm、B ' +
              f(budget * (1 - a / 100)) +
              ' nm。'
      }}
    </p>
    <p class="op-note">
      厚度沿薄片法向测量，两侧按所选比例分配。当前开束时间是可编辑算例。实际端点仍需按观察结果判断。
    </p>
  </section>
</template>
