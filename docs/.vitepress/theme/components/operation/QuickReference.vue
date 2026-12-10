<script setup lang="ts">
import { computed } from 'vue'
import { useOperation, type Param } from '../../lib/context'
import { numberText } from '../../lib/operations'
const { params } = useOperation()
const v = (k: Param) =>
  params.value[k]?.trim() ? Number(params.value[k]) : NaN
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
const base = computed(() => v('referenceAngle') + v('mount'))
</script>
<template>
  <details class="op-box" open>
    <summary>当前条件速查</summary>
    <p>
      材料 {{ params.material }} · Z 倍率 {{ f(v('kRef') / v('k')) }}× ·
      可去除余量
      {{
        f(v('thickness') - v('targetThickness') - v('reserve'))
      }}
      nm（已扣后续预留）。
    </p>
    <table>
      <thead>
        <tr>
          <th>电流 pA</th>
          <th>功率 µW</th>
          <th v-for="s in times">{{ s }} s</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="i in currents" :class="{ selected: i === v('current') }">
          <th>{{ i }}</th>
          <td>{{ f((i * v('voltage')) / 1000) }}</td>
          <td v-for="s in times">
            {{ f((i * s) / 1000) }} / {{ f((i * s * v('k')) / 1000) }}
          </td>
        </tr>
      </tbody>
    </table>
    <p class="op-note">
      各时长列为电荷 nC / 理想体积 µm³，按同一有效 K 比较电流档位。
    </p>
    <details>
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
          <tr v-for="a in levels">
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
