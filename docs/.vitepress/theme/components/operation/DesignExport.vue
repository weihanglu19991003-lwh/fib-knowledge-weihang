<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import { makeDesign, type Design, type Kind } from '../../lib/design'
import {
  designFile,
  bitmapTiming,
  streamDuration,
  verifyFile,
  readRgb,
  type ExportKind,
  type Mapping,
} from '../../lib/design-files'
import { download } from '../../lib/materials'
import { numberText as f } from '../../lib/operations'
import { useOperation } from '../../lib/context'
const props = defineProps<{
    operation: ReturnType<typeof useOperation>
    kind: Kind
    v: Record<string, number>
    phase: string
  }>(),
  ready = ref(false)
const op = props.operation,
  pitch = op.numeric('pitch'),
  dwell = op.numeric('dwell'),
  pa = op.numeric('current')
const beam = ref(20),
  tail = ref(50),
  passes = ref(1),
  reverse = ref(false),
  style = ref<Design['style']>(props.kind === 'pillar' ? 'rings' : 'raster')
const mapping = ref<Mapping>({ rotation: 0, flipY: false, tick: 25 }),
  mode = ref('累计剂量'),
  notice = ref(''),
  canvas = ref<HTMLCanvasElement | null>(null)
const formats: Record<ExportKind, string> = {
  csv: 'CSV 坐标',
  json: 'JSON 设计',
  svg: 'SVG 轮廓',
  mask: '加工掩膜 SVG',
  bmp: 'RGB24 Bitmap',
  str: '教学 Stream',
}
const format = ref<ExportKind>('csv')
onMounted(() => (ready.value = true))
const result = computed(() => {
  if (!ready.value) return {}
  try {
    return {
      plan: makeDesign({
        kind: props.kind,
        v: { ...props.v },
        phase: props.phase,
        pitch: pitch.value,
        dwell: dwell.value,
        pa: pa.value,
        passes: passes.value,
        reverse: reverse.value,
        style: style.value,
        beam: beam.value,
        tail: tail.value,
      }),
    }
  } catch (e) {
    return { error: String(e) }
  }
})
const maxUs = computed(
  () => result.value.plan?.dose.reduce((a, b) => Math.max(a, b), 0) || 0,
)
const bitmap = computed(() => {
  const plan = result.value.plan
  if (!plan || (format.value !== 'bmp' && mode.value !== 'Bitmap 映射'))
    return null
  try {
    const maxNs = bitmapTiming(plan)
    const data = readRgb(designFile('bmp', plan, mapping.value).buffer, maxNs)
    return { data, maxNs }
  } catch (e) {
    return { error: (e as Error).message }
  }
})
const timing = computed(() => {
  const plan = result.value.plan
  if (!plan) return null
  try {
    if (format.value === 'bmp' && bitmap.value?.error)
      return { error: bitmap.value.error }
    if (format.value !== 'str' && format.value !== 'bmp') return null
    const us =
      format.value === 'str'
        ? streamDuration(plan, mapping.value)
        : bitmap.value!.data!.us
    return {
      us,
      charge: us * plan.d.pa * 1e-9,
      percent: 100 * (us / plan.us - 1),
    }
  } catch (e) {
    return { error: (e as Error).message }
  }
})
const revision = ref(0)
watch(
  [() => result.value.plan, format, () => ({ ...mapping.value })],
  () => {
    revision.value++
    notice.value = ''
  },
  { flush: 'sync' },
)
watchEffect(() => {
  const p = result.value.plan,
    c = canvas.value
  if (!c || !p) return
  const ctx = c.getContext('2d')
  if (!ctx) return
  const mapped = mode.value === 'Bitmap 映射'
  const r = mapped ? bitmap.value?.data : null
  if ((mapped && !r) || (!mapped && mode.value === '累计剂量' && p.unmapped)) {
    ctx.clearRect(0, 0, c.width, c.height)
    return
  }
  const w = r?.width ?? p.nx,
    h = r?.height ?? p.ny
  const scale = Math.min(630 / w, 280 / h),
    sx = (670 - w * scale) / 2,
    sy = (320 - h * scale) / 2
  ctx.clearRect(0, 0, 670, 320)
  ctx.fillStyle = '#243945'
  ctx.fillRect(sx, sy, w * scale, h * scale)
  if (mode.value === '访问顺序') {
    const stride = Math.max(1, Math.ceil(p.points.length / 4500))
    for (let i = 0; i < p.points.length; i += stride) {
      const q = p.points[i]
      ctx.fillStyle = q.gate
        ? 'hsl(' + Math.round(165 - (145 * i) / p.points.length) + ' 56% 65%)'
        : '#eee'
      ctx.fillRect(
        sx + ((q.x - p.xmin) * scale) / p.step,
        sy + ((q.y - p.ymin) * scale) / p.step,
        2,
        2,
      )
    }
  } else {
    const data = r?.dose ?? p.dose,
      temp = document.createElement('canvas')
    temp.width = w
    temp.height = h
    const tc = temp.getContext('2d')!,
      img = tc.createImageData(w, h)
    for (let i = 0; i < data.length; i++) {
      const t = data[i] / maxUs.value
      img.data.set(
        t > 0
          ? [100 + 145 * t, 143 + 35 * t, 150 - 55 * t, 255]
          : [36, 57, 69, 255],
        4 * i,
      )
    }
    tc.putImageData(img, 0, 0)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(temp, sx, sy, w * scale, h * scale)
  }
  if (!mapped) {
    ctx.save()
    ctx.translate(
      sx - (p.xmin * scale) / p.step,
      sy - (p.ymin * scale) / p.step,
    )
    ctx.scale(scale / p.step, scale / p.step)
    ctx.strokeStyle = '#d8eef0'
    ctx.lineWidth = (1.5 * p.step) / scale
    for (const path of p.paths) ctx.stroke(new Path2D(path))
    ctx.restore()
  }
})
function report(kind: ExportKind, bytes: Uint8Array<ArrayBuffer>) {
  const p = result.value.plan!
  const r = verifyFile(kind, bytes, p, mapping.value)
  notice.value =
    r.note +
    '　回读 ' +
    r.count +
    ' 个访问位置 / 像素，开束 ' +
    r.open +
    '；累计 ' +
    f(r.us) +
    ' µs、' +
    f(r.charge) +
    ' nC。'
}
function save() {
  try {
    const p = result.value.plan!
    const bytes = designFile(format.value, p, mapping.value)
    report(format.value, bytes)
    download(
      'FIB-教学待验证-' +
        props.kind +
        '-' +
        props.phase +
        (format.value === 'bmp'
          ? '-max' + bitmapTiming(p) + 'ns-' + p.d.pa + 'pA'
          : '') +
        '.' +
        (format.value === 'mask' ? 'mask.svg' : format.value),
      bytes,
      'application/octet-stream',
    )
  } catch (e) {
    notice.value = String(e)
  }
}
async function inspect(e: Event) {
  const input = e.target as HTMLInputElement,
    file = input.files?.[0]
  if (!file) return
  const version = revision.value
  try {
    if (file.size > 30e6) throw Error('检查文件限 30 MB')
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (version === revision.value) report(format.value, bytes)
  } catch (e) {
    if (version === revision.value) notice.value = String(e)
  }
  input.value = ''
}
</script>
<template>
  <section class="design-work" aria-label="物理路径设计">
    <h4>加工区域与物理路径</h4>
    <button @click="op.toggle">
      {{
        op.linked.value ? '共享操作参数 · 解除联动' : '独立路径算例 · 恢复联动'
      }}
    </button>
    <div class="op-inputs">
      <label
        >物理 Pitch (nm)<input
          v-model.number="pitch"
          type="number"
          step="any" /></label
      ><label
        >路径驻留 (µs)<input
          v-model.number="dwell"
          type="number"
          step="any" /></label
      ><label>路径束流 (pA)<input v-model.number="pa" type="number" /></label
      ><label>路径遍数<input v-model.number="passes" type="number" /></label>
      <label>主束斑直径 (nm)<input v-model.number="beam" type="number" /></label
      ><label
        >束尾检查半径 (nm)<input v-model.number="tail" type="number"
      /></label>
      <label v-if="kind === 'pillar'"
        >加工路径<select v-model="style">
          <option value="rings">同心圆</option>
          <option value="spiral">螺旋</option>
          <option value="raster">蛇形栅格</option>
        </select></label
      >
    </div>
    <label><input type="checkbox" v-model="reverse" /> 反向访问</label>
    <p role="status" v-if="result.error">{{ result.error }}</p>
    <template v-if="result.plan">
      <div class="op-actions">
        <button
          v-for="s in ['累计剂量', '访问顺序', 'Bitmap 映射']"
          :aria-pressed="mode === s"
          @click="mode = s"
        >
          {{ s }}
        </button>
      </div>
      <p v-if="mode === 'Bitmap 映射' && bitmap?.error" class="op-error">
        {{ bitmap.error }}
      </p>
      <p
        v-else-if="mode === '累计剂量' && result.plan.unmapped"
        class="op-error"
      >
        当前步长无法完整映射。请查看访问顺序或减小 Pitch。
      </p>
      <canvas
        v-else
        ref="canvas"
        width="670"
        height="320"
        role="img"
        :aria-label="kind + ' ' + phase + ' ' + mode"
        style="width: 100%; background: var(--fib-paper)"
      ></canvas>
      <p class="op-note">
        设计坐标 X 向右、Y
        向下。浅线标出保留轮廓。累计剂量按掩膜内像素统计，色标为 0 至
        {{ f((maxUs * pa * 1e-9) / result.plan.step ** 2) }}
        nC/µm²。访问顺序由青到橙，最多显示 4500 个位置；导出包含完整序列。Bitmap
        视图按映射后像素累计驻留着色。
      </p>
      <dl class="op-readings">
        <div>
          <dt>访问 / 开束 / 空跳</dt>
          <dd>
            {{ result.plan.points.length }} / {{ result.plan.open }} /
            {{ result.plan.points.length - result.plan.open }}
          </dd>
        </div>
        <div>
          <dt>理想开束时间</dt>
          <dd>{{ f(result.plan.us * 1e-6) }} s</dd>
        </div>
        <div>
          <dt>电荷</dt>
          <dd>{{ f(result.plan.charge) }} nC</dd>
        </div>
        <div>
          <dt>中心至保留区最小间距</dt>
          <dd>{{ f(result.plan.edge * 1000) }} nm</dd>
        </div>
      </dl>
      <p>
        原始轨迹中心检查
        {{ result.plan.edge > 0 ? '通过' : '未通过' }}；按当前假设，{{
          beam / 2 > result.plan.edge * 1000
            ? '主束斑可跨界'
            : tail > result.plan.edge * 1000
              ? '束尾可跨界'
              : '检查半径未触及边界'
        }}。实际束尾仍须标定。导出掩膜按物理像素中心判断是否属于本阶段可去除区；实际访问与驻留见剂量图。
      </p>
      <p v-if="kind === 'pillar' && style !== 'raster'" class="op-note">
        圆形轨迹映射至本阶段掩膜内最近的像素中心，限一个步长。
        <template v-if="!result.plan.unmapped">
          {{ result.plan.reassigned }} 次访问避开了掩膜外像素，最大位移
          {{ f(result.plan.maxShift * 1000) }} nm。 像素中心到保留区最小间距
          {{ f(result.plan.pixelEdge * 1000) }} nm。
          {{
            beam / 2 >= result.plan.pixelEdge * 1000
              ? '主束斑可能跨界。'
              : tail >= result.plan.pixelEdge * 1000
                ? '束尾可能跨界。'
                : ''
          }}
        </template>
      </p>
      <div class="op-inputs">
        <label
          >文件格式<select v-model="format">
            <option v-for="(label, k) in formats" :value="k">
              {{ label }}
            </option>
          </select></label
        ><label
          >Bitmap / DAC 顺时针旋转<select v-model.number="mapping.rotation">
            <option v-for="n in [0, 90, 180, 270]">{{ n }}</option>
          </select></label
        ><label
          >Stream 时钟 (ns)<select v-model.number="mapping.tick">
            <option>25</option>
            <option>100</option>
          </select></label
        >
      </div>
      <label
        ><input type="checkbox" v-model="mapping.flipY" /> 映射前翻转 Y</label
      >
      <p class="op-note">
        原始栅格 {{ result.plan.nx }} × {{ result.plan.ny }}，物理视场
        {{ f(result.plan.nx * result.plan.step) }} ×
        {{ f(result.plan.ny * result.plan.step) }} µm。RGB24
        以底行优先存储，红色保留，绿通道门控，蓝通道编码驻留。Bitmap
        合并同像素访问，不能保留任意点序；CSV / Stream 保留顺序。DAC
        原点、比例和方向仅供离线教学。
      </p>
      <p v-if="timing?.error" class="op-error">{{ timing.error }}</p>
      <p v-else-if="timing?.us !== undefined" class="file-estimate">
        <strong
          >量化后 {{ f(timing.us) }} µs · {{ f(timing.charge!) }} nC</strong
        >
        <br />原始 {{ f(result.plan.us) }} µs，电荷偏差
        {{ f(Math.abs(timing.percent!) < 1e-8 ? 0 : timing.percent!) }}%。
        <template v-if="format === 'bmp'"
          >回读时请填写图形最大驻留 {{ bitmap?.maxNs }} ns。</template
        >
      </p>
      <button @click="save" :disabled="!!timing?.error">校验并导出文件</button
      ><label>回读并与当前设计比较<input type="file" @change="inspect" /></label
    ></template>
    <p role="status">{{ notice }}</p>
  </section>
</template>
