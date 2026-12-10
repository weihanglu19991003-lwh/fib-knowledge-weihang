<script setup lang="ts">
import { computed, ref } from 'vue'
const focus = ref(0),
  astig = ref(0.8)
const texture = computed(() => {
  const cells: { x: number; y: number; c: number }[] = []
  // A synthetic periodic reference target with horizontal and vertical components.
  const sx = 0.7 + Math.abs(focus.value + astig.value) * 1.7,
    sy = 0.7 + Math.abs(focus.value - astig.value) * 1.7
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 46; x++) {
      const k = 0.82
      const c =
        0.53 +
        0.22 * Math.cos(k * x) * Math.exp(-0.5 * (sx * k) ** 2) +
        0.22 * Math.cos(k * y) * Math.exp(-0.5 * (sy * k) ** 2)
      cells.push({ x, y, c })
    }
  return { cells, sx, sy }
})
</script>
<template>
  <section class="op-box">
    <div class="op-title">穿焦时的方向性模糊</div>
    <div class="op-inputs">
      <label
        >相对焦位 {{ focus
        }}<input
          type="range"
          min="-2"
          max="2"
          step=".1"
          v-model.number="focus" /></label
      ><label
        >假设像散 {{ astig
        }}<input
          type="range"
          min="0"
          max="1.5"
          step=".1"
          v-model.number="astig"
      /></label>
    </div>
    <svg
      viewBox="0 0 360 150"
      class="scientific-svg"
      role="img"
      aria-label="合成标样和方向性束斑"
    >
      <text x="15" y="25">正交栅格 · 模拟像</text>
      <g transform="translate(16 40) scale(4)">
        <rect
          v-for="p in texture.cells"
          :x="p.x"
          :y="p.y"
          width="1.04"
          height="1.04"
          :fill="
            'rgb(' +
            Math.round(p.c * 255) +
            ' ' +
            Math.round(p.c * 255) +
            ' ' +
            Math.round(p.c * 255) +
            ')'
          "
        />
      </g>
      <text x="217" y="25">束斑相对展宽</text>
      <path d="M216 88h124m-61 -48v96" class="grid-line" />
      <ellipse
        cx="279"
        cy="88"
        :rx="5 * texture.sx"
        :ry="5 * texture.sy"
        class="electron-cloud"
      />
    </svg>
    <p class="op-note">
      计算图将正交条纹与各向异性高斯探针卷积。改变焦位时比较两组条纹的对比度，最佳焦位不重合提示像散。焦位与展宽采用相对单位。
    </p>
  </section>
</template>
