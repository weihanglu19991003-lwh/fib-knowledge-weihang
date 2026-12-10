<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useOperation, initial, type Param } from '../../lib/context'
import {
  fields,
  bindNotebook,
  records,
  saveEntries,
  defaults,
  checkNumbers,
} from '../../lib/notebook'

const props = defineProps<{ stage: string }>()
const { params: p, shared, snapshot } = useOperation(),
  msg = ref(''),
  recipe = ref(''),
  name = ref('')
if (!shared.started.value) {
  shared.started.value = true
  if (props.stage.includes('SEM / FIB')) {
    shared.apply(defaults['SEM 找样'])
    shared.values.pattern = ''
    shared.source.value = '西湖 UX SOP §6.6 · SEM 找样，其他字段为教学输入'
  }
}
const primary: Param[] = [
  'device',
  'material',
  'voltage',
  'current',
  'k',
  'segment',
]
const remaining = (Object.keys(initial) as Param[]).filter(
  (k) => !primary.includes(k),
)
const rows = computed(() =>
  records.value.filter((r) => r.stage !== '材料倍率' && r.stage !== '材料标定'),
)
function change(k: Param, event: Event) {
  p.value[k] = (event.target as HTMLInputElement).value
  if (
    [
      'device',
      'material',
      'state',
      'orientation',
      'incidence',
      'pattern',
      'app',
      'direction',
      'voltage',
      'current',
    ].includes(k) &&
    k !== 'current'
  )
    p.value.k = ''
  shared.source.value = '手工编辑'
}
async function save() {
  try {
    const row = snapshot(props.stage)
    row.name = name.value.trim() || props.stage + ' · ' + p.value.material
    if (!row.current || !row.voltage) throw Error('请填写电流和电压')
    await saveEntries([{ ...row, id: crypto.randomUUID() }])
    msg.value = '整套操作参数已保存'
  } catch (e) {
    msg.value = String(e)
  }
}
function apply() {
  const r = rows.value.find((r) => r.id === recipe.value)
  if (!r) return
  try {
    checkNumbers(r)
    shared.apply(r, !!r.targetThickness)
    msg.value = '已应用 ' + r.name
  } catch (e) {
    msg.value = String(e)
  }
}
const left = ref('精减薄'),
  right = ref('5 kV 清理')
const extra = {
  'CX 钝化铜 · TEOS 保护': {
    device: 'Helios 5 CX',
    material: '钝化铜截面',
    voltage: '2',
    current: '6400',
    source: 'She 等，截面表征 · DOI 10.1038/s41467-026-72231-z',
  },
  'CX 钝化铜 · 粗减薄': {
    device: 'Helios 5 CX',
    material: '钝化铜截面',
    voltage: '30',
    current: '90',
    k: '0.1',
    source: 'She 等，截面表征 · 软件设定量 · DOI 10.1038/s41467-026-72231-z',
  },
  'CX 钝化铜 · 最终清理': {
    device: 'Helios 5 CX',
    material: '钝化铜截面',
    voltage: '5',
    current: '21',
    k: '0.5',
    source: 'She 等，截面表征 · 软件设定量 · DOI 10.1038/s41467-026-72231-z',
  },
  'UX 金属玻璃 · 电子束碳层': {
    device: 'Helios 5 UX',
    material: '金属玻璃剪切带',
    voltage: '2',
    current: '13000',
    source:
      'Pham 等，Site-specific cross-section preparation · DOI 10.1002/smtd.70850',
  },
  'UX 金属玻璃 · Ga 标记': {
    device: 'Helios 5 UX',
    material: '金属玻璃剪切带',
    voltage: '30',
    current: '7',
    source:
      'Pham 等，Site-specific cross-section preparation · DOI 10.1002/smtd.70850',
  },
  电子保护层: {
    device: 'Helios 5 UX',
    voltage: '2',
    current: '6400',
    pattern: 'Rectangle',
    source: '西湖 UX 附表步骤 3',
  },
  离子保护层: {
    device: 'Helios 5 UX',
    voltage: '30',
    current: '750',
    pattern: 'Rectangle',
    source: '西湖 UX 附表步骤 5',
  },
  'RCS 挖沟': {
    device: 'Helios 5 UX',
    voltage: '30',
    current: '9900',
    pattern: 'RCS',
    source: '西湖 UX 附表步骤 6',
  },
}
const plans = { ...defaults, ...extra } as typeof defaults
function restore() {
  Object.assign(p.value, initial)
  p.value.k = initial.k
  shared.measured.value = false
  shared.source.value = '教材算例'
}
function useCase(key: string) {
  const r = plans[key]
  shared.apply({
    ...r,
    material: r.material || '',
    k: r.k || '',
    app: r.app || '',
    pattern: r.pattern || '',
  })
  for (const k of [
    'material',
    'state',
    'orientation',
    'incidence',
    'direction',
    'app',
    'pattern',
    'k',
  ] as const)
    shared.values[k] = r[k] || ''
  shared.source.value = r.source || key
  msg.value =
    '已载入案例；案例未报告的材料条件须补填；几何、时间等用户输入单独保留'
}
let stop: (() => void) | undefined
onMounted(() => {
  stop = bindNotebook((s) => (msg.value = s))
})
onUnmounted(() => stop?.())
</script>
<template>
  <section class="op-box current" aria-label="当前操作参数">
    <div class="op-title">当前操作参数</div>
    <p class="op-note">
      当前来源 · {{ shared.source.value }}。同页联动工具共用这些读数。
    </p>
    <div class="op-inputs">
      <label v-for="k in primary" :key="k"
        >{{ fields[k] }}<input :value="p[k]" @input="change(k, $event)"
      /></label>
    </div>
    <details>
      <summary>样品条件、几何与扫描参数</summary>
      <div class="op-inputs">
        <label v-for="k in remaining" :key="k"
          >{{ fields[k] }}<input :value="p[k]" @input="change(k, $event)"
        /></label>
      </div>
    </details>
    <div class="op-inputs">
      <label
        >个人配方<select v-model="recipe" aria-label="个人配方">
          <option value="">选择配方</option>
          <option v-for="r in rows" :value="r.id">{{ r.name }}</option>
        </select></label
      ><label>新配方名称<input v-model="name" /></label>
    </div>
    <div class="op-actions">
      <button @click="apply" :disabled="!recipe">应用整套配方</button
      ><button @click="save">保存当前整套参数</button
      ><button @click="restore">恢复教学起点</button>
    </div>
    <details>
      <summary>并排比较有出处的参数方案</summary>
      <div class="op-views">
        <div v-for="side in ['A', 'B']">
          <select
            :aria-label="'方案 ' + side"
            :value="side === 'A' ? left : right"
            @change="
              side === 'A'
                ? (left = ($event.target as HTMLSelectElement).value)
                : (right = ($event.target as HTMLSelectElement).value)
            "
          >
            <option v-for="(_, key) in plans">{{ key }}</option></select
          ><template v-for="r in [plans[side === 'A' ? left : right]]"
            ><p>
              {{ r.device }} · {{ r.voltage }} kV · {{ r.current }} pA ·
              {{ r.pattern || r.detector || '未列 Pattern' }}<br />
              {{ r.material || '样品未报告' }}<br />
              <span v-if="r.dwell">单点驻留 {{ r.dwell }} µs<br /></span>
              <span v-if="r.k">volume per dose {{ r.k }} µm³/nC<br /></span>
              {{ r.source }}
            </p></template
          ><button @click="useCase(side === 'A' ? left : right)">
            使用方案 {{ side }}
          </button>
        </div>
      </div>
    </details>
    <p role="status">{{ msg }}</p>
  </section>
</template>
