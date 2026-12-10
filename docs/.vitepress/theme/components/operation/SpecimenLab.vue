<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { flatten } from '../../lib/design'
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
      ['margin', '粗加工余量 (µm)', 0, 5],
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
)
const phase = ref('精加工')
const solidId = useId()
const shape = computed(() => {
  if (error.value) return { message: error.value }
  try {
    if (isP) {
      const p = pillar(v.d, v.out, v.h, v.angle, v.damage)
      if (v.d / 2 + v.margin >= v.out / 2) throw Error('粗加工余量超出外圈')
      return { p }
    }
    const { d, outer, top, floor, outline, hole } = bridgeGeometry(v, cup)
    const scale = Math.min(
      250 / (2 * outer + 2 * v.margin),
      (cup ? 190 : 119) / (floor - top + 2 * v.margin),
      65 / v.h,
    )
    return {
      d,
      outer,
      top,
      floor,
      outline,
      hole,
      compound: outline + ' ' + hole,
      scale,
      cy: (cup ? 143 : 100) - (scale * (floor + top)) / 2,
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
        viewBox="0 0 360 185"
        class="scientific-svg"
        role="img"
        aria-label="环形加工俯视与微柱剖面"
      >
        <text x="15" y="22">俯视 · 环形路径</text>
        <circle cx="85" cy="99" r="61" class="material" />
        <circle
          v-for="offset in [0, 0.33, 0.66, 1]"
          cx="85"
          cy="99"
          :r="
            61 *
            (offset +
              ((1 - offset) *
                (v.d +
                  2 *
                    (phase === '粗加工'
                      ? v.margin
                      : phase === '过渡加工'
                        ? v.margin / 2
                        : 0))) /
                v.out)
          "
          class="ion dashed"
        />
        <circle cx="85" cy="99" :r="(61 * v.d) / v.out" class="column-body" />
        <text x="182" y="22">截面 · 顶径 / 底径</text>
        <g
          :transform="
            'translate(257 57) scale(' + Math.min(92 / v.h, 110 / v.out) + ')'
          "
        >
          <path
            :d="
              'M' +
              -v.d / 2 +
              ' 0H' +
              v.d / 2 +
              'L' +
              shape.p.bottom +
              ' ' +
              v.h +
              'H' +
              -shape.p.bottom +
              'Z'
            "
            class="material"
          />
        </g>
        <text x="180" y="171" class="small">
          {{ f(v.d) }} / {{ f(2 * shape.p.bottom) }} µm
        </text>
      </svg>
      <p>
        截面积 {{ f(shape.p.area) }} µm²，长径比
        {{ f(shape.p.aspect) }}，理想去除 {{ f(shape.p.volume) }} µm³，开束
        {{ f((1000 * shape.p.volume) / (v.pa * v.k)) }} s。顶部假设受损占比
        {{ f(100 * shape.p.damage) }}%。方格近似每遍剂量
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
          <text x="14" y="23">{{ view }} · {{ phase }}</text>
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
              :d="shape.compound"
              fill="none"
              :stroke="phase === '精加工' ? 'var(--fib-se)' : 'var(--fib-ion)'"
              :stroke-width="
                phase === '精加工'
                  ? 0.045
                  : phase === '过渡加工'
                    ? v.margin
                    : v.margin * 2
              "
              opacity=".65"
            />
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
          <g v-if="cup && view === '正视'" :transform="'translate(170 ' + (shape.cy! + shape.top! * shape.scale!) + ')'">
            <defs><ArrowHead :id="solidId + '-load'" :size="6" /></defs>
            <rect
              :x="-shape.outer! * shape.scale!"
              y="-24"
              :width="2 * shape.outer! * shape.scale!"
              height="10"
              rx="2"
              class="column-body"
            />
            <path
              v-for="side in [-1, 1]"
              :key="side"
              :d="`M${side * (shape.d.half + v.arm / 2) * shape.scale!} -12v10`"
              class="ptp-arrow" :marker-end="'url(#' + solidId + '-load)'"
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
            <text x="170" :y="cup ? 263 : 37" text-anchor="middle" class="small">
              {{ cup ? '标距 ' : '' }}L {{ f(v.l) }} µm
            </text>
            <path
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
      </div>
      <p>
        标距宽 {{ f(v.w) }} µm，夹持宽 {{ f(v.g) }} µm，圆角 R
        {{ f(v.r) }} µm。<span v-if="cup"
          >加载臂内跨 {{ f(shape.d.full) }} µm，支撑脚宽
          {{ f(v.foot) }} µm，右侧驻留倍率
          {{ v.relativeDose }}，桥中段以下至底座净高
          {{ f(v.cavity - v.w / 2) }} µm。</span
        >标距截面积 {{ f(v.w * v.h) }} µm²，试样桥全长
        {{ f(shape.d.full) }} µm。图中着色轮廓表示本阶段余量带。{{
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
