<script setup lang="ts">
import { computed, ref } from 'vue'
import { useOperation } from '../../lib/context'
import { referenceMaterials } from '../../lib/materials'
import { removal, numberText as f } from '../../lib/operations'

const op = useOperation()
const reference = ref('')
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
function useReference() {
  const r = selected.value
  if (!r) return
  op.params.value.material = r.material
  op.params.value.k = r.k
  if (op.linked.value) op.shared.measured.value = true
}
</script>

<template>
  <section class="op-box" aria-label="材料倍率">
    <h3 class="op-title">材料倍率、Z Size 与加工时间</h3>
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
        }}<input type="number" step="any" v-model="op.params.value[key]"
      /></label>
    </div>
    <p v-if="selected">
      {{ selected.status }} · {{ selected.source }}
      <button @click="useReference">用于本次计算</button>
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
    <p v-else role="status">输入正的材料 K、参考 K、深度、面积和束流以估算。</p>
    <details>
      <summary>比较参考 K 与 Z 倍率</summary>
      <table>
        <thead>
          <tr>
            <th>材料案例</th>
            <th>K (µm³/nC)</th>
            <th>倍率 / 设定 Z (µm)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in referenceMaterials" :key="r.id">
            <th>
              {{ r.material
              }}<small
                >{{ r.voltage ? r.voltage + ' kV · ' : ''
                }}{{ r.status }}</small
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
