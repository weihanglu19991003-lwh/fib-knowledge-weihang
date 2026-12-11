<script setup lang="ts">
const peak = 166
const widths = [0.6, 0.18]
function spectrum(fwhm: number) {
  return Array.from({ length: 221 }, (_, i) => {
    const energy = (i - 110) / 110
    const weight = Math.exp(-4 * Math.log(2) * (energy / fwhm) ** 2)
    return (
      (i ? 'L' : 'M') +
      (peak + 1.04 * (i - 110)).toFixed(1) +
      ' ' +
      (136 - 85 * weight).toFixed(2)
    )
  }).join(' ')
}
</script>
<template>
  <figure class="knowledge-plate" data-optics="uc">
    <svg
      viewBox="0 0 350 195"
      class="scientific-svg band-figure"
      role="img"
      aria-label="能量选择使分布变窄并减少通过的电子"
    >
      <text x="14" y="16" class="strong">能量选择与色差</text>
      <path d="M50 38v98h237" class="dimension" />
      <path :d="spectrum(widths[0])" class="bse dashed" />
      <path :d="spectrum(widths[1])" class="se curve" />
      <path d="M209 50h21" class="bse dashed" />
      <text x="235" y="54" class="small">输入 0.60 eV</text>
      <path d="M209 73h21" class="se" />
      <text x="235" y="77" class="small">选后 0.18 eV</text>
      <text x="59" y="47" class="small">相对强度</text>
      <text x="48" y="152" class="small">−1</text>
      <text x="163" y="152" class="small">0</text>
      <text x="270" y="152" class="small">1</text>
      <text x="172" y="186" text-anchor="middle" class="small">
        相对中心能量 (eV)
      </text>
    </svg>
    <figcaption>
      示意以能量选择窗口截取中央电子，曲线同峰高，面积随通量减少。两条高斯曲线的半高全宽为教学输入。此处只表示单色化原理，UX
      的工作条件见上表。
    </figcaption>
  </figure>
</template>
<style scoped>
.band-figure {
  max-width: 490px;
  margin: auto;
}
</style>
