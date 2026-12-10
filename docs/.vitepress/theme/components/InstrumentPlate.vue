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
        {{ d[2] }} ·
        {{ i === 7 ? '透射信号分区' : '定性轨迹，场与偏压影响收集' }}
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
      :key="title"
      viewBox="0 0 318 230"
      class="scientific-svg"
      role="img"
      :aria-label="title"
    >
      <text x="16" y="29" class="panel-title">{{ title }}</text>
      <g v-if="i < 2">
        <path d="M32 113l86-50 157 34-83 55Z" class="cavity" />
        <path d="M32 113l160 39v40L32 153Z" class="material" />
        <path d="M192 152l83-55v39l-83 56Z" class="shell" />
        <path
          v-if="i === 1"
          d="M72 111l24-14 116 25-22 16Z M129 85l18-11 111 23-17 12Z"
          class="tem-trench"
        />
        <path
          v-if="i === 1"
          d="M96 97l116 25-7 5-116-25ZM147 74l111 23-6 5-111-24Z"
          class="material"
        />
        <path d="M112 106l30-17 93 20-29 19Z" class="cap-material" />
        <path d="M144 107l32-7 19 4-31 7Z" class="electron-cloud" />
        <path
          :d="
            i === 0
              ? 'M242 59l-42 24-19 17 24-13 42-22Z'
              : 'M101 61l23 44m-7-5 7 5v-8'
          "
          :class="i === 0 ? 'cap-material' : 'ion'"
        />
        <path d="M181 113l62 46h43" class="annotation" />
        <text x="247" y="174" class="small">ROI</text>
      </g>
      <g v-else>
        <path
          v-if="i >= 3"
          d="M35 160l26-14 20 6v-42l18-8v50l28 9 27-8v15l-46 18-73-16Z"
          class="cap-material"
        />
        <path
          :d="
            i === 2
              ? 'M93 101l141-30 15 9-143 34Z M93 101l13 13v58l-13-12Z M106 114l143-34v58l-143 34Z'
              : 'M89 113l148-36 7 5-148 36Z M89 113l7 5v61l-7-6Z M96 118l148-36v61l-148 36Z'
          "
          class="material"
        />
        <path
          :d="
            i === 2
              ? 'M93 101l141-30 15 9-143 34Z'
              : 'M89 113l148-36 7 5-148 36Z'
          "
          class="cap-material"
        />
        <path
          v-if="i === 2"
          d="M24 54l53 22 31 25-45-15-44-23Z"
          class="shell"
        />
        <path
          v-if="i === 2"
          d="M98 113q6-12 13-7l3 14-13 7Z"
          class="damage-fill"
        />
        <path v-if="i === 2" d="M113 121l44-13h28" class="annotation" />
        <text v-if="i === 2" x="186" y="111" class="small">焊接点</text>
        <path
          v-if="i >= 3"
          d="M91 116l13-5 5 50-8 14-10-7Z"
          class="damage-fill"
        />
        <path
          v-if="i === 3"
          d="M217 54l-20 40m1-9-1 9 7-5 M141 63l8 42m-5-7 5 7 2-9"
          class="ion"
        />
        <path
          v-if="i === 4"
          d="M141 126l75-20v32l-75 20Z"
          class="electron-cloud"
        />
        <path v-if="i === 4" d="M260 64l-41 41m10-3-10 3 2-9" class="ion" />
        <text v-if="i === 4" x="197" y="176" class="small">电子透明区</text>
      </g>
      <text x="16" y="214" class="small">
        {{
          [
            '沉积层应跨过目标边界',
            '双槽暴露侧壁，保留连接',
            '先焊接，再切断剩余支撑',
            '用两侧路径逐步缩小厚度',
            '优先去掉前序受损表层',
          ][i]
        }}
      </text>
    </svg>
  </div>
</template>
