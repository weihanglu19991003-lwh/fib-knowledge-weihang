<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { flatten, phaseBand } from '../../lib/design'
import { bridgeGeometry, pillar } from '../../lib/specimens'
import { numberText as f } from '../../lib/operations'
import ArrowHead from '../figures/ArrowHead.vue'
import DesignExport from './DesignExport.vue'
import GaugeDose from './GaugeDose.vue'
import Inputs from './Inputs.vue'
import { useInputs, type Field } from './useInputs'
const props = defineProps<{ kind: 'pillar' | 'dog' | 'ptp' }>()
const isP = props.kind === 'pillar',
  cup = props.kind === 'ptp'
const fields: Field[] = isP
  ? [
      ['d', '柱顶直径 (µm)', 0.05, 50],
      ['out', '外圈直径 (µm)', 0.1, 100],
      ['h', '柱高 (µm)', 0.05, 100],
      ['angle', '侧壁角 (°)', -10, 10],
      ['damage', '假设损伤层 (µm)', 0, 5],
      ['k', '材料有效 K (µm³/nC)', 0.001, 10],
      ['pa', '电流 (pA)', 1, 1e5],
      ['margin', '粗加工余量 (µm)', 0.001, 5],
      ['pitch', '轨迹点距 (nm)', 1, 500],
      ['dwell', '驻留 (µs)', 0.01, 1000],
    ]
  : [
      ['l', '标距长度 (µm)', 0.1, 30],
      ['w', '标距宽度 (µm)', 0.1, 10],
      ['g', '夹持宽 (µm)', 0.2, 25],
      ['end', '夹持长 (µm)', 0.1, 15],
      ['r', '过渡圆角 (µm)', 0.02, 3],
      ['h', '厚度 (µm)', 0.05, 20],
      ['margin', '粗加工余量 (µm)', 0.01, 3],
      ...(cup
        ? ([
            ['arm', '臂宽 (µm)', 0.2, 10],
            ['rise', '加载臂高度 (µm)', 2, 40],
            ['cavity', '桥中心至底座内缘 (µm)', 1, 40],
            ['base', '镂空下方厚度 (µm)', 0.3, 10],
            ['foot', '支撑脚宽 (µm)', 0.2, 30],
            ['post', '支撑脚高 (µm)', 0.2, 10],
            ['relativeDose', '界面右侧驻留倍率', 0.05, 20],
            ['interface', '界面横向位置 (%)', 0, 100],
          ] as Field[])
        : []),
    ]
const {
  operation,
  linked,
  toggle,
  values: v,
  error,
  set,
} = useInputs(
  fields,
  isP
    ? [2, 8, 6, 1, 0.03, 0.27, 500, 0.2, 10, 1]
    : cup
      ? [
          1.2, 0.55, 2, 1.65, 0.34, 1, 0.25, 2.4, 2.85, 2.35, 1.3, 3.45, 1.45,
          1, 50,
        ]
      : [4, 1, 3, 1, 0.3, 1, 0.25],
  { pa: 'current', k: 'k', dwell: 'dwell', pitch: 'pitch' },
  ['k'],
)
const phase = ref('精加工')
const solidId = useId()
const shape = computed(() => {
  if (error.value) return { message: error.value }
  try {
    if (isP) {
      const p = pillar(v.d, v.out, v.h, v.angle, v.damage)
      const keep = Math.max(p.bottom, v.d / 2)
      if (keep + v.margin >= v.out / 2) throw Error('粗加工余量超出外圈')
      const offsets = phaseBand(phase.value, v.margin)
      const lo = keep + offsets.lo,
        hi = Math.min(keep + offsets.hi, v.out / 2)
      const scale = Math.min(136 / v.out, 100 / v.h)
      return {
        p,
        keep,
        lo,
        hi,
        scale,
        topRadius: (scale * v.d) / 2,
        bottomRadius: scale * p.bottom,
        topY: 149 - v.h * scale,
      }
    }
    const { d, outer, top, floor, outline, hole } = bridgeGeometry(v, cup)
    const scale = Math.min(
      250 / (2 * outer + 2 * v.margin),
      (cup ? 174 : 119) / (floor - top + 2 * v.margin),
      65 / v.h,
    )
    return {
      d,
      outer,
      top,
      floor,
      outline,
      hole,
      sectionScale: Math.min(154 / v.w, (cup ? 112 : 76) / v.h),
      compound: outline + ' ' + hole,
      scale,
      cy: (cup ? 148 : 100) - (scale * (floor + top)) / 2,
    }
  } catch (e) {
    return { message: (e as Error).message }
  }
})
const relief = computed(() => {
  const s = shape.value
  if (!s.d) return []
  const paths = s.hole ? [s.outline!, s.hole] : [s.outline!]
  const dx = 0.65 * v.h,
    dy = 0.55 * v.h
  return paths.map((path, j) => {
    const outline = flatten(path)
    return outline
      .slice(1)
      .flatMap((q, i) => {
        const p = outline[i]
        const facing = (q.x - p.x) * dy - (q.y - p.y) * dx
        if (j ? facing <= 0 : facing >= 0) return []
        return [
          'M' +
            p.x +
            ' ' +
            p.y +
            'L' +
            q.x +
            ' ' +
            q.y +
            'l' +
            dx +
            ' ' +
            dy +
            'L' +
            (p.x + dx) +
            ' ' +
            (p.y + dy) +
            'Z',
        ]
      })
      .join(' ')
  })
})
</script>
<template>
  <section class="op-box">
    <div class="op-title">
      {{ isP ? '环形微柱' : cup ? '一体式杯形 PTP' : 'Dog-bone' }} · 参数化设计
    </div>
    <button type="button" :aria-pressed="linked" @click="toggle">
      {{ linked ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <Inputs :fields="fields" :values="v" @change="set" />
    <div class="op-actions">
      <button
        v-for="s in ['粗加工', '过渡加工', '精加工']"
        :aria-pressed="phase === s"
        @click="phase = s"
      >
        {{ s }}
      </button>
    </div>
    <p v-if="shape.message" role="status">{{ shape.message }}</p>
    <template v-else-if="shape.p">
      <svg
        viewBox="0 0 360 218"
        class="scientific-svg"
        role="img"
        aria-label="环形加工俯视与微柱剖面"
      >
        <text x="15" y="23" class="panel-title">俯视 · {{ phase }}带</text>
        <text x="191" y="23" class="panel-title">轴剖面 · 目标轮廓</text>
        <g transform="translate(87 105)">
          <circle r="64" class="column-body" />
          <circle :r="(128 * shape.keep) / v.out" class="material" />
          <circle
            :r="(64 * v.d) / v.out"
            fill="var(--fib-shell)"
            stroke="var(--fib-ink)"
            stroke-width=".9"
          />
          <circle
            :r="(64 * (shape.lo + shape.hi)) / v.out"
            :stroke-width="(128 * (shape.hi - shape.lo)) / v.out"
            stroke="var(--fib-ion)"
            fill="none"
            opacity=".84"
            data-band="phase"
          />
          <path d="M-72 0H72M0 -70V70" class="guide-line" />
          <path d="M-64 71v9m0-4h128m0-5v9" class="dimension fine" />
        </g>
        <text x="87" y="202" text-anchor="middle">外径 {{ f(v.out) }} µm</text>
        <g transform="translate(264 0)">
          <path
            :d="`M${(-shape.scale * v.out) / 2} 149H${-shape.bottomRadius}L${-shape.topRadius} ${shape.topY}H${shape.topRadius}L${shape.bottomRadius} 149H${(shape.scale * v.out) / 2}v18H${(-shape.scale * v.out) / 2}Z`"
            class="material"
          />
          <path
            v-for="side in [-1, 1]"
            :key="side"
            :d="`M${side * shape.lo * shape.scale} ${shape.topY}h${side * (shape.hi - shape.lo) * shape.scale}V149H${side * shape.lo * shape.scale}Z`"
            fill="var(--fib-ion)"
            opacity=".38"
          />
          <path :d="`M0 ${shape.topY - 4}V172`" class="guide-line" />
          <path
            :d="`M${-shape.topRadius} ${shape.topY - 14}v9m0-4h${2 * shape.topRadius}m0-5v9M${-shape.bottomRadius} 175v9m0-4h${2 * shape.bottomRadius}m0-5v9`"
            class="dimension fine"
          />
          <text y="202" text-anchor="middle">
            底径 {{ f(2 * shape.p.bottom) }} µm
          </text>
        </g>
      </svg>
      <p class="op-note">
        橙色为本阶段允许点中心进入的环带，半径 {{ f(shape.lo) }} 至
        {{ f(shape.hi) }}
        µm。按顶、底较大半径保护整根柱。右图把同一环带沿轴向投影，实际去除深度取决于剂量。下方可查逐点轨迹。
      </p>
      <p>
        截面积 {{ f(shape.p.area) }} µm²，长径比
        {{ f(shape.p.aspect) }}。从实心坯到目标圆台需去除
        {{ f(shape.p.volume) }} µm³，按给定 K 估算全体积开束
        {{
          Number.isFinite(v.k)
            ? f((1000 * shape.p.volume) / (v.pa * v.k)) + ' s'
            : '时间需先标定 K'
        }}。顶部假设受损占比 {{ f(100 * shape.p.damage) }}%。方格近似每遍剂量
        {{ f((v.pa * v.dwell * 1e-6) / (v.pitch * v.pitch * 1e-6) / 1000) }}
        nC/µm²。
      </p></template
    >
    <template v-else-if="shape.d"
      ><div class="op-views">
        <svg
          v-for="view in ['正视', '轴测', '侧视']"
          :key="view"
          :viewBox="cup ? '0 0 360 289' : '0 0 360 201'"
          class="scientific-svg"
          role="img"
          :aria-label="view + '几何'"
        >
          <text x="14" y="23">{{ view }} · 目标</text>
          <g
            v-if="view === '侧视'"
            :transform="
              'translate(142 ' + shape.cy + ') scale(' + shape.scale + ')'
            "
          >
            <rect
              x="0"
              :y="shape.top"
              :width="v.h"
              :height="shape.floor! - shape.top!"
              class="material"
            />
            <path
              :d="'M0 ' + -v.g / 2 + 'h' + v.h + 'm0 ' + v.g + 'h' + -v.h"
              class="guide-line"
            />
          </g>
          <g
            v-else
            :transform="
              'translate(170 ' +
              shape.cy +
              ') ' +
              (view === '轴测' ? 'matrix(.87 -.2 .26 .85 0 0) ' : '') +
              'scale(' +
              shape.scale +
              ')'
            "
          >
            <clipPath v-if="cup" :id="solidId + view">
              <path :d="shape.compound" clip-rule="evenodd" />
            </clipPath>
            <g v-if="view === '轴测'">
              <g
                :transform="'translate(' + v.h * 0.65 + ' ' + v.h * 0.55 + ')'"
              >
                <path
                  :d="shape.compound"
                  fill-rule="evenodd"
                  class="material"
                />
              </g>
              <path
                v-for="(side, i) in relief"
                :key="i"
                :d="side"
                class="specimen-side"
              />
            </g>
            <path :d="shape.compound" fill-rule="evenodd" class="material" />
            <path
              v-if="cup"
              :d="
                'M' +
                shape.outer! * (v.interface / 50 - 1) +
                ' ' +
                shape.top +
                'V' +
                shape.floor
              "
              class="guide-line"
              :clip-path="'url(#' + solidId + view + ')'"
            />
          </g>
          <g
            v-if="cup && view === '正视'"
            :transform="
              'translate(170 ' + (shape.cy! + shape.top! * shape.scale!) + ')'
            "
          >
            <defs><ArrowHead :id="solidId + '-load'" :size="9" /></defs>
            <rect
              :x="-shape.outer! * shape.scale!"
              y="-32"
              :width="2 * shape.outer! * shape.scale!"
              height="9"
              rx="2"
              class="column-body"
            />
            <path
              v-for="side in [-1, 1]"
              :key="side"
              :d="`M${side * (shape.d.half + v.arm / 2) * shape.scale!} -20v18`"
              class="ptp-arrow"
              :marker-end="'url(#' + solidId + '-load)'"
            />
          </g>
          <g v-if="view === '正视'">
            <path
              :d="
                'M' +
                (170 - (v.l * shape.scale!) / 2) +
                (cup ? ' 239v9m0-4h' : ' 39v9m0-4h') +
                v.l * shape.scale! +
                'm0-5v9'
              "
              class="dimension fine"
            />
            <text
              x="170"
              :y="cup ? 263 : 37"
              text-anchor="middle"
              class="small"
            >
              {{ cup ? '标距 ' : '' }}L {{ f(v.l) }} µm
            </text>
            <path
              v-if="!cup"
              :d="
                'M173 ' +
                (shape.cy! - (v.w * shape.scale!) / 2) +
                'h7m-3 0v' +
                v.w * shape.scale! +
                'm-4 0h7'
              "
              class="dimension fine"
            />
          </g>
          <g v-if="view === '侧视'">
            <path
              :d="
                'M142 ' +
                (cup ? 240 : 157) +
                'v9m0-4h' +
                v.h * shape.scale! +
                'm0-5v9'
              "
              class="dimension fine"
            />
          </g>
          <text x="14" :y="cup ? 281 : 187" class="small">
            {{
              view === '侧视'
                ? '面外厚度 ' + f(v.h) + ' µm'
                : cup
                  ? '双加载臂 · 中央拉伸桥 · 闭合镂空 · 支撑脚'
                  : '圆角夹持过渡 · 对称标距段'
            }}
          </text>
        </svg>
        <svg
          class="scientific-svg"
          role="img"
          aria-label="标距中点横截面"
          :viewBox="cup ? '0 0 360 289' : '0 0 360 201'"
        >
          <text x="14" y="23">标距中点 · 垂直于拉伸轴</text>
          <defs>
            <pattern
              :id="solidId + '-section'"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M-1 1L1 -1M0 7L7 0M6 8L8 6"
                stroke="var(--fib-sem)"
                stroke-width=".65"
              />
            </pattern>
          </defs>
          <g :transform="'translate(166 ' + (cup ? 144 : 99) + ')'">
            <g
              :transform="
                'translate(' +
                (-v.w * shape.sectionScale!) / 2 +
                ' ' +
                (-v.h * shape.sectionScale!) / 2 +
                ')'
              "
            >
              <rect
                :width="v.w * shape.sectionScale!"
                :height="v.h * shape.sectionScale!"
                class="material"
              />
              <rect
                :width="v.w * shape.sectionScale!"
                :height="v.h * shape.sectionScale!"
                :fill="'url(#' + solidId + '-section)'"
              />
              <path
                :d="'M0 -16v9m0-4h' + v.w * shape.sectionScale! + 'm0-5v9'"
                class="dimension fine"
              />
              <path
                :d="
                  'M' +
                  (v.w * shape.sectionScale! + 8) +
                  ' 0h9m-4 0v' +
                  v.h * shape.sectionScale! +
                  'm-5 0h9'
                "
                class="dimension fine"
              />
            </g>
            <text
              text-anchor="middle"
              :y="(-v.h * shape.sectionScale!) / 2 - 19"
            >
              宽 {{ f(v.w) }} µm
            </text>
            <text :x="(v.w * shape.sectionScale!) / 2 + 21" y="4" class="small">
              厚 {{ f(v.h) }} µm
            </text>
          </g>
          <text x="14" :y="cup ? 281 : 187" class="small">
            独立比例 · 名义承载面积 {{ f(v.w * v.h) }} µm²
          </text>
        </svg>
      </div>
      <p>
        标距宽 {{ f(v.w) }} µm，夹持宽 {{ f(v.g) }} µm，圆角 R
        {{ f(v.r) }} µm。<span v-if="cup"
          >加载臂内跨 {{ f(shape.d.full) }} µm，支撑脚宽
          {{ f(v.foot) }} µm，右侧驻留倍率
          {{ v.relativeDose }}，桥中段以下至底座净高
          {{ f(v.cavity - v.w / 2) }} µm。</span
        >标距截面积 {{ f(v.w * v.h) }} µm²，试样桥全长
        {{ f(shape.d.full) }}
        µm。正视、轴测和侧视显示目标轮廓，横截面用于核算标距面积，下方掩膜显示本阶段去除区。{{
          cup
            ? '虚线指示界面；臂的弯曲、桥的应变与压头载荷之间需有限元与位移标定。'
            : '肩部采用相切的四分之一圆弧。侧视显示厚度投影。'
        }}
      </p>
      <GaugeDose
        v-if="!cup"
        :length="v.l"
        :width="v.w"
        :grip="v.g"
        :end="v.end"
        :radius="v.r"
        :margin="v.margin"
        :phase="phase"
    /></template>
    <DesignExport
      v-if="!shape.message"
      :operation="operation"
      :kind="kind"
      :v="v"
      :phase="phase"
    />
  </section>
</template>
