<script setup lang="ts">
defineProps<{ kind: string }>()
const detectors = [
  ['ETD', '侧向收集', 'SE', 'se'],
  ['TLD', '柱内通道', 'SE / BSE', 'sem'],
  ['DBS', '可伸缩分段面', 'BSE', 'bse'],
  ['ICE', '腔内收集', 'SI / SE', 'ion'],
  ['ICD', '柱内收集', 'SE / BSE', 'se'],
  ['MD', '柱内收集', 'BSE', 'bse'],
  ['ABS / CBS', '西湖 UX 配置', 'BSE', 'bse'],
  ['STEM 3+', '薄样下方', 'BF / DF / HAADF', 'sem'],
]
const workflow = [
  '定位与保护层',
  '开槽与预减薄',
  '释放与转移',
  '上网与交替减薄',
  '低能清理与检查',
]
</script>
<template>
  <div class="op-views">
    <template v-if="kind === 'columns'"
      ><svg
        viewBox="0 0 360 270"
        class="scientific-svg"
        role="img"
        aria-label="双束柱与共心点的结构剖视"
      >
        <text x="16" y="23" class="panel-title">两束在样品表面相交</text>
        <g
          v-for="(a, i) in [0, -52]"
          :transform="'translate(151 194) rotate(' + a + ')'"
        >
          <path
            d="M-22-149h44v45l-6 12v39l-10 27H-6l-10-27v-39l-6-12Z"
            class="column-body"
          />
          <path d="M-13-138h26l-11 15H-2Z" class="cap-material" />
          <path
            d="M-21-100h15v6h-15m42-6H6v6h15M-15-63h10v5h-10m30-5H5v5h10"
            class="material"
          />
          <path
            d="M-3-122L-8-98l6 38L0 0 2-60l6-38-5-24Z"
            :class="i ? 'ion' : 'sem'"
          />
        </g>
        <path
          d="M89 196l75-17 56 15-78 19Z M89 196v11l53 17 78-18v-12l-78 19Z"
          class="material"
        />
        <path d="M151 194v-29a29 29 0 0 0-23 11" class="dimension" />
        <text x="111" y="158" class="small">52°</text>
        <circle cx="151" cy="194" r="4" class="coincidence" />
        <path d="M174 71h29M184 107h19M161 198l54 24h34" class="guide-line" />
        <text x="208" y="75">电子源 / 聚光镜</text>
        <text x="208" y="112">物镜与孔径</text>
        <text x="251" y="226">共心点</text>
        <text x="15" y="253" class="small">
          蓝 · SEM 光轴　橙 · 离子光轴　灰蓝 · 样品台
        </text>
      </svg>
      <svg
        viewBox="0 0 360 270"
        class="scientific-svg"
        role="img"
        aria-label="真空腔、双束入口、气体针和样品台"
      >
        <text x="16" y="23" class="panel-title">样品周围的工作空间</text>
        <path
          d="M38 126Q40 83 82 66l32-14h107q43 4 66 46l13 35v54q-7 29-36 37H97q-43-7-59-49Z"
          class="column-body"
        />
        <path
          d="M50 126q8-35 33-48l34-14h102q35 4 54 41l15 32v46q-4 23-27 29H99q-33-6-49-41Z"
          fill="var(--fib-paper)"
          stroke="var(--fib-line)"
        />
        <path
          d="M139 56h25v27l-7 21h-11l-7-21Z M62 85l13-15 28 23 12 21-6 7-24-11Z"
          class="material"
        />
        <path d="M151 104v42" class="sem" />
        <path d="M108 114l43 32" class="ion" />
        <path
          d="M115 150l44-11 36 10-46 12Z M115 150v9l34 11 46-12v-9l-46 12Z"
          class="material"
        />
        <path
          d="M136 167v13l20 8 16-7v-15 M119 188l35 10 30-9v13l-30 8-35-10Z"
          class="column-body"
        />
        <path d="M258 92l-51 28-29 18 3 2 32-14 51-25Z" class="cap-material" />
        <path d="M250 161h40v12h-40l-11-6Z" class="column-body" />
        <path d="M155 146q40-15 85 20" class="se" />
        <path d="M236 106l40-33h22M256 170l27 23h15" class="guide-line" />
        <text x="273" y="66" class="small">GIS 气体针</text>
        <text x="284" y="210" class="small">腔内探测</text>
        <text x="15" y="252" class="small">
          承样台位于双束交会区下方，附件位置为示意。
        </text>
      </svg></template
    ><svg
      v-else-if="kind === 'detectors'"
      v-for="(d, i) in detectors"
      viewBox="0 0 260 168"
      class="scientific-svg"
      role="img"
      :aria-label="d[0] + ' 收集路径'"
    >
      <text x="12" y="23" class="panel-title">{{ d[0] }} · {{ d[1] }}</text>
      <path
        v-if="i !== 7"
        d="M40 120l72-17 57 15-72 19Z M40 120v10l57 18 72-19v-11l-72 19Z"
        class="material"
      />
      <path v-else d="M77 90l56-12 29 9-55 13Z" class="material" />
      <path d="M102 39h32l-7 29h-18Z" class="column-body" />
      <path :d="i === 7 ? 'M118 44v46' : 'M118 44v68'" class="sem" />
      <g v-if="i === 0 || i === 3" transform="translate(176 67) rotate(-18)">
        <path d="M0-9h14v18H0Z M14-6h28V6H14Z" class="column-body" />
        <path d="M-5-13v26m3-26v26" class="instrument" />
      </g>
      <path
        v-else-if="i === 1"
        d="M107 41h7v10h-7m15-10h7v10h-7"
        class="cap-material"
      />
      <g v-else-if="i === 4 || i === 5">
        <path d="M103 35h30v15l-5 11H108l-5-11Z" class="column-body" />
        <path
          :d="
            i === 4
              ? 'M104 45h9v5h-9m19-5h9v5h-9'
              : 'M103 36h10v5h-10m20-5h10v5h-10'
          "
          class="cap-material"
        />
      </g>
      <g v-else-if="i === 7">
        <path d="M72 134q46-16 93 0v6q-47 15-93 0Z" class="column-body" />
        <ellipse cx="118" cy="134" rx="27" ry="6" class="cap-material" />
        <ellipse cx="118" cy="134" rx="7" ry="2" class="material" />
      </g>
      <path
        v-else
        d="M86 78q32-13 64 0l-6 7q-25-10-51 0Z"
        class="cap-material"
      />
      <path
        v-for="j in [0, 1, 2]"
        :d="
          i === 7
            ? 'M118 90L' + (96 + j * 22) + ' 134'
            : i === 4 || i === 5
              ? 'M118 111Q' +
                (91 + j * 22) +
                ' 84 118 62L' +
                (108 + j * 11) +
                ' ' +
                (i === 4 ? 48 : 39)
              : i === 0 || i === 3
                ? 'M118 111Q' +
                  (137 + 12 * j) +
                  ' ' +
                  (85 - 12 * j) +
                  ' 173 ' +
                  (67 + 3 * j)
                : 'M118 111Q' +
                  (79 + 20 * j) +
                  ' 87 ' +
                  (i === 1 ? 109 + 8 * j : 91 + 24 * j) +
                  ' ' +
                  (i === 1 ? 48 : 80)
        "
        :class="d[3]"
      />
      <text x="12" y="160" class="small">
        {{ d[2] }} · {{ i === 7 ? '透射信号分区' : '定性轨迹，场与偏压影响收集' }}
      </text>
    </svg>
    <svg
      v-else-if="kind === 'curtains'"
      viewBox="0 0 360 214"
      class="scientific-svg"
      role="img"
      aria-label="异相遮蔽导致截面纵向帘幕"
    >
      <text x="15" y="22" class="panel-title">颗粒之后的去除深度不同</text>
      <path
        d="M44 85l68-36 137 29-66 38Z M44 85l139 31v68L44 148Z M183 116l66-38v70l-66 36Z"
        class="material"
      />
      <path d="M58 82l60-29 110 23-58 31Z" class="cap-material" />
      <g v-for="i in [0, 1, 2, 3, 4, 5]">
        <path
          :d="'M' + (62 + 19 * i) + ' ' + (91 + 4 * i) + 'q5 16 -1 29t1 30'"
          class="instrument fine"
        />
        <path
          :d="'M' + (64 + 19 * i) + ' ' + (93 + 4 * i) + 'q5 15 -1 29t1 29'"
          class="guide-line"
        />
      </g>
      <path d="M101 82q10-11 18 3-10 5-18-3Z" class="damage-fill" />
      <path d="M76 31l20 41m-6-5 6 5v-8" class="ion" />
      <path d="M114 85l142-37" class="guide-line" />
      <text x="258" y="49" class="small">硬质夹杂</text>
      <text x="15" y="204" class="small">
        保护层下方的前缘起伏可沿加工方向延伸
      </text>
    </svg>
    <svg
      v-else
      v-for="(title, i) in workflow"
      viewBox="0 0 230 152"
      class="scientific-svg"
      role="img"
      :aria-label="title"
    >
      <text x="13" y="24" class="panel-title">{{ title }}</text>
      <g v-if="i < 2">
        <path
          d="M27 84l64-35 99 24-62 37Z M27 84l101 26v24L27 109Z M128 110l62-37v24l-62 37Z"
          class="material"
        />
        <path d="M75 78l24-13 46 10-23 15Z" class="cap-material" />
        <path
          v-if="i === 1"
          d="M55 84l14-8 47 12-15 9Z M108 61l13-7 43 10-12 8Z"
          class="column-body"
        />
      </g>
      <g v-else>
        <path
          v-if="i > 2"
          d="M18 114l20-12v16l16 4V66l16-6v60l14 3v-8l14-3v22l-26 9-55-14Z"
          class="cap-material"
        />
        <path
          :d="
            i === 2
              ? 'M75 76l80-26 11 6-79 27Z M75 76l12 7v45l-12-7Z M87 83l79-27v44l-79 28Z'
              : 'M66 84l94-29 5 3-94 30Z M66 84l5 4v42l-5-5Z M71 88l94-30v42l-94 30Z'
          "
          class="material"
        />
        <path
          d="M75 76l80-26 11 6-79 27Z"
          v-if="i === 2"
          class="cap-material"
        />
        <path d="M66 84l94-29 5 3-94 30Z" v-else class="cap-material" />
        <path v-if="i === 2" d="M12 43l51 24 20 14-22-8Z" class="column-body" />
        <path v-if="i >= 3" d="M66 84l9 1 2 34-10 5Z" class="damage-fill" />
        <path
          v-if="i === 4"
          d="M93 85l52-16v26l-51 16Z"
          class="electron-cloud"
        />
        <path v-if="i === 4" d="M180 42l-30 33m7-3-7 3 2-8" class="ion" />
        <path
          v-if="i === 3"
          d="M176 42l-20 27m4-1-4 1 1-5 M114 44l13 22m-4-2 4 2-1-4"
          class="ion"
        />
      </g>
    </svg>
  </div>
</template>
