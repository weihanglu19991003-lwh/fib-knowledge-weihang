<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import {
  route,
  inspectStream,
  bitmapDwell,
  type Route,
} from '../../lib/patterns'
import { numberText as f } from '../../lib/operations'
import { readRgb } from '../../lib/design-files'
import { useOperation } from '../../lib/context'
const op = useOperation()
const kind = ref<Route>('Serpentine'),
  reverse = ref(false),
  index = ref(0),
  playing = ref(false),
  passes = ref(1),
  us = op.numeric('dwell'),
  pa = op.numeric('current')
const points = computed(() => route(kind.value, reverse.value))
const length = computed(() => points.value.length * passes.value)
const active = computed(() => points.value[index.value % points.value.length])
const seen = computed(() =>
  points.value.slice(0, 1 + (index.value % points.value.length)),
)
const weights = computed(() => {
  const previous = Math.floor(index.value / points.value.length)
  return points.value.map(
    (p, i) => p.weight * (previous + Number(i < seen.value.length)),
  )
})
const dose = computed(() => weights.value.reduce((s, w) => s + w, 0) * us.value)
const chart = (p: { x: number; y: number }) =>
  35 + p.x * 22 + ',' + (48 + p.y * 16)
let timer: ReturnType<typeof setInterval> | undefined
function pause() {
  clearInterval(timer)
  playing.value = false
}
function reset() {
  pause()
  index.value = 0
}
function next() {
  if (index.value < length.value - 1) index.value++
  else pause()
}
function play() {
  if (playing.value) {
    pause()
    return
  }
  if (index.value === length.value - 1) index.value = 0
  playing.value = true
  timer = setInterval(next, 70)
}
watch([kind, reverse, passes], reset)
onUnmounted(pause)
const report = ref(''),
  g = ref(1),
  b = ref(128),
  pattern = ref(2000)
const bitmapFile = ref<ArrayBuffer>()
const suggested = ref('')
const parsed = computed(() => {
  if (!bitmapFile.value) return report.value
  try {
    const valid = Number.isFinite(pattern.value) && pattern.value >= 100
    const r = readRgb(bitmapFile.value, valid ? pattern.value : 100)
    return [
      '24-bit RGB BMP',
      r.width + ' × ' + r.height + ' 像素',
      r.topDown ? '自上而下' : '自下而上',
      '开束像素 ' + r.open,
      valid
        ? '累计 ' + f(r.us) + ' µs'
        : '填写导出时的图形最大驻留后计算时间与电荷',
      valid && pa.value > 0
        ? '按 ' + pa.value + ' pA 估算电荷 ' + f(r.us * pa.value * 1e-9) + ' nC'
        : '',
    ]
      .filter(Boolean)
      .join(' · ')
  } catch (e) {
    return (e as Error).message
  }
})
let request = 0
async function inspect(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const version = ++request
  bitmapFile.value = undefined
  report.value = ''
  try {
    if (file.size > 12e6) throw Error('文件限 12 MB')
    const buffer = await file.arrayBuffer()
    if (version !== request) return
    if (file.name.toLowerCase().endsWith('.bmp')) {
      const match = file.name.match(/-max([\d.]+)ns-([\d.]+)pA\.bmp$/i)
      suggested.value = match
        ? '文件名提示 ' + match[1] + ' ns、' + match[2] + ' pA。请与设计核对。'
        : ''
      pattern.value = match ? Number(match[1]) : NaN
      bitmapFile.value = buffer
    } else {
      const r = inspectStream(new TextDecoder().decode(buffer))
      report.value =
        r.count +
        ' 点 × ' +
        r.loops +
        ' 遍；时间单位 ' +
        r.unit +
        ' ns，累计开束 ' +
        f(r.seconds) +
        ' s'
    }
  } catch (e) {
    report.value = String(e)
  }
}
function advanceOne() {
  pause()
  next()
}
</script>
<template>
  <section class="op-box">
    <div class="op-title">逐点观察扫描与空白跳转</div>
    <button @click="op.toggle">
      {{ op.linked.value ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <div class="op-inputs">
      <label
        >路径<select v-model="kind">
          <option
            v-for="k in [
              'Raster',
              'Serpentine',
              'Contour',
              'Rings',
              'Spiral',
              'Zones',
            ]"
          >
            {{ k }}
          </option>
        </select></label
      ><label
        >遍数<select v-model.number="passes">
          <option v-for="n in [1, 2, 4, 8]">{{ n }}</option>
        </select></label
      ><label
        >驻留 (µs)<select v-model.number="us">
          <option v-for="n in [...new Set([us, 0.25, 0.5, 1, 2, 4])]">
            {{ n }}
          </option>
        </select></label
      ><label
        >电流 (pA)<select v-model.number="pa">
          <option v-for="n in [...new Set([pa, 10, 100, 1000])]">
            {{ n }}
          </option>
        </select></label
      >
    </div>
    <label
      ><input type="checkbox" v-model="reverse" />
      反向访问（环形、螺旋可切换内外顺序）</label
    >
    <svg
      class="scientific-svg"
      viewBox="0 0 360 193"
      role="img"
      aria-label="扫描路径、当前坐标和累计驻留"
    >
      <text x="16" y="23" class="panel-title">
        {{ kind }} · 第 {{ 1 + Math.floor(index / points.length) }} 遍
      </text>
      <polyline :points="points.map(chart).join(' ')" class="grid-line" />
      <line
        v-for="(p, i) in seen.slice(1)"
        :x1="35 + seen[i].x * 22"
        :y1="48 + seen[i].y * 16"
        :x2="35 + p.x * 22"
        :y2="48 + p.y * 16"
        :class="p.gate ? 'ion fine' : 'guide-line'"
      />
      <circle
        v-for="(p, i) in points"
        :cx="35 + p.x * 22"
        :cy="48 + p.y * 16"
        :r="p.gate ? 1.6 + Math.min(weights[i], 8) * 0.3 : 0"
        :class="weights[i] ? 'ion-dot' : 'scan-point'"
      />
      <circle
        :cx="35 + active.x * 22"
        :cy="48 + active.y * 16"
        r="6"
        class="scan-next"
      />
      <text x="16" y="183" class="small">
        空心圈 · 当前点　虚线 · 停束移动　点径 · 累计驻留
      </text>
    </svg>
    <div class="op-actions">
      <button @click="play">{{ playing ? '暂停' : '播放' }}</button
      ><button @click="advanceOne">下一点</button
      ><button @click="reset">从头观察</button>
    </div>
    <p>
      当前{{ active.gate ? '开束' : '停束' }}，累计驻留
      {{ f(dose) }} µs，累计电荷 {{ f(dose * pa * 1e-6) }} pC。Zones
      右半区驻留加倍。
    </p>
    <details>
      <summary>Bitmap 通道与离线文件检查</summary>
      <button @click="op.toggle">
        {{
          op.linked.value ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动'
        }}
      </button>
      <div class="op-inputs">
        <label
          >图形最大驻留 (ns)<input
            type="number"
            min="100"
            step="any"
            :value="Number.isFinite(pattern) ? pattern : ''"
            @input="
              pattern = ($event.target as HTMLInputElement).valueAsNumber
            "
        /></label>
        <label
          >绿色 G<input type="range" min="0" max="255" v-model.number="g" />{{
            g
          }}</label
        ><label
          >蓝色 B<input type="range" min="0" max="255" v-model.number="b" />{{
            b
          }}</label
        >
      </div>
      <p class="op-note">
        BMP 只保存相对编码。请填入导出时的最大驻留，电荷使用上方电流计算。{{
          bitmapFile ? suggested : '2000 ns 为教学初值。'
        }}
      </p>
      <p v-if="Number.isFinite(pattern) && pattern >= 100">
        图形驻留 {{ pattern }} ns，教学映射开束
        {{ f(bitmapDwell(g, b, pattern)) }} ns。
      </p>
      <label
        >本地 BMP / ASCII Stream<input
          type="file"
          accept=".bmp,.str,.txt"
          @change="inspect"
      /></label>
      <p role="status">{{ parsed }}</p>
    </details>
  </section>
</template>
