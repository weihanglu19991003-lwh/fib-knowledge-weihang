<script setup lang="ts">
import { computed, ref } from 'vue'
import { useOperation } from '../../lib/context'
import { referenceMaterials } from '../../lib/materials'
import { removal, numberText as f } from '../../lib/operations'

const props = defineProps<{ operation?: ReturnType<typeof useOperation> }>()
const op = props.operation ?? useOperation()
function edit(key: (typeof fields)[number][0], event: Event) {
  const value = (event.target as HTMLInputElement).value
  if (key === 'k') {
    op.setK(value)
    reference.value = ''
  } else op.params.value[key] = value
}
const reference = ref('')
const query = ref('')
const ordering = ref('原顺序')
const records = computed(() => {
  const term = query.value
    .trim()
    .normalize('NFKC')
    .toLowerCase()
    .replace('金刚石', 'diamond')
  const rows = referenceMaterials.filter((r) =>
    [r.material, r.source, r.status].some((s) =>
      s.normalize('NFKC').toLowerCase().includes(term),
    ),
  )
  if (ordering.value !== '原顺序')
    rows.sort(
      (a, b) =>
        (Number(b.k) - Number(a.k)) * (ordering.value === '小到大' ? 1 : -1),
    )
  return rows
})
const fields = [
  ['kRef', '参考 K (µm³/nC)'],
  ['k', '材料 K (µm³/nC)'],
  ['targetDepth', '目标深度 (µm)'],
  ['area', '加工面积 (µm²)'],
  ['current', '束流 (pA)'],
] as const
const result = computed(() => {
  const { kRef, k, targetDepth, area, current } = op.params.value
  try {
    return removal(
      Number(area),
      Number(targetDepth),
      Number(kRef),
      Number(k),
      Number(current),
    )
  } catch {
    return null
  }
})
const selected = computed(() =>
  referenceMaterials.find((r) => r.id === reference.value),
)
const mismatch = computed(() => {
  const row = selected.value
  if (!row) return ''
  const current = op.params.value
  const checks = [
    ['device', '设备'],
    ['voltage', '电压'],
    ['current', '电流'],
    ['pattern', '图形'],
    ['orientation', '晶向'],
    ['state', '晶态'],
    ['incidence', '入射角'],
    ['direction', '扫描方向'],
    ['app', '应用文件'],
  ] as const
  return checks
    .filter(
      ([key]) =>
        row[key] &&
        (['voltage', 'current', 'incidence'].includes(key)
          ? !current[key] || Number(row[key]) !== Number(current[key])
          : row[key] !== current[key]),
    )
    .map(
      ([key, label]) =>
        label +
        ' ' +
        row[key] +
        (key === 'voltage' ? ' kV' : key === 'current' ? ' pA' : ''),
    )
    .join('、')
})
function useReference() {
  const r = selected.value
  if (!r || mismatch.value) return
  op.params.value.material = r.material
  op.setK(r.k)
}
</script>

<template>
  <section class="op-box" aria-label="材料倍率">
    <h3 class="op-title">材料倍率、Z Size 与加工时间</h3>
    <p class="op-note">
      本次计算 · {{ op.params.value.device }} · {{ op.params.value.material }} ·
      {{ op.params.value.voltage }} kV · {{ op.params.value.pattern }}
    </p>
    <details>
      <summary>调整标定条件</summary>
      <div class="op-inputs">
        <label>设备型号<input v-model="op.params.value.device" /></label>
        <label>当前材料<input v-model="op.params.value.material" /></label>
        <label
          >柱压 (kV)<input
            type="number"
            step="any"
            min="0"
            :value="op.params.value.voltage"
            @input="
              op.params.value.voltage = (
                $event.target as HTMLInputElement
              ).value
            "
        /></label>
        <label>加工图形<input v-model="op.params.value.pattern" /></label>
        <label>晶态<input v-model="op.params.value.state" /></label>
        <label>扫描方向<input v-model="op.params.value.direction" /></label>
        <label>晶向<input v-model="op.params.value.orientation" /></label>
        <label>入射角 (°)<input v-model="op.params.value.incidence" /></label>
        <label>Application File<input v-model="op.params.value.app" /></label>
      </div>
    </details>
    <div class="op-inputs">
      <label
        >参考材料案例<select v-model="reference">
          <option value="">选择案例或手工输入 K</option>
          <option v-for="r in referenceMaterials" :key="r.id" :value="r.id">
            {{ r.material }} · {{ r.voltage ? r.voltage + ' kV · ' : '' }}K
            {{ r.k }}
          </option>
        </select></label
      >
      <label v-for="[key, label] in fields" :key="key"
        >{{ label
        }}<input
          type="number"
          step="any"
          :value="op.params.value[key]"
          @input="edit(key, $event)"
      /></label>
    </div>
    <p v-if="selected">
      {{ selected.status }} · {{ selected.source }}
      <span v-if="mismatch" class="op-error"
        >案例条件不同，请先核对{{ mismatch }}。</span
      >
      <button :disabled="!!mismatch" @click="useReference">用于本次计算</button>
    </p>
    <dl v-if="result" class="op-readings">
      <div>
        <dt>Z 倍率</dt>
        <dd>{{ f(result.multiplier) }}×</dd>
      </div>
      <div>
        <dt>设定 Z Size</dt>
        <dd>{{ f(result.z) }} µm</dd>
      </div>
      <div>
        <dt>所需电荷</dt>
        <dd>{{ f(result.charge) }} nC</dd>
      </div>
      <div>
        <dt>理想开束时间</dt>
        <dd>{{ f(result.seconds) }} s</dd>
      </div>
    </dl>
    <p v-else role="status">
      <span v-if="!op.params.value.k"
        >当前条件缺少有效 K，换档后请重新选择或标定。</span
      >输入正的材料 K、参考 K、深度、面积和束流以估算。
    </p>
    <details>
      <summary>比较参考 K 与 Z 倍率</summary>
      <div class="op-inputs">
        <label
          >筛选材料或来源<input
            type="search"
            placeholder="如 Si3N4、金刚石、NPL"
            v-model="query"
        /></label>
        <label
          >Z 倍率排序<select v-model="ordering">
            <option>原顺序</option>
            <option>小到大</option>
            <option>大到小</option>
          </select></label
        >
      </div>
      <p v-if="!records.length" role="status">
        未找到对应记录，可在上方填写自己的标定值。
      </p>
      <table>
        <thead>
          <tr>
            <th>材料案例</th>
            <th>K (µm³/nC)</th>
            <th>倍率 / 设定 Z (µm)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in records" :key="r.id">
            <th>
              {{ r.material
              }}<small style="display: block"
                >{{ r.device }} {{ r.voltage ? r.voltage + ' kV · ' : ''
                }}{{ r.status }} ·
                {{
                  r.source.startsWith('NPL')
                    ? r.source.split('；')[0]
                    : r.current
                      ? r.current + ' pA'
                      : ''
                }}</small
              >
            </th>
            <td>{{ r.k }}</td>
            <td>
              {{
                Number(op.params.value.kRef) > 0
                  ? f(Number(op.params.value.kRef) / Number(r.k))
                  : '—'
              }}× /
              {{
                Number(op.params.value.kRef) > 0 &&
                Number(op.params.value.targetDepth) > 0
                  ? f(
                      (Number(op.params.value.kRef) *
                        Number(op.params.value.targetDepth)) /
                        Number(r.k),
                    )
                  : '—'
              }}
            </td>
          </tr>
        </tbody>
      </table>
    </details>
    <p class="op-note">
      Diamond 5× 是待验证经验，按参考 K = 0.27
      反算。采用文献值前请核对材料、图形和条件。
    </p>
  </section>
</template>
