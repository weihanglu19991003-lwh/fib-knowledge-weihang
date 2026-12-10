<script setup lang="ts">
import { useId } from 'vue'
import ArrowHead from './figures/ArrowHead.vue'
const direction = useId()
defineProps<{ kind: 'patterns' | 'redeposition' | 'aperture' }>()

const patterns = [
  {
    label: 'Rectangle',
    purpose: '面内覆盖',
    surface: 'M86 113l59-40 161 21-56 41Z',
    extent: '覆盖面由图形边界确定',
  },
  {
    label: 'RCS',
    purpose: '清出观察空间',
    surface: 'M91 128l57-42 162 21-53 42Z',
    extent: '槽底与新暴露壁分开标注',
  },
  {
    label: 'CCS',
    purpose: '清理待观察截面',
    surface: 'M91 128l57-42 162 21-53 42Z',
    extent: '处理前沿向保留面推进',
  },
]
const escape = [
  'M118 177Q104 126 72 111',
  'M118 177Q115 115 126 81',
  'M118 177Q146 120 187 95',
  'M118 177Q160 148 188 147',
]
const redeposit = [
  'M316 229Q287 177 278 150',
  'M316 229Q327 155 358 166',
  'M316 229Q350 186 365 196',
  'M316 229Q341 211 363 215',
]
</script>

<template>
  <figure class="knowledge-plate milling-figure" :data-milling="kind">
    <div v-if="kind === 'patterns'" class="beam-panels technical-panels">
      <svg
        v-for="(p, i) in patterns"
        :key="p.label"
        viewBox="0 0 350 265"
        class="scientific-svg"
        role="img"
        :aria-label="p.label + ' · ' + p.purpose"
      >
        <defs><ArrowHead :id="direction + i" :size="10" /></defs>
        <text x="20" y="30" class="strong">{{ p.label }}</text>
        <text x="20" y="51" class="small">{{ p.purpose }}</text>
        <path d="M30 130l98-66 198 31-90 73Z" class="cavity" />
        <path d="M30 130l206 38v46L30 178Z" class="material" />
        <path d="M236 168l90-73v46l-90 73Z" class="shell" />
        <path
          :d="p.surface"
          :class="i === 0 ? 'pattern-cover' : 'pattern-floor'"
        />
        <g v-if="i">
          <path d="M91 128l-3-17 57-38 3 13Z" class="section-wall" />
          <path d="M148 86l-3-13 161 21 4 13Z" class="section-wall" />
          <path d="M91 128l166 21-4-7-165-31Z" class="pattern-floor" />
        </g>
        <g v-if="i === 0">
          <path
            v-for="n in 5"
            :key="n"
            :d="'M' + (86 + n * 9) + ' ' + (113 - n * 6) + 'l163 22'"
            class="ion fine"
          />
          <path d="M180 116l30 4" class="ion" :marker-end="'url(#' + direction + i + ')'" />
        </g>
        <g v-else-if="i === 1">
          <path d="M112 125l33-24 138 19-35 23Z" class="machining-zone" />
          <path d="M219 60v58" class="ion beam" :marker-end="'url(#' + direction + i + ')'" />
          <path
            d="M150 153q-9-28-27-32M159 155q1-42 18-52"
            class="bse dashed"
          />
        </g>
        <g v-else>
          <path d="M147 89l162 21-10 8-162-21Z" class="machining-zone" />
          <path
            d="M125 105l163 21m-174-14 164 21m-175-13 165 21"
            class="guide-line"
          />
          <path d="M191 135l42-29" class="ion beam" :marker-end="'url(#' + direction + i + ')'" />
          <path d="M149 80l152 19" class="sem fine" />
        </g>
        <text x="20" y="245" class="small">{{ p.extent }}</text>
      </svg>
    </div>
    <svg
      v-else-if="kind === 'redeposition'"
      viewBox="0 0 490 333"
      class="scientific-svg"
      role="img"
      aria-label="敞开槽中的射流逸出和深槽内的回沉积"
    >
      <defs>
        <ArrowHead :id="direction + '-escape'" :size="10" />
        <pattern
          id="section-hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 6l6-6" stroke="var(--fib-ink)" stroke-opacity=".18" />
        </pattern>
      </defs>
      <text x="22" y="31" class="strong">槽宽决定多少溅射物能飞出</text>
      <text x="53" y="60" class="small">敞开槽</text>
      <text x="300" y="60" class="small">高深宽比槽</text>
      <path
        d="M23 135h40v46h131v-46h84v98h85v-98h100v133H23Z"
        class="material"
      />
      <path
        d="M23 135l29-19h40l-29 19Zm171 0 29-19h84l-29 19Zm169 0 29-19h71v19Z"
        class="cavity"
      />
      <path
        d="M63 181l29-19h101v19H63Zm215 52 29-19h55v19Z"
        class="pattern-floor"
      />
      <path
        d="M63 135l29-19v46l-29 19Zm215 0 29-19v98l-29 19Z"
        fill="url(#section-hatch)"
        stroke="var(--fib-ink)"
        stroke-width=".65"
      />
      <path
        v-for="beam in ['M118 94v83', 'M316 93v136']"
        :key="beam"
        :d="beam"
        class="ion beam"
        :marker-end="'url(#' + direction + '-escape)'"
      />
      <path
        v-for="trajectory in escape"
        :key="trajectory"
        :d="trajectory"
        class="bse fine"
        :marker-end="'url(#' + direction + '-escape)'"
      />
      <path
        v-for="trajectory in redeposit"
        :key="trajectory"
        :d="trajectory"
        class="bse fine"
        :marker-end="'url(#' + direction + '-escape)'"
      />
      <path d="M363 164q-10 10-12 24t12 38Z" class="damage-fill" />
      <path d="M368 199h38" class="annotation" />
      <text x="400" y="220" class="small">回填层</text>
      <path
        d="M76 193h105m-105-4v8m105-8v8M372 138v93m-4-93h8m-8 93h8"
        class="annotation"
      />
      <text x="22" y="304" class="small">
        橙 · 入射离子　蓝紫 · 逸出或被侧壁截留的溅射物
      </text>
    </svg>
    <div v-else class="beam-panels">
      <svg
        v-for="(label, i) in ['小孔径 · 近轴照明', '大孔径 · 边缘光线参与']"
        :key="label"
        viewBox="0 0 350 322"
        class="scientific-svg"
        role="img"
        :aria-label="label"
      >
        <text x="19" y="30" class="strong">{{ label }}</text>
        <path d="M128 49h94v194h-94Z" class="cavity" />
        <path
          d="M118 49h12v187l-10 13H97v-16l21-18Zm114 0h-12v187l10 13h23v-16l-21-18Z"
          class="shell"
        />
        <path d="M158 55h34l-11 14h-12Z" class="cap-material" />
        <path
          :d="
            i
              ? 'M106 114h37v10h-37m101-10h37v10h-37'
              : 'M106 114h59v10h-59m79-10h59v10h-59'
          "
          class="section-wall"
        />
        <path d="M102 188h48l-8 16h-40Zm146 0h-48l8 16h40Z" class="shell" />
        <path d="M141 196q33-14 68 0M142 204q32-12 66 0" class="sem field" />
        <path d="M175 68v207" class="guide-line" />
        <path
          v-for="side in [-1, 1]"
          :key="side"
          :d="
            'M175 70Q' +
            (175 + side * 14) +
            ' 95 ' +
            (175 + side * (i ? 29 : 8)) +
            ' 124L' +
            (175 + side * (i ? 24 : 7)) +
            ' 192L' +
            (175 + side * (i ? -8 : 0)) +
            ' 265'
          "
          class="sem beam"
        />
        <path
          v-if="i"
          d="M175 70q-14 36-10 100l10 95 10-95q4-64-10-100"
          class="sem fine"
        />
        <path d="M129 267h92v11h-92Z" class="material" />
        <path d="M245 121h38m-44 81h44M228 268h38" class="annotation" />
        <text x="268" y="113" class="small">光阑</text>
        <text x="268" y="194" class="small">物镜极靴</text>
        <text x="256" y="261" class="small">样品面</text>
        <text x="20" y="304" class="small">
          {{
            i
              ? '边缘轨迹提前聚焦，样品面出现展宽。'
              : '通过角度较窄，以近轴光线为主。'
          }}
        </text>
      </svg>
    </div>
    <figcaption>
      {{
        kind === 'patterns'
          ? 'Rectangle 以指定区域为边界。RCS 形成可观察的槽和侧壁。CCS 让橙色前沿逐步靠近蓝色保留面。视图示意工艺差别，点序需按软件和 Pattern 核实。'
          : kind === 'redeposition'
            ? '深槽中更多斜向轨迹被槽壁截留。开逸出空间或移动加工前沿能改变回填位置。'
            : '通过光阑的会聚角与透镜像差共同决定探针。图中以近轴和边缘光线示意球差，比较时保持样品面固定。'
      }}
    </figcaption>
  </figure>
</template>
