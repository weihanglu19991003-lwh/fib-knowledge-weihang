<script setup lang="ts">
import { computed, ref } from 'vue'
import { useOperation, type Param } from '../../lib/context'
import { numberText } from '../../lib/operations'
const { params } = useOperation()
defineProps<{ tem?: boolean }>()
const v = (key: Param, zero = false) => {
  const raw = String(params.value[key] ?? '').trim()
  const n = raw ? Number(raw) : NaN
  return Number.isFinite(n) && (n > 0 || (zero && n === 0)) ? n : NaN
}
const selectedTime = ref(10)
const remaining = computed(
  () => v('thickness') - v('targetThickness') - v('reserve', true),
)
const f = (n: number) => (Number.isFinite(n) ? numberText(n) : '—')
const currents = computed(() =>
  [
    ...new Set(
      [v('current'), 21, 44, 80, 90, 260, 750].filter(
        (n) => Number.isFinite(n) && n >= 0,
      ),
    ),
  ].sort((a, b) => a - b),
)
const times = [10, 20, 30, 60]
const levels = [0.3, 0.5, 0.7, 1, 1.2, 1.5, 2, 3, 4, 5]
const base = computed(
  () =>
    Number(params.value.referenceAngle || NaN) +
    Number(params.value.mount || NaN),
)
</script>
<template>
  <details class="op-box quick" open>
    <summary>当前条件速查</summary>
    <p>
      <strong>{{ f(v('voltage')) }} kV · {{ f(v('current')) }} pA</strong>　{{
        params.material
      }}
      ·
      {{
        v('k') && v('kRef')
          ? 'Z 倍率 ' + f(v('kRef') / v('k')) + '×'
          : '待核对 K 与参考 K'
      }}
      <template v-if="tem"
        ><br />{{
          remaining >= 0
            ? '两面可去除 ' + f(remaining) + ' nm（已扣预留）'
            : '检查厚度与预留量'
        }}
        · <a href="#fine">调整参数</a></template
      >
    </p>
    <p v-if="!v('voltage') || !v('current')" role="status">
      请输入正的电压和电流。表中保留可独立计算的量。
    </p>
    <div class="time-tabs" role="group" aria-label="选择比较时长">
      <button
        v-for="s in times"
        :key="s"
        :aria-pressed="selectedTime === s"
        @click="selectedTime = s"
      >
        {{ s }} s
      </button>
    </div>
    <table>
      <thead>
        <tr>
          <th>电流 pA</th>
          <th>功率 µW</th>
          <th
            v-for="s in times"
            :key="s"
            :class="{ other: selectedTime !== s }"
          >
            {{ s }} s
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="i in currents"
          :key="i"
          :class="{ selected: i === v('current') }"
        >
          <th>{{ i }}</th>
          <td>{{ f((i * v('voltage')) / 1000) }}</td>
          <td
            v-for="s in times"
            :key="s"
            :class="{ other: selectedTime !== s }"
          >
            {{ f((i * s) / 1000) }} / {{ f((i * s * v('k')) / 1000) }}
          </td>
        </tr>
      </tbody>
    </table>
    <p class="op-note">
      各时长列为电荷 nC / 理想体积 µm³。功率为入射功率。跨电流比较暂固定
      K，换档后请用同条件标定值。
    </p>
    <details v-if="tem">
      <summary>Overtilt 角度速查 · A / B 与双侧厚差</summary>
      <table>
        <thead>
          <tr>
            <th>查询角 °</th>
            <th>A 面 °</th>
            <th>B 面 °</th>
            <th>厚差 nm</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in levels" :key="a">
            <td>{{ a }}</td>
            <td>{{ f(base - a) }}</td>
            <td>{{ f(base + a) }}</td>
            <td>{{ f(2000 * v('height') * Math.tan((a * Math.PI) / 180)) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="op-note">
        厚差表示两面各倾查询角产生的几何量。基准包含安装偏差。夹具和本机台面可达范围由本机
        SOP 确定。
      </p>
    </details>
  </details>
</template>
<style scoped>
.quick {
  container-type: inline-size;
}
.time-tabs {
  display: none;
}
.quick table {
  font-variant-numeric: tabular-nums;
}
.quick :is(td, th) {
  text-align: right;
}
@container (max-width: 640px) {
  .time-tabs {
    display: flex;
    gap: 0.25rem;
    flex-wrap: wrap;
  }
  .time-tabs button {
    flex: 1;
    padding: 0.4rem;
  }
  .quick .other {
    display: none;
  }
  .quick :is(td, th) {
    padding: 0.4rem 0.3rem;
    font-size: 0.84rem;
  }
  .quick table {
    display: table;
    width: 100%;
  }
}
</style>
