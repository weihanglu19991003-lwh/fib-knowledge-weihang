<script setup lang="ts">
import {
  electronRangeUM,
  optimumMRad,
  probeTerms,
  teachingProbe,
} from '../lib/probe'
const rows = [5, 15].map((kV) => {
  const input = {
    ...teachingProbe,
    voltageKV: kV,
    brightness: (teachingProbe.brightness * kV) / 5,
  }
  return {
    kV,
    probe: probeTerms(input, optimumMRad(input)).total,
    range: electronRangeUM(kV, 28.09, 2.33, 14),
  }
})
const panels = [
  {
    key: 'probe',
    title: '电子光学 · 最小探针直径',
    unit: 'nm',
    limit: 3,
    color: 'var(--fib-sem)',
  },
  {
    key: 'range',
    title: '块体 Si · 入射电子射程',
    unit: 'µm',
    limit: 3,
    color: 'var(--fib-se)',
  },
] as const
</script>
<template>
  <figure class="knowledge-plate" data-optics="competition">
    <div class="competition-panels">
      <svg
        v-for="p in panels"
        :key="p.key"
        class="scientific-svg"
        viewBox="0 0 325 145"
        role="img"
        :aria-label="p.title"
      >
        <text x="12" y="23" class="strong">{{ p.title }}</text>
        <g
          v-for="(row, i) in rows"
          :key="row.kV"
          :transform="'translate(0 ' + i * 32 + ')'"
        >
          <text x="10" y="52" class="small">{{ row.kV }} kV</text>
          <rect
            x="60"
            y="41"
            :width="(180 * row[p.key]) / p.limit"
            height="11"
            rx="2"
            :fill="p.color"
          />
          <text :x="66 + (180 * row[p.key]) / p.limit" y="52" class="small">
            {{ row[p.key].toFixed(2) }} {{ p.unit }}
          </text>
        </g>
        <path d="M60 102h180m-180 0v4m60-4v4m60-4v4m60-4v4" class="dimension" />
        <text
          v-for="n in [0, 1, 2, 3]"
          :key="n"
          :x="60 + 60 * n"
          y="123"
          text-anchor="middle"
          class="small"
        >
          {{ n }}
        </text>
        <text x="263" y="123" class="small">{{ p.unit }}</text>
      </svg>
    </div>
    <figcaption>
      左图使用四项模型，固定电流 20 pA、约化亮度 2 × 10⁷ A m⁻² sr⁻¹ V⁻¹、能散
      0.6 eV 和两项像差系数 2 mm，每档各取最优半角。右图以 Si
      的体材料经验射程表征穿透尺度。两个横轴分别用 nm 和 µm。
    </figcaption>
  </figure>
</template>
<style scoped>
.competition-panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
  padding: 0.7rem;
}
@media (max-width: 680px) {
  .competition-panels {
    grid-template-columns: 1fr;
  }
}
</style>
