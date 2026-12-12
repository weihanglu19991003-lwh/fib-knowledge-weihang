<script setup lang="ts">
import { computed, ref } from 'vue'
import { defaults } from '../../lib/reference-parameters'
import Inputs from './Inputs.vue'
import { useInputs, type Field } from './useInputs'
import { imaging, numberText as f } from '../../lib/operations'
const props = defineProps<{ ion?: boolean }>()
const fields: Field[] = [
  ['kv', '加速电压 (kV)', 0.1, 50],
  ['pa', '束流 (pA)', 0, 100000],
  ['us', '单像素驻留 (µs)', 0.01, 10000],
  ['nx', '水平像素', 1, 8192, 1],
  ['ny', '垂直像素', 1, 8192, 1],
  ['frames', '累计帧数', 1, 1000, 1],
  ['hfw', '水平视场 (µm)', 0.01, 10000],
  ['eff', '有效探测比例 (0–1)', 0, 1],
]
if (props.ion) fields.push(['k', '假设去除率 (µm³/nC)', 0.001, 10])
const {
  operation,
  linked,
  toggle,
  values: v,
  error,
  set,
} = useInputs(
  fields,
  [props.ion ? 30 : 5, props.ion ? 41 : 340, 1, 1024, 768, 1, 20, 0.1, 0.27],
  { kv: 'voltage', pa: 'current', us: 'dwell', k: 'k' },
  ['k'],
)
function applyReference() {
  const row = defaults[props.ion ? 'FIB 找样' : 'SEM 教学起点']
  for (const [field, key] of [
    ['kv', 'voltage'],
    ['pa', 'current'],
    ['us', 'dwell'],
  ] as const)
    set(field, Number(row[key] || 1))
  if (props.ion) operation.setK('')
}
const missingK = computed(() => props.ion && Number.isNaN(v.k))
const r = computed(() =>
  error.value
    ? null
    : imaging(
        v.kv,
        v.pa,
        v.us,
        v.nx,
        v.ny,
        v.frames,
        v.hfw,
        v.eff,
        missingK.value ? undefined : v.k,
      ),
)
const baseline = ref<ReturnType<typeof imaging> | null>(null)
</script>
<template>
  <section class="op-box" aria-label="成像剂量计算">
    <div class="op-title">{{ ion ? '离子成像' : 'SEM 取像' }} · 每帧的代价</div>
    <button type="button" :aria-pressed="linked" @click="toggle">
      {{ linked ? '同束种参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <button @click="applyReference">
      {{ ion ? '载入西湖 UX 转移前取像' : '载入 SEM 5 kV / 340 pA 算例' }}
    </button>
    <Inputs :fields="fields" :values="v" @change="set" />
    <p v-if="error" role="status">{{ error }}</p>
    <template v-else-if="r">
      <dl class="op-readings">
        <div
          v-for="[label, value] in [
            ['单点入射数', f(r.perPixel)],
            ['单帧开启时间', f(r.frame) + ' s'],
            ['累计面剂量', f(r.dose) + ' /nm²'],
            ['累计电荷', f(r.charge) + ' nC'],
            ['束流功率', f(r.power) + ' µW'],
            ['累计粒子数', f(r.particles)],
            ['散粒噪声极限 SNR', f(r.snr)],
            ...(ion
              ? [['理想去除体积', missingK ? '待标定 K' : f(r.volume) + ' µm³']]
              : []),
          ]"
          :key="label"
        >
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>
      <button @click="baseline = { ...r }">记住这组条件，比较下一组</button>
      <p v-if="baseline">
        基线功率 {{ f(baseline.power) }} µW，面剂量
        {{ f(baseline.dose) }} /nm²。当前 / 基线的剂量
        {{ baseline.dose ? f(r.dose / baseline.dose) + '×' : '基线为零' }}，SNR
        {{ baseline.snr ? f(r.snr / baseline.snr) + '×' : '基线为零' }}。
      </p>
    </template>
    <p class="op-note">
      假设方形像素、全帧等驻留，排除回扫和仪器开销。探测比例合并产额与收集效率。本模型只计独立计数噪声。
    </p>
  </section>
</template>
