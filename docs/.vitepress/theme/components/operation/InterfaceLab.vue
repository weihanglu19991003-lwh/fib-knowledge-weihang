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
// A paired calculation cannot reuse a single material's K or milling depth.
const example = [0.2, 0.1, 1, 0.5, 10, 100, 10, 10, 4]
const { values: v, error, set } = useInputs(fields, example)
function reset() {
  fields.forEach(([key], i) => set(key, example[i]))
  grow.value = 1
  layered.value = false
  pair.value = 'SiC–AlN'
}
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
const depthY = (h: number) => 78 + ((baseY - 78) * h * grow.value) / v.thick
type Point = [x: number, y: number]
const rear = ([x, y]: Point): Point => [x + 17, y - 12]
const polygon = (...points: Point[]) => 'M' + points.join('L') + 'Z'
const baseY = 160
const firstX = 26
const lastX = 317
const blocks = computed(() =>
  runs.value.map((r) => {
    const seam = firstX + (lastX - firstX) * v.fraction
    const elevations = [depthY(r.hA), depthY(r.hB)]
    const sides = [firstX, seam, lastX]
    const phases = elevations.map((height, i) => {
      const a: Point = [sides[i], height]
      const b: Point = [sides[i + 1], height]
      const base: Point = [b[0], baseY]
      return {
        front: polygon(a, b, base, [a[0], baseY]),
        top: polygon(a, b, rear(b), rear(a)),
        end: polygon(b, rear(b), rear(base), base),
      }
    })
    const [a, b] = elevations
    const upper: Point = [seam, a]
    const lower: Point = [seam, b]
    return {
      phases,
      exposedStep: a < b ? polygon(upper, rear(upper), rear(lower), lower) : '',
    }
  }),
)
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
    <button type="button" @click="reset">恢复两相教学算例</button>
    <Inputs :fields="fields" :values="v" @change="set" />
    <p v-if="error">{{ error }}</p>
    <p v-else-if="layered">
      沿深度先遇到上层，再进入下层。每层须独立估计厚度并识别终点；二维路径不能自行识别埋藏界面。对已知层厚使用
      Σ Ahᵢ/(IKᵢ) 分段求时间。
    </p>
    <p
      v-else-if="runs.some((r) => Math.max(r.hA, r.hB) >= v.thick)"
      role="status"
    >
      至少一相在设定终点会被去穿。请减小目标深度或核对原始厚度，再比较两种截面。
    </p>
    <template v-else>
      <p class="op-note">
        A 为 {{ pair.split('–')[0] }}，B 为
        {{ pair.split('–')[1] }}。切换名称保留假设
        K，比较实际样品时请分别输入两相的标定值。
      </p>
      <svg
        v-for="(r, i) in runs"
        :key="i"
        viewBox="0 0 360 197"
        class="scientific-svg"
        role="img"
        :aria-label="i ? '分区补偿' : '统一剂量'"
      >
        <text x="15" y="24" class="panel-title">
          {{ i ? 'B · 分区剂量' : 'A · 统一剂量' }}　{{ pair }}
        </text>
        <path d="M26 78H317l17-12" class="guide-line" />
        <path :d="blocks[i].phases[1].end" class="interface-b interface-side" />
        <g
          v-for="(phase, j) in blocks[i].phases"
          :key="j"
          :class="j ? 'interface-b' : 'interface-a'"
        >
          <path :d="phase.front" class="interface-front" />
          <path :d="phase.top" class="interface-top" />
        </g>
        <path
          v-if="blocks[i].exposedStep"
          :d="blocks[i].exposedStep"
          class="interface-a interface-side"
        />
        <text x="25" y="48" class="small">
          A {{ f(r.qA * grow) }} · B {{ f(r.qB * grow) }} nC/µm²
        </text>
        <text x="25" y="183" class="small">
          界面台阶 {{ f((r.hA - r.hB) * grow) }} µm　当前开束
          {{ f(r.time * grow) }} s
        </text>
      </svg>
      <p>
        达到补偿终点，每点累计驻留 A / B 为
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
      均为假设输入。虚线标记加工前表面，两个截面共用深度比例及底部基线。应力估算忽略局部集中效应。
    </p>
  </section>
</template>
