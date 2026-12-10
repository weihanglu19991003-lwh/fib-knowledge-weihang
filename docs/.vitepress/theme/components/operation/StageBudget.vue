<script setup lang="ts">
import { computed, ref } from 'vue'
import { defaults, records, bindNotebook } from '../../lib/notebook'
import { onMounted, onUnmounted } from 'vue'
import { useOperation } from '../../lib/context'
import { exposure, numberText as f } from '../../lib/operations'
const props = defineProps<{ stage: string }>()
const selected = ref(props.stage)
const stages =
  props.stage === '5 kV 清理' ? ['5 kV 清理', '2 kV 清理'] : [props.stage]
const id = ref(''),
  note = ref('')
const cases = computed(() =>
  records.value.filter(
    (r) =>
      r.stage === selected.value &&
      Number(r.current) > 0 &&
      Number(r.voltage) > 0,
  ),
)
const example = computed(
  () => cases.value.find((r) => r.id === id.value) ?? defaults[selected.value],
)
const { numeric, params, linked, toggle, shared } = useOperation()
const t = numeric('thickness'),
  target = numeric('targetThickness'),
  reserve = numeric('reserve'),
  interval = numeric('segment'),
  a = ref(50)
function applyCase() {
  const r = example.value
  if (!r) return
  for (const k of ['voltage', 'current', 'pattern', 'device'] as const)
    params.value[k] = r[k] || ''
  params.value.k = r.k || ''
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
let stop: (() => void) | undefined
onMounted(() => {
  stop = bindNotebook((s) => (note.value = s))
})
onUnmounted(() => stop?.())
</script>
<template>
  <section class="op-box">
    <div class="op-title">本阶段的电荷与两侧余量</div>
    <button @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <div class="op-inputs">
      <label
        >阶段<select v-model="selected" @change="id = ''">
          <option v-for="s in stages">{{ s }}</option>
        </select></label
      >
      <label
        >参数案例<select v-model="id">
          <option value="">西湖大学 UX SOP</option>
          <option v-for="c in cases" :value="c.id">{{ c.name }}</option>
        </select></label
      >
      <label
        >本次开束 (s)<input type="number" min="0.1" v-model.number="interval"
      /></label>
    </div>
    <button @click="applyCase">采用此阶段案例</button>
    <p>
      参考 · {{ example.source }} · {{ example.voltage }} kV ·
      {{ example.current }} pA · {{ example.pattern }}。<span v-if="total"
        >当前 {{ params.voltage }} kV / {{ params.current }} pA，本次电荷
        {{ f(total.charge) }} nC，入射能量 {{ f(total.energy) }} µJ。</span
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
      {{ note }}
    </p>
    <p class="op-note">
      厚度沿薄片法向测量，两侧按所选比例分配。当前开束时间是可编辑算例。实际端点仍需按观察结果判断。
    </p>
  </section>
</template>
