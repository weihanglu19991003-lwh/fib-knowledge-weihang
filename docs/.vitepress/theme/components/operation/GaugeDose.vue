<script setup lang="ts">
import { computed, ref } from 'vue'
import { numberText as f } from '../../lib/operations'
const props = defineProps<{
  length: number
  width: number
  grip: number
  end: number
  radius: number
  margin: number
  phase: string
}>()
const pa = ref(80),
  dwell = ref(1),
  repeats = ref(1),
  showPath = ref(true)
const plan = computed(() => {
  const { length: l, width: w, grip: g, end, radius: r, margin: m } = props
  const half = l / 2 + 2 * r + end,
    border = g / 2 + 3 * m
  const px = (2 * half) / 72,
    py = (2 * border) / 36
  const phase =
    props.phase === '粗加工'
      ? [m, 3 * m]
      : props.phase === '过渡加工'
        ? [0.4 * m, m]
        : [0, 0.4 * m]
  const cells: { x: number; y: number }[] = [],
    rows: string[] = []
  for (let j = 0; j < 36; j++) {
    let current = ''
    for (let k = 0; k < 72; k++) {
      const i = j % 2 ? 71 - k : k
      const x = Math.abs((i + 0.5) * px - half),
        y = Math.abs((j + 0.5) * py - border)
      let edge = g / 2
      if (x <= l / 2) edge = w / 2
      else if (x <= l / 2 + r)
        edge = w / 2 + r - Math.sqrt(Math.max(0, r * r - (x - l / 2) ** 2))
      else if (x < l / 2 + 2 * r)
        edge =
          g / 2 - r + Math.sqrt(Math.max(0, r * r - (x - l / 2 - 2 * r) ** 2))
      const offset = y - edge
      if (offset < phase[0] || offset > phase[1]) {
        if (current) {
          rows.push(current)
          current = ''
        }
        continue
      }
      cells.push({ x: i, y: j })
      current +=
        (current ? ' L' : 'M') +
        (19 + (i + 0.5) * 4.4) +
        ' ' +
        (41 + (j + 0.5) * 2.9)
    }
    if (current) rows.push(current)
  }
  const charge = pa.value * dwell.value * repeats.value * 1e-9
  return {
    cells,
    rows,
    px,
    py,
    density: charge / (px * py),
    total: cells.length * charge,
  }
})
</script>
<template>
  <div>
    <div class="op-inputs">
      <label
        >路径电流 (pA)<select v-model.number="pa">
          <option v-for="n in [20, 80, 260, 750]">{{ n }}</option>
        </select></label
      ><label
        >单次驻留 (µs)<select v-model.number="dwell">
          <option v-for="n in [0.5, 1, 2, 4]">{{ n }}</option>
        </select></label
      ><label
        >访问遍数<select v-model.number="repeats">
          <option v-for="n in [1, 2, 4, 8]">{{ n }}</option>
        </select></label
      >
    </div>
    <svg
      viewBox="0 0 360 182"
      class="scientific-svg"
      role="img"
      aria-label="狗骨标距加工路径与分区剂量图"
    >
      <text x="14" y="23" class="panel-title">{{ phase }} · 访问网格</text>
      <rect x="19" y="41" width="316.8" height="104.4" class="column-body" />
      <rect
        v-for="cell in plan.cells"
        :x="19 + cell.x * 4.4"
        :y="41 + cell.y * 2.9"
        width="4.4"
        height="2.9"
        fill="var(--fib-ion)"
        :opacity="
          0.2 + 0.8 * Math.min(1, Math.log1p(plan.density) / Math.log(1.01))
        "
      />
      <path v-if="showPath" v-for="d in plan.rows" :d="d" class="ion fine" />
      <text x="19" y="166" class="small">
        着色 · 已选剂量区　空白 · 保留或留给其他阶段
      </text>
    </svg>
    <label><input type="checkbox" v-model="showPath" /> 叠加蛇形扫描行</label>
    <p class="op-note">
      展示固定 72 × 36 教学网格，轴向独立缩放。物理点距
      {{ f(plan.px * 1000) }} × {{ f(plan.py * 1000) }} nm，选中
      {{ plan.cells.length }} 点，非零剂量 {{ f(plan.density) }} nC/µm²，总电荷
      {{ f(plan.total) }} nC。色深在 0.01 nC/µm²
      饱和。间隙与换行按停束处理；图示为设计草案。
    </p>
  </div>
</template>
