<script setup lang="ts">
import { computed } from 'vue'
import ThermalStructure from '../ThermalStructure.vue'
import Inputs from './Inputs.vue'
import { useInputs, type Field } from './useInputs'
import { segmented, numberText as f } from '../../lib/operations'
const fields: Field[] = [
  ['kv', '电压 (kV)', 0.1, 50],
  ['pa', '电流 (pA)', 0, 10000],
  ['on', '总开束 (s)', 1, 240],
  ['interval', '单段开束 (s)', 1, 240],
  ['gap', '段间停束 (s)', 0, 120],
  ['eta', '热吸收比例 η', 0, 1],
  ['r', '假设热阻 (K/W)', 1, 1e9],
  ['c', '假设热容 (µJ/K)', 0.001, 1000],
  ['k', '有效去除率 (µm³/nC)', 0.001, 10],
]
const {
  linked,
  toggle,
  values: v,
  error: inputError,
  set,
} = useInputs(fields, [30, 80, 60, 20, 10, 0.5, 1e6, 10, 0.27], {
  kv: 'voltage',
  pa: 'current',
  on: 'total',
  interval: 'segment',
  gap: 'gap',
  k: 'k',
})
const error = computed(() =>
  Number.isNaN(v.k) && inputError.value.startsWith('有效去除率')
    ? ''
    : inputError.value,
)
const runs = computed(() =>
  error.value
    ? []
    : [v.on, v.interval].map((length) =>
        segmented(
          v.kv,
          v.pa,
          v.on,
          length,
          v.gap,
          v.eta,
          v.r,
          v.c * 1e-6,
          Number.isNaN(v.k) ? undefined : v.k,
        ),
      ),
)
const comparison = computed(() =>
  error.value
    ? []
    : [60, 20, 10].map((interval) =>
        segmented(
          v.kv,
          v.pa,
          60,
          interval,
          v.gap,
          v.eta,
          v.r,
          v.c * 1e-6,
          Number.isNaN(v.k) ? undefined : v.k,
        ),
      ),
)
const xmax = computed(() => runs.value[1]?.elapsed || 1)
const ymax = computed(() => Math.max(...runs.value.map((r) => r.peak), 1e-12))
const x = (t: number) => 46 + (280 * t) / xmax.value
const y = (temp: number) => 144 - (96 * temp) / ymax.value
</script>
<template>
  <section class="op-box" aria-label="分段加工">
    <div class="op-title">连续照射与分段检查</div>
    <ThermalStructure />
    <button type="button" :aria-pressed="linked" @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <Inputs :fields="fields" :values="v" @change="set" />
    <div class="op-actions">
      <button v-for="s in [10, 20, 60]" @click="set('interval', s)">
        {{ s }} s / 段
      </button>
    </div>
    <p v-if="error" role="status">{{ error }}</p>
    <template v-else>
      <svg
        viewBox="0 0 360 202"
        class="scientific-svg"
        role="img"
        aria-label="同剂量连续与分段的假设温升曲线"
      >
        <text x="12" y="20">假设温升 ΔT (K)</text>
        <path d="M46 40V144H328" class="dimension" />
        <text x="46" y="37" class="tick">{{ f(ymax) }}</text>
        <text x="39" y="148" text-anchor="end">0</text>
        <polyline
          v-for="(run, i) in runs"
          :class="i ? 'ion' : 'sem dashed'"
          :points="run.points.map((p) => x(p.t) + ',' + y(p.temp)).join(' ')"
        />
        <circle
          v-for="t in runs[1].checks"
          :cx="x(t)"
          cy="144"
          r="2"
          class="ion-dot"
        />
        <text x="46" y="164" class="tick">0</text>
        <text x="327" y="164" text-anchor="end" class="tick">
          {{ f(xmax) }} s
        </text>
        <text x="46" y="187" class="sem-label">虚线 · 连续</text>
        <text x="155" y="187" class="ion-label">实线 · 分段 / 圆点 · 检查</text>
      </svg>
      <dl class="op-readings">
        <div
          v-for="[label, value] in [
            ['入射功率', f(runs[1].power) + ' µW'],
            ['首段电荷', f(runs[1].shot.charge) + ' nC'],
            ['首段入射能量', f(runs[1].shot.energy) + ' µJ'],
            ['首段离子数', f(runs[1].shot.particles)],
            ['累计电荷', f(runs[1].charge) + ' nC'],
            ['累计能量', f(runs[1].energy) + ' µJ'],
            [
              '理想去除量',
              Number.isFinite(runs[1].volume)
                ? f(runs[1].volume) + ' µm³'
                : '待标定 K',
            ],
            ['开束 / 总历时', f(v.on) + ' / ' + f(xmax) + ' s'],
          ]"
          :key="label"
        >
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>
    </template>
    <table v-if="comparison.length">
      <thead>
        <tr>
          <th>等开束 60 s</th>
          <th>假设峰值 K</th>
          <th>再停束 {{ v.gap }} s 后 ΔT (K)</th>
          <th>中间检查</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(r, i) in comparison">
          <td>{{ ['连续', '3 × 20 s', '6 × 10 s'][i] }}</td>
          <td>{{ f(r.peak) }}</td>
          <td>
            {{
              f(
                r.points[r.points.length - 1].temp *
                  Math.exp(-v.gap / (v.r * v.c * 1e-6)),
              )
            }}
          </td>
          <td>{{ r.checks.length - 1 }}</td>
        </tr>
      </tbody>
    </table>
    <p>
      一维导热近似 R = L/(κA)，接触热阻与支撑热阻可串联。C = ρcₚV，时间常数 τ =
      RC，热扩散率 α = κ/(ρcₚ)。截面越窄或焊点越小，即使材料导热率高也可能积热。
    </p>
    <p class="op-note">
      初始温升为零。两条曲线采用同一热阻、热容、总开束时间和电流。停束时束流输入为零；图中停顿可用于复查
      ROI。默认热参数仅用于比较曲线。
    </p>
  </section>
</template>
