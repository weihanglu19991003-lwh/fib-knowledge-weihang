<script setup lang="ts">
import { computed, ref } from 'vue'
import { interfaceDose, numberText as f } from '../../lib/operations'
import Inputs from './Inputs.vue'
import { useInputs, type Field } from './useInputs'
const fields: Field[] = [
  ['ka', 'A 的 K (µm³/nC)', 0.001, 10],
  ['kb', 'B 的 K (µm³/nC)', 0.001, 10],
  ['z', '目标去除深度 (µm)', 0.01, 100],
  ['fraction', 'A 区面积分数', 0.01, 0.99],
  ['area', '总面积 (µm²)', 0.1, 10000],
  ['pa', '电流 (pA)', 1, 10000],
  ['px', '点距 X (nm)', 0.1, 1000],
  ['py', '点距 Y (nm)', 0.1, 1000],
  ['thick', '原始厚度 (µm)', 0.1, 1000],
]
const {
  linked,
  toggle,
  values: v,
  error,
  set,
} = useInputs(fields, [0.2, 0.1, 1, 0.5, 10, 100, 10, 10, 4], {
  pa: 'current',
  ka: 'k',
  area: 'area',
  z: 'targetDepth',
})
const layered = ref(false),
  pair = ref('SiC–AlN')
const runs = computed(() =>
  error.value
    ? []
    : [false, true].map((c) =>
        interfaceDose(v.ka, v.kb, v.area, v.z, v.fraction, v.pa, c),
      ),
)
const grow = ref(1)
const y = (h: number) =>
  62 + (75 * h * grow.value) / Math.max(v.z, ...runs.value.map((r) => r.hB))
</script>
<template>
  <section class="op-box">
    <div class="op-title">界面两侧的去除量与时间</div>
    <div class="op-inputs">
      <label
        >材料对<select v-model="pair">
          <option>SiC–AlN</option>
          <option>SiC–Diamond</option>
          <option>A–B</option>
        </select></label
      ><label
        >束流与界面<select v-model="layered">
          <option :value="false">平行 · 面内分区</option>
          <option :value="true">垂直 · 沿深度分层</option>
        </select></label
      >
    </div>
    <label
      >观察加工进度 {{ Math.round(grow * 100) }}%<input
        type="range"
        step="0.05"
        min="0"
        max="1"
        v-model.number="grow"
    /></label>
    <button type="button" :aria-pressed="linked" @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <Inputs :fields="fields" :values="v" @change="set" />
    <p v-if="error">{{ error }}</p>
    <p v-else-if="layered">
      沿深度先遇到上层，再进入下层。每层须独立估计厚度并识别终点；二维路径不能自行识别埋藏界面。对已知层厚使用
      Σ Ahᵢ/(IKᵢ) 分段求时间。
    </p>
    <template v-else>
      <svg
        v-for="(r, i) in runs"
        :key="i"
        viewBox="0 0 360 174"
        class="scientific-svg"
        role="img"
        :aria-label="i ? '分区补偿' : '统一剂量'"
      >
        <text x="15" y="24" class="panel-title">
          {{ i ? 'B · 分区剂量' : 'A · 统一剂量' }}　{{ pair }}
        </text>
        <path d="M25 62H330" class="guide-line" />
        <path
          :d="'M25 ' + y(r.hA) + 'H' + (25 + 305 * v.fraction) + 'V148H25Z'"
          class="material"
        />
        <path
          :d="
            'M' +
            (25 + 305 * v.fraction) +
            ' ' +
            y(r.hB) +
            'H330V148H' +
            (25 + 305 * v.fraction) +
            'Z'
          "
          class="cap-material"
        />
        <path
          :d="'M25 ' + y(r.hA) + 'l9-8h' + 305 * v.fraction + 'l-9 8Z'"
          class="material"
        />
        <path
          :d="'M' + (25 + 305 * v.fraction) + ' ' + y(r.hB) + 'l9-8H339l-9 8Z'"
          class="cap-material"
        />
        <path
          v-for="n in 5"
          :d="
            'M' +
            (25 + (305 * v.fraction * n) / 6) +
            ' ' +
            (y(r.hA) - 1) +
            'l7-6'
          "
          class="sem fine"
        />
        <path
          v-for="n in 5"
          :d="
            'M' +
            (25 + 305 * v.fraction + (305 * (1 - v.fraction) * n) / 6) +
            ' ' +
            (y(r.hB) - 1) +
            'l7-6'
          "
          class="ion fine"
        />
        <text x="25" y="48" class="small">
          A {{ f(r.qA) }} · B {{ f(r.qB) }} nC/µm²
        </text>
        <text x="25" y="168" class="small">
          界面台阶 {{ f((r.hA - r.hB) * grow) }} µm　当前开束
          {{ f(r.time * grow) }} s
        </text>
      </svg>
      <p>
        补偿后每点累计驻留 A / B 为
        {{ f((runs[1].qA * v.px * v.py * 1000) / v.pa) }} /
        {{ f((runs[1].qB * v.px * v.py * 1000) / v.pa) }}
        µs。相同轴力和宽度下，达到设定终点时，未补偿 B 区相对 A
        区的名义应力偏差为
        {{
          v.thick > Math.max(runs[0].hA, runs[0].hB)
            ? f(100 * ((v.thick - runs[0].hA) / (v.thick - runs[0].hB) - 1)) +
              '%'
            : '截面已耗尽，无法估算'
        }}。
      </p></template
    >
    <p class="op-note">
      两种 K
      均为假设输入。示意截面只画新表面，忽略束尾、再沉积和界面邻域，应力估算不含局部集中系数。
    </p>
  </section>
</template>
