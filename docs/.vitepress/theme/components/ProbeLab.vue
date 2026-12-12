<script setup lang="ts">
import FigureDetail from './figures/FigureDetail.vue'
import { computed, reactive, ref, useId } from 'vue'
import {
  teachingProbe,
  optimumMRad,
  probeTerms,
  type ProbeInputs,
} from '../lib/probe'
const inputs = reactive({ ...teachingProbe })
const reduced = ref(false)
const model = computed(() => ({
  ...inputs,
  brightness: reduced.value
    ? (inputs.brightness * inputs.voltageKV) / 5
    : inputs.brightness,
}))
function preset(voltageKV: number, currentPA: number) {
  Object.assign(inputs, teachingProbe, { voltageKV, currentPA })
}
const fields: [keyof ProbeInputs, string, number, number][] = [
  ['currentPA', '探针电流 I (pA)', 0.1, 10000],
  ['voltageKV', '柱电压 V (kV)', 0.1, 30],
  ['brightness', '亮度 B (A m⁻² sr⁻¹)', 1e8, 1e13],
  ['spreadEV', '能量展宽 ΔE (eV)', 0.01, 5],
  ['sphericalMM', '球差系数 Cₛ (mm)', 0.1, 20],
  ['chromaticMM', '色差系数 C꜀ (mm)', 0.1, 20],
]
const series = [
  { key: 'source', label: '几何源像', color: 'var(--fib-se)', dash: '7 3' },
  { key: 'diffraction', label: '衍射', color: 'var(--fib-sem)', dash: '2 3' },
  { key: 'spherical', label: '球差', color: 'var(--fib-ion)', dash: '8 3 2 3' },
  { key: 'chromatic', label: '色差', color: 'var(--fib-bse)', dash: '5 3' },
  { key: 'total', label: '总探针', color: 'var(--fib-ink)', dash: 'none' },
] as const
const chart = computed(() => {
  if (
    fields.some(
      ([key, , lo, hi]) =>
        !Number.isFinite(inputs[key]) || inputs[key] < lo || inputs[key] > hi,
    )
  )
    return null
  const best = optimumMRad(model.value)
  const minimum = probeTerms(model.value, best).total
  const left = Math.min(1, best / 3),
    right = Math.max(40, best * 3)
  const samples = Array.from({ length: 161 }, (_, i) => {
    const angle = left * (right / left) ** (i / 160)
    return { angle, ...probeTerms(model.value, angle) }
  })
  // Clip very small contributions to keep the useful range of the graph legible.
  const ymin = Math.floor(Math.log10(minimum)) - 1
  const ymax = Math.ceil(Math.log10(Math.max(...samples.map((p) => p.total))))
  const x = (v: number) =>
    56 + (389 * Math.log(v / left)) / Math.log(right / left)
  const y = (v: number) => 204 - (167 * (Math.log10(v) - ymin)) / (ymax - ymin)
  const paths = series.map((s) =>
    samples
      .map(
        (p, i) =>
          (i ? 'L' : 'M') +
          x(p.angle).toFixed(2) +
          ' ' +
          y(p[s.key]).toFixed(2),
      )
      .join(' '),
  )
  const xticks = [0.1, 0.3, 1, 2, 5, 10, 20, 40, 100, 300].filter(
    (v) => v >= left && v <= right,
  )
  const sourceAt = (currentPA: number, brightness: number, angle: number) =>
    probeTerms({ ...model.value, currentPA, brightness }, angle).source
  const { currentPA, brightness } = model.value
  const sourceCases = [
    { name: '当前电流和亮度', size: sourceAt(currentPA, brightness, 10) },
    { name: '电流 × 4', size: sourceAt(currentPA * 4, brightness, 10) },
    { name: '半角 × 2', size: sourceAt(currentPA, brightness, 20) },
    { name: '亮度 × 4', size: sourceAt(currentPA, brightness * 4, 10) },
  ]
  return {
    sourceCases,
    best,
    minimum,
    x,
    y,
    xticks,
    yticks: Array.from({ length: ymax - ymin + 1 }, (_, i) => 10 ** (ymin + i)),
    paths,
  }
})
const clip = useId()
</script>
<template>
  <figure class="knowledge-plate probe-lab" aria-label="电子探针尺寸模型">
    <h3>会聚半角怎样决定最小探针？</h3>
    <p>
      小角度受源像与衍射限制，大角度受像差限制。改变一项输入，观察最低点怎样移动。
    </p>
    <div class="lab-presets">
      <span>载入教学对照</span>
      <button
        v-for="[voltage, current] in [
          [5, 20],
          [5, 80],
          [15, 20],
        ]"
        :key="voltage + '-' + current"
        @click="preset(voltage, current)"
      >
        {{ voltage }} kV · {{ current }} pA
      </button>
    </div>
    <div class="lab-presets" role="group" aria-label="亮度条件">
      <button :aria-pressed="!reduced" @click="reduced = false">
        固定普通亮度 B
      </button>
      <button :aria-pressed="reduced" @click="reduced = true">
        固定约化亮度 Bᵣ
      </button>
    </div>
    <div class="op-inputs">
      <label v-for="[key, label, min, max] in fields" :key="key"
        >{{ (key === 'brightness' && reduced ? '5 kV 参考' : '') + label
        }}<input
          v-model.number="inputs[key]"
          type="number"
          step="any"
          :min="min"
          :max="max"
      /></label>
    </div>
    <template v-if="chart">
      <p class="op-note">
        当前 B = {{ model.brightness.toExponential(2) }} A m⁻² sr⁻¹。固定 10
        mrad 时，源像直径 {{ chart.sourceCases[0].size.toPrecision(3) }} nm。与
        20 pA 相比，若驻留、产额和收集效率相同，计数受限的信噪比为
        {{ Math.sqrt(inputs.currentPA / 20).toPrecision(3) }} 倍。
      </p>
      <p aria-live="polite">
        <strong>最优半角 {{ chart.best.toFixed(2) }} mrad</strong> · 总探针
        {{ chart.minimum.toFixed(2) }} nm
      </p>
      <FigureDetail :width="480">
        <svg
          class="scientific-svg"
          viewBox="0 0 468 261"
          role="img"
          aria-label="双对数坐标的四项贡献与总直径，圆点标记解析最小值"
        >
          <defs>
            <clipPath :id="clip">
              <rect x="55" y="35" width="392" height="171" />
            </clipPath>
          </defs>
          <text x="67" y="23">有效直径 (nm)</text>
          <g v-for="v in chart.yticks" :key="v">
            <path :d="'M56 ' + chart.y(v) + 'h389'" class="grid-line" />
            <text x="49" :y="chart.y(v) + 4" text-anchor="end" class="small">
              {{ v >= 0.001 && v <= 10000 ? v : v.toExponential(0) }}
            </text>
          </g>
          <g v-for="v in chart.xticks" :key="v">
            <path :d="'M' + chart.x(v) + ' 204v4'" class="dimension" />
            <text :x="chart.x(v)" y="223" text-anchor="middle" class="small">
              {{ v }}
            </text>
          </g>
          <path d="M56 37v167h389" class="dimension" />
          <g :clip-path="'url(#' + clip + ')'">
            <path
              v-for="(s, i) in series"
              :key="s.key"
              :d="chart.paths[i]"
              :data-contribution="s.key"
              fill="none"
              :stroke="s.color"
              :stroke-dasharray="s.dash"
              :stroke-width="s.key === 'total' ? 2.6 : 1.6"
            />
          </g>
          <circle
            :cx="chart.x(chart.best)"
            :cy="chart.y(chart.minimum)"
            r="4"
            fill="var(--fib-paper)"
            stroke="var(--fib-ink)"
            stroke-width="2"
          />
          <text x="251" y="253" text-anchor="middle">会聚半角 α (mrad)</text>
        </svg>
      </FigureDetail>
      <div class="probe-legend">
        <span v-for="s in series" :key="s.key"
          ><svg width="26" height="10" aria-hidden="true">
            <path
              d="M0 5h26"
              :stroke="s.color"
              stroke-width="2"
              :stroke-dasharray="s.dash"
            /></svg
          >{{ s.label }}</span
        >
      </div>
      <details class="source-comparison">
        <summary>单独比较电流、亮度与会聚角</summary>
        <p>
          以 10 mrad
          为基准，每行只改变一个量。横条是几何源像直径，其他三项展宽仍见上图。
        </p>
        <div
          v-for="row in chart.sourceCases"
          :key="row.name"
          class="source-row"
        >
          <span>{{ row.name }}</span>
          <span class="source-track" aria-hidden="true"
            ><i
              :style="{
                width: (100 * row.size) / chart.sourceCases[1].size + '%',
              }"
          /></span>
          <output>{{ row.size.toPrecision(3) }} nm</output>
        </div>
      </details>
    </template>
    <p v-else role="status">
      请输入各字段允许范围内的正数。输入框的上下限用于这组教学模型。
    </p>
    <figcaption>
      教学参数，B
      为当前能量下的普通亮度。扫半角时固定电流和亮度；实际换光阑时电流通常随之改变。双轴均为对数刻度，过小的贡献落在下边界外。
    </figcaption>
  </figure>
</template>
<style scoped>
.probe-lab h3 {
  margin-top: 0;
}
.probe-legend,
.probe-legend span {
  display: flex;
  align-items: center;
  gap: 0.45em;
}
.probe-legend {
  flex-wrap: wrap;
  gap: 0.4em 1em;
  margin: 0.7em 0;
  font-size: 0.9em;
}
.source-comparison {
  margin-block: 1rem;
  border-top: 1px solid var(--fib-line);
  padding-top: 0.7rem;
}
.source-comparison summary {
  cursor: pointer;
  color: var(--vp-c-brand-1);
}
.source-comparison p {
  font-size: 0.87rem;
}
.source-row {
  display: grid;
  grid-template-columns: 8em 1fr 6em;
  gap: 0.6em;
  align-items: center;
  margin-block: 0.45rem;
  font-size: 0.85rem;
}
.source-track {
  height: 0.55rem;
  background: var(--vp-c-bg-alt);
}
.source-track i {
  display: block;
  height: 100%;
  background: var(--fib-se);
}
.source-row output {
  font-variant-numeric: tabular-nums;
}
</style>
