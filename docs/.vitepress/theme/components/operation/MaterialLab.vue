<script setup lang="ts">
import MaterialTable from './MaterialTable.vue'
import { useOperation } from '../../lib/context'
import { differences } from '../../lib/materials'
import { reactive, computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Inputs from './Inputs.vue'
import { type Field } from './useInputs'
import { removal, numberText as f } from '../../lib/operations'
import { bindNotebook, records, saveEntries } from '../../lib/notebook'
const names = [
  'Si',
  'Diamond',
  'SiC',
  'AlN',
  'GaN',
  'SiO₂',
  'Si₃N₄',
  'Al₂O₃',
  'Au',
  'Pt',
  'Cu',
  'Al',
  'Fe',
  'Ni',
  'W',
  'Ti',
  'TiN',
  'BMG',
  '其他',
]
const literature: Record<string, number> = {
  'Si₃N₄': 0.3,
  TiN: 0.16,
  BMG: 0.61,
}
const fields: Field[] = [
  ['ref', '当前参考 K (µm³/nC)', 0.00001, 100],
  ['target', '目标深度 (µm)', 0.001, 1000],
  ['area', '去除面积 (µm²)', 0.001, 1e6],
  ['pa', '束流 (pA)', 0.01, 1e6],
]
const op = useOperation()
const { linked, toggle, params } = op
const v = reactive({
  ref: op.numeric('kRef'),
  target: op.numeric('targetDepth'),
  area: op.numeric('area'),
  pa: op.numeric('current'),
})
const set = (key: string, n: number) => {
  v[key as keyof typeof v] = n
}
const error = computed(() =>
  Object.values(v).every((n) => Number.isFinite(n) && n > 0)
    ? ''
    : '参考 K、深度、面积与电流须为正',
)

const name = op.field('material'),
  kv = op.numeric('voltage'),
  app = op.field('app')
const k = computed({
  get: () => (params.value.k === '' ? null : Number(params.value.k)),
  set: (n: number | null) => {
    params.value.k = n === null ? '' : String(n)
  },
})
const same = ref(false),
  note = ref(''),
  source = ref('')
const matching = computed(() =>
  records.value.filter(
    (r) => r.stage === '材料倍率' && !differences(r, params.value).length,
  ),
)
const useRef = computed(
  () => same.value && k.value !== null && name.value === 'Si',
)
const effective = computed(() => (useRef.value ? v.ref : k.value))
watch(same, (checked) => {
  if (checked) k.value = v.ref
})
watch(
  () => v.ref,
  () => {
    if (useRef.value) k.value = v.ref
  },
)
watch(
  () => params.value.k,
  () => {
    if (params.value.k === '') {
      same.value = false
      source.value = ''
    }
  },
)
const result = computed(() =>
  !error.value &&
  effective.value &&
  Number.isFinite(effective.value) &&
  effective.value > 0 &&
  kv.value > 0
    ? removal(v.area, v.target, v.ref, effective.value, v.pa)
    : null,
)
function updateMultiplier(event: Event) {
  const m = (event.target as HTMLInputElement).valueAsNumber
  k.value = m > 0 ? v.ref / m : null
}
function change() {
  same.value = false
  k.value = null
  note.value = ''
  source.value = ''
}
async function save() {
  if (!result.value || !app.value.trim() || !source.value.trim()) {
    note.value = '请填写应用文件和参数来源'
    return
  }
  try {
    await saveEntries([
      {
        ...op.snapshot('材料倍率'),
        id: crypto.randomUUID(),
        name: name.value + ' · ' + app.value,
        material: name.value,
        app: app.value,
        voltage: String(kv.value),
        k: String(effective.value),
        kRef: String(v.ref),
        multiplier: String(result.value.multiplier),
        status: '个人记录',
        source: source.value,
      },
    ])
    note.value = '已保存，可在相同材料与参考条件下一键载入'
  } catch (e) {
    note.value = String(e)
  }
}
let stop: (() => void) | undefined
onMounted(() => {
  stop = bindNotebook((s) => (note.value = s))
})
onUnmounted(() => stop?.())
function useMaterial(value: number, origin: string) {
  if (linked.value) op.shared.measured.value = true
  same.value = false
  k.value = value
  source.value = origin
}
</script>
<template>
  <section class="op-box" aria-label="材料倍率">
    <button :aria-pressed="linked" @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <div class="op-title">从实测去除率估算 Z Size</div>
    <div class="op-inputs">
      <label
        >实际材料<select v-model="name" @change="change">
          <option
            v-for="n in [
              ...new Set([
                ...names,
                name,
                ...records
                  .filter((r) => r.stage === '材料倍率')
                  .map((r) => r.material),
              ]),
            ]"
          >
            {{ n }}
          </option>
        </select></label
      ><label
        >参考 Application File<input v-model="app" @change="change" /></label
      ><label
        >适用电压 (kV)<input
          v-model.number="kv"
          type="number"
          min="0.1"
          @change="change"
      /></label>
    </div>
    <Inputs :fields="fields" :values="v" @change="set" />
    <label v-if="name === 'Si'"
      ><input type="checkbox" v-model="same" /> 实际 Si
      与当前参考为同一标定条件</label
    >
    <div v-if="!useRef" class="op-inputs">
      <label
        >材料 K (µm³/nC)<input
          v-model.number="k"
          type="number"
          min="0.00001"
          step="any"
          placeholder="待标定" /></label
      ><label
        >或输入个人 Z 倍率<input
          type="number"
          min="0.00001"
          step="any"
          :value="k ? Number((v.ref / k).toPrecision(7)) : undefined"
          @input="updateMultiplier"
      /></label>
    </div>
    <div class="op-actions">
      <button
        v-if="literature[name]"
        @click="
          useMaterial(
            literature[name],
            'NPL 图 21 的 4 nC/µm² 图读估算，条件待匹配',
          )
        "
      >
        载入 NPL 图 21 读数</button
      ><button
        v-if="name === 'Diamond'"
        @click="useMaterial(v.ref / 5, '个人 5 倍假设反算')"
      >
        载入个人 5× 假设</button
      ><button
        v-for="r in matching"
        :key="r.id"
        @click="useMaterial(Number(r.k), r.source)"
      >
        {{ r.source }} · K {{ r.k }}
      </button>
    </div>
    <p v-if="!result" role="status">
      {{ error || '需输入本材料在当前条件下的实测或有出处的 K。' }}
    </p>
    <dl v-else class="op-readings">
      <div
        v-for="[label, value] in [
          ['Z 修正倍率', f(result.multiplier) + '×'],
          ['设定深度', f(result.z) + ' µm'],
          ['去除体积', f(result.volume) + ' µm³'],
          ['所需电荷', f(result.charge) + ' nC'],
          ['理想开束时间', f(result.seconds) + ' s'],
        ]"
        :key="label"
      >
        <dt>{{ label }}</dt>
        <dd>{{ value }}</dd>
      </div>
    </dl>
    <div class="op-inputs">
      <label
        >来源与条件<input
          v-model="source"
          placeholder="例如试样编号、晶向和标定日期"
      /></label>
    </div>
    <button @click="save">保存本材料参数</button>
    <p role="status">{{ note }}</p>
    <p class="op-note">
      参考 K 可直接抄自当前应用文件。默认 0.27 为手册中的 Si 案例。Diamond 5×
      由个人假设反算；其余未载入的数据待标定。更换电压或应用文件后重新选择材料
      K。
    </p>
    <MaterialTable @adopt="useMaterial" v-if="linked" />
  </section>
</template>
