<script setup lang="ts">
import { computed, ref } from 'vue'
import { linePair } from '../lib/probe'
const gap = ref(3),
  current = ref(20)
const panels = computed(() =>
  [1, 2].map((sigma) => {
    const model = linePair(gap.value, sigma, current.value)
    const x = (nm: number) => 166 + nm * 16
    const y = (ratio: number) => 175 - ratio * 100
    const profile = (sign: number) =>
      model.samples
        .map(
          ({ nm, mean, deviation }) =>
            x(nm) + ',' + y(Math.max(0, mean + sign * deviation)),
        )
        .join(' ')
    return {
      sigma,
      x,
      curve: profile(0),
      band: profile(1) + ' ' + profile(-1).split(' ').reverse().join(' '),
      two: model.two,
      noise: model.noise,
    }
  }),
)
</script>
<template>
  <figure class="knowledge-plate pair-plate">
    <div class="plate-intro">
      <h3>图像更干净，两条线就能分开吗？</h3>
      <p>
        把两条等强细线的间距固定在 3
        nm。先加电流，看计数波动带变窄。再拉开两条线，观察哪一幅先在中心出现谷底。
      </p>
    </div>
    <div class="lab-controls">
      <label
        ><span
          >细线中心距 <strong>{{ gap.toFixed(1) }} nm</strong></span
        >
        <input v-model.number="gap" type="range" min="1" max="8" step=".1" />
      </label>
      <label
        ><span
          >探针电流 <strong>{{ current }} pA</strong></span
        >
        <input
          v-model.number="current"
          type="range"
          min="20"
          max="160"
          step="10"
        />
      </label>
    </div>
    <div class="pair-grid">
      <svg
        v-for="(panel, i) in panels"
        :key="panel.sigma"
        class="scientific-svg"
        viewBox="0 0 324 228"
        role="img"
        :aria-label="'横向响应标准差 ' + panel.sigma + ' nm 的双线剖面'"
      >
        <text x="16" y="23" class="strong">
          {{ i ? 'B · 较宽响应' : 'A · 较窄响应' }}
        </text>
        <text x="302" y="23" text-anchor="end">σ = {{ panel.sigma }} nm</text>
        <g
          v-for="s in [-1, 1]"
          :key="s"
          :transform="'translate(' + panel.x((s * gap) / 2) + ' 0)'"
        >
          <path d="M0 43V175" class="guide-line" />
          <path d="M0 36v9" stroke="var(--fib-ion)" stroke-width="3" />
        </g>
        <path d="M38 75H294M38 125H294" class="grid-line" />
        <path d="M38 52V175H294" class="dimension" />
        <polygon :points="panel.band" fill="var(--fib-sem)" opacity=".2" />
        <polyline
          :points="panel.curve"
          stroke="var(--fib-sem)"
          stroke-width="2"
          fill="none"
        />
        <g
          v-for="n in [-8, -4, 0, 4, 8]"
          :key="n"
          :transform="'translate(' + panel.x(n) + ' 0)'"
        >
          <path d="M0 175v5" class="dimension" />
          <text y="195" text-anchor="middle" class="small">{{ n }}</text>
        </g>
        <text x="29" y="80" text-anchor="end" class="small">1</text>
        <text x="29" y="130" text-anchor="end" class="small">0.5</text>
        <text x="29" y="178" text-anchor="end" class="small">0</text>
        <text x="166" y="218" text-anchor="middle">横向位置 (nm)</text>
      </svg>
    </div>
    <p class="pair-read" aria-live="polite">
      理想均值曲线　{{ panels[0].two ? 'A 双峰' : 'A 单峰' }} ·
      {{ panels[1].two ? 'B 双峰' : 'B 单峰' }}　峰顶相对计数波动
      {{ (100 * panels[0].noise).toFixed(1) }}%
    </p>
    <figcaption>
      橙线标记原始位置。蓝线为两个等强高斯响应之和，按各图峰值归一化。浅带为期望计数上下一个泊松标准差。假设每个像素驻留
      1 µs，峰顶有效计数占入射数的 10%，改变电流时固定横向响应宽度。两幅图的 σ
      都是教学输入。
    </figcaption>
  </figure>
</template>
<style scoped>
.pair-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 286px), 1fr));
  gap: 0.5rem;
}
.lab-controls {
  padding: 0.9rem 1rem;
}
.pair-read {
  margin: 0.6rem 1rem;
  font-size: 0.93rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
</style>
