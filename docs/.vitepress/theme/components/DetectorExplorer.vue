<script setup lang="ts">
import FigureDetail from './figures/FigureDetail.vue'
import ArrowHead from './figures/ArrowHead.vue'
import { computed, ref, watch } from 'vue'
import { detectors, type Beam } from '../lib/detectors'
const model = ref('UX'),
  beam = ref<Beam>('SEM'),
  selected = ref('ETD'),
  mode = ref('SE'),
  lens = ref('Field-Free'),
  decel = ref(false)
const detector = computed(() => detectors.find((d) => d.id === selected.value)!)
const choices = computed(() => detectors.filter((d) => d[beam.value]))
const modes = computed(() => detector.value[beam.value] ?? [])
watch(
  beam,
  () => {
    if (!detector.value[beam.value])
      selected.value = beam.value === 'FIB' ? 'ICE' : 'ETD'
    if (beam.value === 'FIB') decel.value = false
  },
  { flush: 'sync' },
)
watch(modes, (options) => (mode.value = options[0]?.label ?? ''), {
  flush: 'sync',
})
const signal = computed(
  () => modes.value.find((o) => o.label === mode.value) ?? modes.value[0],
)
const modeMismatch = computed(
  () =>
    beam.value === 'SEM' &&
    ['ETD', 'ICE'].includes(selected.value) &&
    lens.value !== 'Field-Free',
)
const availability = computed(() => {
  if (['DBS', 'STEM 3+', 'EDS'].includes(selected.value)) return '选配'
  if (model.value === 'CX' && ['ICE', 'ICD', 'MD'].includes(selected.value))
    return '选配'
  return '标准配置'
})
const mixedSignal = computed(
  () => decel.value && ['MD', 'ICD'].includes(selected.value),
)
const compatibility = computed(() => {
  if (selected.value === 'CCD')
    return '光学 / 红外腔室相机，独立于粒子束和物镜采集。'
  if (modeMismatch.value)
    return '手册表 4-1 将此电子束探测器列在 Mode 1。切到 Field-Free 可见对应路径。'
  if (beam.value === 'FIB')
    return selected.value === 'ICE'
      ? '手册给出此离子束读出；FIB 取像时关闭减速。'
      : '离子激发的电子可进入侧置探测器；具体离子束预设待本机确认。'
  if (mixedSignal.value)
    return '减速下柱内通道混收 SE 和 BSE，比例随偏压和工作距离改变。'
  if (decel.value && !['ETD', 'ICE', 'TLD', 'DBS'].includes(selected.value))
    return '该探测器、物镜与减速场的联合预设待本机确认。'
  if (decel.value)
    return '样品偏压会重新分配出射电子的能量和方向。此子模式与偏压组合的可用范围待本机确认。'
  if (selected.value === 'EDS')
    return lens.value === 'EDX'
      ? '手册推荐 Mode 3 进行 XEDS 分析。'
      : '光子路径可见，本组合的采集预设待本机确认。'
  if (
    selected.value === 'TLD' &&
    lens.value !== 'Immersion' &&
    mode.value !== 'SE'
  )
    return 'TLD 子通道有模式及倍率偏好，此具体组合待本机确认。'
  return '手册表 4-1 列有该通道的物镜模式。可用倍率和具体读出还随附件、工作距离及软件版本改变。'
})
const path = computed(() => {
  if (modeMismatch.value) return []
  const id = selected.value,
    kind = signal.value?.path,
    [x, y] = detector.value.at
  const guided = decel.value || lens.value === 'Immersion'
  if (kind === 'optical') return ['M350 372L' + (x + 11) + ' ' + y]
  if (kind === 'xray') return ['M350 372L' + x + ' ' + y]
  if (id === 'STEM 3+') {
    const radius = kind === 'bf' ? 0 : kind === 'df' ? 20 : 37
    return radius
      ? [-radius, radius].map((dx) => 'M350 372L' + (350 + dx) + ' ' + (y - 4))
      : ['M350 372V' + (y - 4)]
  }
  if (id === 'TLD' || id === 'ICD' || id === 'MD') {
    const bend = guided ? 11 : kind === 'bse' ? 42 : 25
    return [`M350 372Q${350 - bend} 312 350 250V${y + 15}L${x + 8} ${y}`]
  }
  if (id === 'DBS') return [`M350 372Q414 337 364 ${y}`]
  if (id === 'ICE')
    return [
      kind === 'si'
        ? `M350 372Q231 388 ${x} ${y}`
        : `M350 372Q273 366 ${x} ${y}`,
    ]
  return [
    `M350 372Q${guided ? 418 : 461} ${kind === 'se' ? 274 : 354} ${x - 4} ${y}`,
  ]
})
const color = computed(() => {
  const type = signal.value?.path
  const colors: Record<string, string> = {
    si: 'ion',
    se: 'se',
    bse: 'bse',
    xray: 'xray-ray',
    optical: 'optical-ray',
    bf: 'sem',
    df: 'sem',
    haadf: 'sem',
  }
  return colors[type ?? ''] ?? 'custom-ray'
})
const tasks = [
  ['找样与标记', 'SEM', 'ETD', 'SE', 'Field-Free'],
  ['表面细节', 'SEM', 'TLD', 'SE', 'Immersion'],
  ['看深槽底', 'SEM', 'TLD', 'Down-hole Visibility', 'Immersion'],
  ['比较次级离子', 'FIB', 'ICE', 'SI', 'Field-Free'],
  ['确认元素', 'SEM', 'EDS', 'X-rays', 'EDX'],
] as const
function loadTask([
  ,
  source,
  channel,
  readout,
  objective,
]: (typeof tasks)[number]) {
  decel.value = false
  beam.value = source
  lens.value = objective
  selected.value = channel
  mode.value = readout
}
function choose(id: string) {
  if (choices.value.some((d) => d.id === id)) selected.value = id
}
const insert = ref('ABS'),
  segments = ref([1, 0, -1, 0])
function toggle(i: number) {
  segments.value[i] = segments.value[i] === 1 ? -1 : segments.value[i] + 1
}
</script>

<template>
  <section
    class="knowledge-plate detector-explorer"
    aria-label="双束探测器互动总览"
  >
    <div class="plate-intro">
      <h3>从样品出发，追踪信号到探测器</h3>
      <p>
        总览叠加各个可安装位置。高亮显示当前选择，下方列出型号配置及模式依据。腔体俯视图标出
        ETD、ICE、CCD 与腔门。
      </p>
    </div>
    <div
      class="lab-presets task-choices"
      role="group"
      aria-label="按观察目标选通道"
    >
      <button
        v-for="task in tasks"
        :key="task[0]"
        :aria-pressed="
          beam === task[1] &&
          selected === task[2] &&
          mode === task[3] &&
          lens === task[4] &&
          !decel
        "
        @click="loadTask(task)"
      >
        {{ task[0] }}
      </button>
    </div>
    <div class="op-inputs explorer-inputs">
      <label
        >设备<select v-model="model" aria-label="设备">
          <option>UX</option>
          <option>CX</option>
        </select></label
      >
      <label
        >入射束<select v-model="beam">
          <option>SEM</option>
          <option>FIB</option>
        </select></label
      >
      <label
        >探测器<select v-model="selected" aria-label="探测器">
          <option v-for="d in choices" :key="d.id">{{ d.id }}</option>
        </select></label
      >
      <label
        >Detector Mode<select v-model="mode" aria-label="Detector Mode">
          <option v-for="o in modes" :key="o.label">{{ o.label }}</option>
        </select></label
      >
      <label
        >SEM Mode<select
          v-model="lens"
          aria-label="SEM Mode"
          :disabled="beam === 'FIB'"
        >
          <option>Field-Free</option>
          <option>Immersion</option>
          <option>EDX</option>
        </select></label
      >
      <label class="bias-choice"
        ><input v-model="decel" type="checkbox" :disabled="beam === 'FIB'" />
        Beam Deceleration</label
      >
    </div>
    <div class="task-hint" aria-live="polite">
      <template v-if="modeMismatch"
        >{{ compatibility }}
        <button @click="lens = 'Field-Free'">
          切换到 Field-Free
        </button></template
      >
      <template v-else
        ><strong>{{ selected }} · {{ mode }}</strong
        >　{{ detector.use }}</template
      >
    </div>
    <FigureDetail :width="660">
      <svg
        viewBox="0 0 660 492"
        class="scientific-svg detector-section"
        role="group"
        aria-label="双束系统共轴剖面，电子束和离子束在样品上相交，各探测器围绕样品布置"
      >
        <defs>
          <ArrowHead id="detector-arrow" :size="11" />
        </defs>
        <path
          d="M38 245q0-47 46-47h39l65 39h100l30-30h75l38 23h147q44 0 44 44v126q0 45-45 45H83q-45 0-45-46Z"
          class="chamber"
        />
        <path
          d="M39 287h15v96H39m14-88h15v80H53M607 277h15m-15 107h15"
          class="shell"
        />
        <text x="66" y="428" class="small">样品腔</text>

        <g transform="translate(350 372) rotate(-52)">
          <path
            d="M-43-303h86v18h7v21h-7v110l-10 13v22L13-81h-26l-20-38v-22l-10-13v-110h-7v-21h7Z"
            class="shell"
          />
          <path
            d="M-32-293h64v134l-15 28v25L8-87H-8l-9-19v-25l-15-28Z"
            class="cavity"
          />
          <path
            d="M-40-273h80m-83 97h86m-34 88h-18M-24-221h15m18 0h15M-23-169h16m14 0h16"
            class="instrument"
          />
          <path
            d="M-14-283h28L0-266Z M-15-184h12v7h-12m18-7h12v7H3Z"
            class="cap-material"
          />
          <path
            d="M0-266v266"
            class="ion beam"
            :class="{ inactive: beam !== 'FIB' }"
          />
        </g>
        <text x="91" y="119" class="strong">FIB 离子柱</text>

        <path
          d="M305 38h90v18h7v18h-7v77l-6 12v39l-14 18v19l-11 13h-28l-11-13v-19l-14-18v-39l-6-12V74h-7V56h7Z"
          class="shell"
        />
        <path
          d="M323 48h54v103l-9 19v41l-10 16v18h-16v-18l-10-16v-41l-9-19Z"
          class="cavity"
        />
        <path
          d="M307 66h86m-87 84h88m-64 63h40m-35 26h30M323 99h16m22 0h16"
          class="instrument"
        />
        <path
          d="M338 54h24l-12 16Z M324 90h14v13h-14m38-13h14v13h-14Z"
          class="cap-material"
        />
        <path
          d="M350 71v301"
          class="sem beam"
          :class="{ inactive: beam !== 'SEM' }"
        />
        <text x="412" y="57" class="strong">SEM 电子柱</text>
        <path d="M275 108h-7v46h7" class="annotation" />
        <text x="191" y="136" class="small">柱内功能区</text>
        <path d="M365 247h94" class="annotation" />
        <text x="468" y="252" class="small">Pole Piece</text>

        <path d="M350 316a56 56 0 0 0-44.13 21.52" class="dimension" />
        <text x="305" y="302" class="small">52°</text>
        <path
          v-if="beam === 'SEM' && lens !== 'Field-Free'"
          d="M339 244Q301 281 333 340M361 244Q399 281 367 340M343 248Q323 285 341 326M357 248Q377 285 359 326"
          class="sem field"
          :opacity="lens === 'EDX' ? 0.35 : 0.7"
        />
        <path
          v-if="decel"
          d="M318 362Q350 321 382 362M327 366Q350 339 373 366"
          class="ion field"
        />

        <path d="M298 374h104v8H298Z" class="material" />
        <path d="M343 368h14v6h-14Z" class="cap-material" />
        <circle cx="350" cy="372" r="3" class="coincidence" />
        <text x="413" y="377" class="small">样品 / 双束交会点</text>
        <path
          d="M274 391h30v31h92v-31h29v18h-20v31h-110v-31h-21Z"
          class="shell"
        />
        <path d="M287 440h126v11H287Z" class="shell" />
        <text x="262" y="438" class="small" text-anchor="end">承样台</text>

        <g
          v-for="d in detectors"
          :key="d.id"
          :data-detector="d.id"
          :class="['detector-node', { active: d.id === selected }]"
          role="button"
          :aria-label="'图中选择 ' + d.id"
          :aria-pressed="selected === d.id"
          :aria-disabled="!d[beam]"
          :tabindex="d[beam] ? 0 : -1"
          @keydown.space.prevent="choose(d.id)"
          @keydown.enter.prevent="choose(d.id)"
          @click="choose(d.id)"
        >
          <g :transform="'translate(' + d.at.join(' ') + ')'">
            <g v-if="d.id === 'ETD'">
              <path
                d="M0-11h10v22H0Zm10 3h35v16H10Zm35 2h13v12H45Z"
                class="sensor"
              />
              <path d="M-4-12v24M5-10v20" class="annotation" />
            </g>
            <g v-else-if="d.id === 'ICE'" transform="rotate(32)">
              <path
                d="M-29-12h20L0-7v14l-9 5h-20Zm16 0v24m9-21v18"
                class="sensor"
              />
            </g>
            <g v-else-if="d.id === 'DBS'">
              <path
                d="M-21-6q21-8 42 0v6q-21 8-42 0Z M20-3h75v5H20Z"
                class="sensor"
              />
              <path d="M-5-4q5-3 10 0-5 3-10 0Z" class="cavity" />
            </g>
            <g v-else-if="d.id === 'STEM 3+'">
              <path d="M-42-4q42-10 84 0v7q-42 12-84 0Z" class="sensor" />
              <ellipse cy="-3" rx="31" ry="5" class="annotation" />
              <ellipse cy="-3" rx="12" ry="2.6" class="annotation" />
            </g>
            <g v-else-if="d.id === 'EDS'" transform="rotate(-37)">
              <path
                d="M0-7h12v14H0Z M12-13h46v26H12Z M39-13v26"
                class="sensor"
              />
            </g>
            <path
              v-else-if="d.id === 'CCD'"
              d="M-27-12h19v24h-19Zm19 3h9V9h-9Zm9 2 10 4v6L1 8Z"
              class="sensor"
            />
            <path v-else d="M-10-4h7v8h-7m13-8h7v8H3Z" class="sensor" />
          </g>
          <path v-if="d.id === 'ICD'" d="M374 116h47" class="annotation" />
          <path v-if="d.id === 'MD'" d="M374 141h47" class="annotation" />
          <path v-if="d.id === 'TLD'" d="M357 187h64" class="annotation" />
          <text :x="d.labelAt[0]" :y="d.labelAt[1]">
            {{ d.id === 'DBS' ? 'DBS · ABS / CBS' : d.id }}
          </text>
        </g>
        <path
          v-for="p in path"
          :key="p"
          :d="p"
          :class="[color, 'signal-path']"
          data-signal-path="true"
          marker-end="url(#detector-arrow)"
        />
        <path
          v-if="mixedSignal"
          :d="`M350 372Q375 314 357 251L357 ${detector.at[1] + 15}L${detector.at[0] + 8} ${detector.at[1]}`"
          class="se signal-path"
          data-signal-path="true"
          marker-end="url(#detector-arrow)"
        />
        <path d="M39 471h22m153 0h22m155 0h22" class="annotation" />
        <text x="68" y="477" class="small">入射束沿柱轴</text>
        <text x="243" y="477" class="small">信号箭头</text>
        <text x="420" y="477" class="small">柱内功能示意</text>
      </svg>
    </FigureDetail>
    <div class="signal-key" aria-label="信号图例">
      <span
        v-for="[css, label] in [
          ['se', 'SE'],
          ['bse', 'BSE'],
          ['ion', 'SI'],
          ['xray-ray', 'X 射线'],
          ['optical-ray', '光学 / 红外'],
        ]"
        :key="css"
        ><svg width="24" height="10" aria-hidden="true" class="signal-swatch">
          <path d="M1 5h22" :class="css" /></svg
        >{{ label }}</span
      >
    </div>
    <div class="detector-reading" aria-live="polite">
      <div>
        <span>{{ detector.group }}</span
        ><strong
          >{{ selected }} ·
          {{ mixedSignal ? 'SE 与 BSE 混合收集' : signal?.signal }}</strong
        >
        <p>{{ detector.hardware }}</p>
      </div>
      <dl>
        <div>
          <dt>优势</dt>
          <dd>{{ detector.advantage }}</dd>
        </div>
        <div>
          <dt>什么时候用</dt>
          <dd>{{ detector.use }}</dd>
        </div>
        <div>
          <dt>选用时留意</dt>
          <dd>{{ detector.limitation }}</dd>
        </div>
      </dl>
      <p class="op-note">
        {{ model }} 规格 · {{ availability }}。本机安装情况未知。{{
          compatibility
        }}
        <span v-if="decel">负样品偏压加速出射电子，使低能电子更趋向光轴。</span>
      </p>
    </div>
    <details class="plan-view">
      <summary>腔体俯视与本机 Stage Map 对照</summary>
      <svg
        viewBox="0 0 470 295"
        class="scientific-svg stage-map"
        role="img"
        aria-label="腔门与 ETD 相对，ICE 邻近离子柱，CCD 位于参考右上侧"
      >
        <path
          class="chamber"
          d="M70 86Q75 39 129 35H343q53 8 58 58v115q-7 48-56 49H125q-47-4-55-47Z"
        />
        <path
          class="shell"
          d="M73 101H56v97h17m325-101h16v105h-16M111 37l9-17h45l10 16"
        />
        <path class="cavity" d="M76 110H64v79h12Z" />
        <ellipse cx="233" cy="154" rx="100" ry="75" class="material" />
        <ellipse cx="233" cy="154" rx="86" ry="63" class="annotation" />
        <path d="M165 154h136m-68-50v100" class="guide-line" />
        <path d="M226 149h14v10h-14Z" class="cap-material" />
        <text x="180" y="187" class="small">承样台</text>
        <text x="249" y="144" class="small">装样区域</text>
        <text x="22" y="158" class="small">腔门</text>
        <g transform="translate(142 76) rotate(40)">
          <path d="M-22-12h41v24h-41Z M19-7h19V7H19Z" class="shell" />
          <path d="M33-7v14" class="annotation" />
        </g>
        <path d="M341 62h29v19h-29Zm29 4h13v11h-13Z" class="shell" />
        <path d="M357 134h35v27h-35Zm-5-1v28m4-27v27" class="shell" />
        <text x="104" y="68" class="strong">ICE</text>
        <text x="363" y="53" class="strong">CCD</text>
        <text x="347" y="189" class="strong">ETD</text>
        <path d="M125 261h211" class="annotation" />
        <text x="117" y="283" class="small">
          参考方位 · 以本机 Stage Location Overlay 核对
        </text>
      </svg>
    </details>
    <details class="plan-view">
      <summary>ABS / CBS 分区怎么选</summary>
      <div class="segment-box">
        <div>
          <label
            >分区形式
            <select v-model="insert">
              <option>ABS</option>
              <option>CBS</option>
            </select></label
          >
          <p>
            {{
              insert === 'ABS'
                ? '相对方位相减增强坡面方向性，求和往往抑制一阶方向差。'
                : '内外环采样不同极角；内环常偏强成分衬度，外环常增加地形权重。'
            }}
          </p>
          <p>各区可加、减或停用。</p>
          <button
            v-for="(s, i) in segments"
            :key="i"
            type="button"
            @click="toggle(i)"
          >
            区 {{ i + 1 }} {{ s === 1 ? '＋' : s === -1 ? '−' : '关' }}
          </button>
        </div>
        <svg
          viewBox="0 0 330 328"
          class="scientific-svg detector-segments"
          role="img"
          :aria-label="insert + ' 分区正视图'"
        >
          <path d="M18 148h44v28H18Z M268 146h50v32h-50Z" class="shell" />
          <circle cx="165" cy="162" r="111" class="shell" />
          <circle cx="165" cy="162" r="103" class="cavity" />
          <g v-if="insert === 'ABS'" transform="translate(165 162)">
            <path
              v-for="(s, i) in segments"
              :key="i"
              :class="'zone state-' + (s + 1)"
              d="M4-94A94 94 0 0 1 94-4H22A22 22 0 0 0 4-22Z"
              :transform="'rotate(' + 90 * i + ')'"
              stroke="var(--fib-ink)"
              stroke-width=".8"
            />
            <text
              v-for="(s, i) in segments"
              :key="'label-' + i"
              :x="[43, 43, -44, -44][i]"
              :y="[-39, 51, 51, -39][i]"
              text-anchor="middle"
              class="segment-label"
            >
              {{ i + 1 }} {{ s === 1 ? '＋' : s === -1 ? '−' : '○' }}
            </text>
          </g>
          <g v-else>
            <circle
              v-for="(s, i) in segments"
              :key="i"
              cx="165"
              cy="162"
              :r="30 + i * 19"
              fill="none"
              stroke-width="16"
              :class="'ring state-' + (s + 1)"
            />
            <text
              v-for="(s, i) in segments"
              :key="'label-' + i"
              :x="165 + 2 * (i % 2)"
              :y="137 - 19 * i"
              text-anchor="middle"
              class="segment-label"
            >
              {{ i + 1 }} {{ s === 1 ? '＋' : s === -1 ? '−' : '○' }}
            </text>
          </g>
          <circle cx="165" cy="162" r="15" class="cavity" />
          <path d="M165 154v16m-8-8h16M165 274v13h37" class="annotation" />
          <text x="205" y="294" class="small">分段二极管</text>
          <text x="138" y="311" class="small">中心通束孔</text>
          <text x="22" y="30" class="strong">
            {{ insert }} · {{ insert === 'ABS' ? '方位分区' : '同心分区' }}
          </text>
        </svg>
      </div>
    </details>
    <p class="plate-caption">
      柱内 ICD、MD
      与物镜通道按功能分层示意，图上距离与顺序无机械标定。可伸缩附件的安装和可用组合取决于本机。<a
        href="../references.html#manual-m"
        >Sequence M，图 3-14 与第 4 章</a
      >
    </p>
  </section>
</template>
