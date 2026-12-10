<script setup lang="ts">
import { useOperation } from '../../lib/context'
import { materialRow } from '../../lib/materials'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { blank, bindNotebook, records, saveEntries } from '../../lib/notebook'
import { calibration, numberText as f } from '../../lib/operations'
const keys = {
  state: '材料晶态',
  incidence: '入射角 (°)',
  material: '材料',
  device: '设备',
  voltage: '电压 (kV)',
  orientation: '晶向',
  app: 'Application File',
  pattern: 'Pattern',
  direction: '扫描策略',
  current: '电流 (pA)',
  kRef: '参考 K (µm³/nC)',
  z: '设定 Z (µm)',
  total: '开束时间 (s)',
  area: '面积 (µm²)',
  depth: '实测深度 (µm)',
  volume: '或实测体积 (µm³)',
}
const { params, linked, toggle, shared } = useOperation()
const local = ref({
  ...blank('材料标定'),
  name: '测试坑',
  material: 'Si',
  device: 'Helios 5 UX',
  voltage: '30',
  current: '500',
  total: '100',
  area: '10',
  depth: '1',
  kRef: '0.27',
  z: '1',
  source: '个人标定',
  status: '实测',
})
const row = computed(
  () =>
    new Proxy(local.value, {
      get(obj, key) {
        return key in params.value
          ? params.value[key as keyof typeof params.value]
          : Reflect.get(obj, key)
      },
      set(obj, key, val) {
        if (key in params.value)
          params.value[key as keyof typeof params.value] = val
        else Reflect.set(obj, key, val)
        return true
      },
    }),
)
const note = ref('')
async function addMaterial() {
  if (!result.value) return
  try {
    const r = materialRow({
      ...row.value,
      ...params.value,
      source: '个人测试坑实测',
      status: '实测',
      name: row.value.material + ' 测试坑',
      id: crypto.randomUUID(),
      k: String(result.value.k),
      kRef: row.value.kRef,
    })
    await saveEntries([r])
    params.value.k = r.k
    if(linked.value)shared.measured.value=true
    note.value = '标定 K 已加入个人材料数据库'
  } catch (e) {
    note.value = String(e)
  }
}
const result = computed(() => {
  const v = row.value
  const volume = v.volume.trim()
    ? Number(v.volume)
    : Number(v.area) * Number(v.depth)
  try {
    const k = calibration(volume, Number(v.total), Number(v.current))
    const refK = Number(v.kRef),
      pred = Number(v.area) * Number(v.z)
    if (!(refK > 0 && pred > 0)) return null
    return {
      k,
      q: volume / k,
      volume,
      m: refK / k,
      error: (100 * (volume - pred)) / pred,
    }
  } catch {
    return null
  }
})
const rows = computed(() =>
  records.value.filter(
    (r) =>
      r.stage === '材料标定' &&
      (
        [
          'material',
          'device',
          'voltage',
          'orientation',
          'state',
          'incidence',
          'app',
          'pattern',
          'direction',
          'current',
        ] as const
      ).every((key) => r[key] === row.value[key]) &&
      Number(r.k) > 0 &&
      Number(r.volume) > 0 &&
      Number(r.total) > 0,
  ),
)
const stats = computed(() => {
  const ks = rows.value.map((r) => Number(r.k))
  if (!ks.length) return null
  const mean = ks.reduce((a, b) => a + b) / ks.length
  return {
    mean,
    sd:
      ks.length > 1
        ? Math.sqrt(
            ks.reduce((s, k) => s + (k - mean) ** 2, 0) / (ks.length - 1),
          )
        : null,
    min: Math.min(...ks),
    max: Math.max(...ks),
  }
})
const points = computed(() =>
  rows.value.map((r) => ({
    q: (Number(r.total) * Number(r.current)) / 1000,
    v: Number(r.volume),
  })),
)
const limits = computed(() => ({
  q: Math.max(1, ...points.value.map((p) => p.q)),
  v: Math.max(1, ...points.value.map((p) => p.v)),
}))
let stop: (() => void) | undefined
onMounted(() => {
  stop = bindNotebook((s) => (note.value = s))
})
onUnmounted(() => stop?.())
async function save() {
  if (!result.value) return
  try {
    await saveEntries([
      {
        ...row.value,
        id: crypto.randomUUID(),
        volume: String(result.value.volume),
        k: String(result.value.k),
        multiplier: String(result.value.m),
      },
    ])
    note.value = '已保存一次标定'
  } catch (e) {
    note.value = String(e)
  }
}
</script>
<template>
  <section class="op-box">
    <button @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <div class="op-title">用测试坑标定实际去除率</div>
    <div class="op-inputs">
      <label v-for="(label, key) in keys" :key="key"
        >{{ label }}<input v-model="row[key]"
      /></label>
    </div>
    <p v-if="result">
      Q {{ f(result.q) }} nC · K {{ f(result.k) }} µm³/nC · 倍率
      {{ f(result.m) }}× · 相对名义长方体体积偏差 {{ f(result.error) }}%
    </p>
    <p v-else>
      请填写正的体积或面积与深度，以及电流、时间、参考 K 和设定深度。
    </p>
    <button :disabled="!result" @click="addMaterial">
      确认将实测 K 加入材料库
    </button>
    <button @click="save" :disabled="!result">保存一次实测</button>
    <p role="status">{{ note }}</p>
    <template v-if="stats"
      ><svg
        viewBox="0 0 360 165"
        class="scientific-svg"
        role="img"
        aria-label="去除体积与累计电荷实测点"
      >
        <path d="M46 33V130H320" class="dimension" />
        <text x="12" y="20">ΔV (µm³) · 上限 {{ f(limits.v) }}</text>
        <circle
          v-for="(p, i) in points"
          :key="i"
          :cx="46 + (270 * p.q) / limits.q"
          :cy="130 - (94 * p.v) / limits.v"
          r="3.5"
          class="ion-dot"
        />
        <text x="42" y="149">0</text>
        <text x="320" y="149" text-anchor="end">{{ f(limits.q) }} nC</text>
      </svg>
      <p>
        同条件记录 {{ rows.length }} 次，K 均值 {{ f(stats.mean) }}，样本标准差
        {{ stats.sd === null ? '需至少两次' : f(stats.sd) }}，范围
        {{ f(stats.min) }}–{{ f(stats.max) }} µm³/nC。
      </p></template
    >
    <p class="op-note">
      体积字段优先于面积 ×
      深度。统计按当前材料、设备、晶向、电压、电流、应用文件、图形和策略筛选。下方记录面板可用同一
      CSV 模板批量导入或备份数据。
    </p>
  </section>
</template>
