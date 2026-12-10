<script setup lang="ts">
import { computed } from 'vue'
import Inputs from './Inputs.vue'
import { useInputs, type Field } from './useInputs'
import { walls, numberText as f } from '../../lib/operations'
const fields: Field[] = [
  ['h', '测量高度 H (µm)', 0.1, 50],
  ['top', '顶部厚度 (nm)', 1, 10000],
  ['bottom', '底部厚度 (nm)', 1, 10000],
  ['a', 'A 面补偿 βA (°)', -10, 10],
  ['b', 'B 面补偿 βB (°)', -10, 10],
  ['ref', '几何基准 (°)', 0, 90],
  ['mount', '安装偏差 (°)', -10, 10],
]
const {
  linked,
  toggle,
  values: v,
  error,
  set,
} = useInputs(fields, [5, 100, 187.27, 0, 0, 52, 0], {
  h: 'height',
  top: 'thickness',
  bottom: 'bottom',
  a: 'betaA',
  b: 'betaB',
  ref: 'referenceAngle',
  mount: 'mount',
})
const r = computed(() =>
  error.value ? null : walls(v.h, v.top, v.bottom, v.a, v.b, v.ref, v.mount),
)
const sections = computed(() => {
  const after = r.value
  if (!after || !after.possible) return []
  const data = [
    [0.5 * (v.bottom - v.top), 0.5 * (v.bottom - v.top)],
    [after.offsetA, after.offsetB],
  ]
  const scale =
    55 /
    Math.max(
      v.top / 2,
      ...data.flatMap(([a, b]) => [
        Math.abs(v.top / 2 + a),
        Math.abs(v.top / 2 + b),
      ]),
    )
  const height = 50 + (55 * Math.log1p(v.h)) / Math.log(51)
  return data.map(([a, b], i) => {
    const cx = 91 + i * 175,
      t = (v.top * scale) / 2
    return {
      path:
        'M' +
        (cx - t) +
        ' 62H' +
        (cx + t) +
        'L' +
        (cx + t + b * scale) +
        ' ' +
        (62 + height) +
        'H' +
        (cx - t - a * scale) +
        'Z',
      cx,
      t,
      left: cx - t - a * scale,
      right: cx + t + b * scale,
      height,
    }
  })
})
</script>
<template>
  <section class="op-box" aria-label="补偿角反算">
    <div class="op-title">从两次测厚反推锥度</div>
    <button type="button" :aria-pressed="linked" @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <Inputs :fields="fields" :values="v" @change="set" />
    <p v-if="error">{{ error }}</p>
    <template v-if="r">
      <svg
        v-if="r.possible"
        viewBox="0 0 360 191"
        role="img"
        aria-label="实测截面和分别补偿两侧后的几何预测"
        class="scientific-svg"
      >
        <g v-for="(sec, i) in sections" :key="i">
          <text :x="sec.cx" y="25" text-anchor="middle" class="panel-title">
            {{ i ? '两面独立补偿' : '初始对称反演' }}
          </text>
          <path :d="sec.path" class="material" />
          <path
            :d="
              'M' +
              (sec.cx + sec.t) +
              ' 62l9-7 ' +
              (sec.right - sec.cx - sec.t) +
              ' ' +
              sec.height +
              'l-9 7Z'
            "
            class="column-body"
          />
          <path
            :d="
              'M' +
              sec.left +
              ' ' +
              (68 + sec.height) +
              'v8m0-4H' +
              sec.right +
              'm0-4v8'
            "
            class="dimension fine"
          />
          <path
            :d="
              'M' +
              (sec.cx - sec.t) +
              ' 63v26m0-5q' +
              (sec.left - sec.cx + sec.t) * 0.11 +
              ' 1 ' +
              (sec.left - sec.cx + sec.t) * 0.22 +
              ' 0'
            "
            class="ion fine"
          />
          <rect
            :x="sec.cx - sec.t"
            y="55"
            :width="2 * sec.t"
            height="7"
            class="cap-material"
          />
          <path
            :d="'M' + sec.cx + ' 47V' + (72 + sec.height)"
            class="guide-line"
          />
          <text :x="sec.cx" y="180" text-anchor="middle">
            {{ i ? f(r.after) : f(v.bottom) }} nm
          </text>
        </g>
      </svg>
      <p v-else class="op-error" role="status">
        预测底厚
        {{ f(r.after) }} nm，截面已相交或厚度为零。此组参数在模型中不可行。
      </p>
      <dl class="op-readings">
        <div>
          <dt>等效单侧角 α</dt>
          <dd>{{ f(r.alpha) }}°</dd>
        </div>
        <div>
          <dt>补偿后底 − 顶</dt>
          <dd>{{ f(r.after - v.top) }} nm</dd>
        </div>
        <div>
          <dt>教学台倾角 A / B</dt>
          <dd>{{ f(r.tiltA) }}° / {{ f(r.tiltB) }}°</dd>
        </div>
      </dl></template
    >
    <p class="op-note">
      从顶、底两次测量只能识别两壁斜率之和。反算假设初始对称，允许两侧采用不同补偿。横向按同一厚度尺放大，高度单独映射。台倾角符号须先核对夹具方向。
    </p>
  </section>
</template>
