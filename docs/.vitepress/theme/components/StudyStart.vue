<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { withBase } from 'vitepress'
import ArrowHead from './figures/ArrowHead.vue'

const tasks = [
  {
    title: '找标记',
    label: 'SEM 找样',
    lead: '先看表面，再缩小视场',
    text: '接地良好的金属块，可从 ETD、5 kV、400 pA 开始。找到一个转角和一条窄缝，换档后用同一对边判断细节是否还在。',
    link: '/operations/imaging#sem',
    action: '看西湖 UX 找样案例',
  },
  {
    title: '看截面',
    label: 'FIB 开槽',
    lead: '给溅射物留出通道',
    text: '先用 RCS 移走目标前方的大块材料。截面显露后，再用 CCS 从开口侧向保留面推进。若纵纹跟着表面起伏走，先检查保护层。',
    link: '/operations/milling#pattern',
    action: '比较 RCS 与 CCS',
  },
  {
    title: '做薄片',
    label: 'TEM 减薄',
    lead: '先分配两面的余量',
    text: '若实测 100 nm，要留 60 nm，再给清理留 20 nm，两面合计只够减去 20 nm。先看目标偏向哪一侧，再决定从哪一面进刀。',
    link: '/operations/tem#fine',
    action: '算余量、功率与电荷',
  },
]
const mode = ref(1)
const task = computed(() => tasks[mode.value])
const shortcuts = [
  [
    '成像与分辨率',
    '电压、电流、探针',
    '/modules/01-fundamentals#voltage-current',
  ],
  ['信号怎么选', 'ETD、TLD、ICE、EDS', '/modules/02-imaging#detector-modes'],
  ['材料去除率', '标定 K 与 Z Size', '/operations/milling#calibration'],
  ['薄片补偿角', '测厚反算与两面台倾', '/operations/tem#compensation'],
  ['力学试样', '微柱、狗骨、杯形 PTP', '/operations/mechanics#pillar'],
  ['加工文件', 'Bitmap 与 Stream', '/operations/programming#bitmap'],
]
const uid = useId()
// Oblique projection of a notched slab. Back, bridge and front share all cut edges.
const pt = (x: number, y: number, z: number) =>
  [38 + x + y, 158 - 0.5625 * y + z].join(',')
const face = (...points: string[]) => 'M' + points.join('L') + 'Z'
function slab(
  x: number,
  w: number,
  y: number,
  b: number,
  z: number,
  h: number,
  material: string,
  showEnd = true,
  showTop = true,
) {
  const a = pt(x, y, z),
    r = pt(x + w, y, z),
    q = pt(x + w, b, z),
    bottom = pt(x + w, y, h)
  return {
    material,
    showEnd,
    showTop,
    front: face(a, r, bottom, pt(x, y, h)),
    side: face(r, q, pt(x + w, b, h), bottom),
    top: face(a, r, q, pt(x, b, z)),
  }
}
const solids = computed(() => {
  const cut = mode.value !== 0,
    rear = mode.value === 2
  const layers = [slab(0, 228, 0, 64, 47, 70, 'bulk')]
  if (!cut) layers.push(slab(0, 228, 0, 64, 0, 47, 'bulk'))
  else {
    if (rear) layers.push(slab(42, 144, 39, 64, 43, 47, 'shadow', false, false))
    for (const [a, b, kind] of [
      [19, 47, 'bulk'],
      [15, 19, 'oxide'],
      [7, 15, 'film'],
      [0, 7, 'bulk'],
    ] as const)
      layers.push(slab(42, 144, 27, rear ? 39 : 64, a, b, kind, false, a === 0))
    layers.push(
      slab(186, 42, 0, 64, 0, 47, 'bulk'),
      {
        ...slab(0, 42, 0, 64, 0, 47, 'bulk'),
        side: slab(0, 42, 0, 27, 0, 47, 'bulk').side,
      },
      slab(46, 136, 27, 39, -5, 0, 'cap'),
    )
  }
  return layers
})
</script>

<template>
  <section class="study" aria-label="从任务选工具">
    <div class="intro">
      <div class="sample">
        <svg
          viewBox="0 0 360 255"
          role="img"
          :aria-label="task.label + '，' + task.lead"
        >
          <defs><ArrowHead :id="uid" :size="8" /></defs>
          <g
            v-for="(solid, i) in solids"
            :key="i"
            :class="solid.material"
            class="faces"
          >
            <path v-if="solid.showEnd" :d="solid.side" class="end" />
            <path :d="solid.front" />
            <path v-if="solid.showTop" :d="solid.top" class="surface" />
          </g>
          <g
            v-if="!mode"
            fill="none"
            stroke="var(--fib-ink)"
            stroke-width="1.4"
          >
            <path d="M92 139h28m-24 6 21-12M237 135l8-4.5h17" />
            <path d="M166 146l10-6 7-.2 4-4.4 8-2 7-7" />
            <path d="M168 148l10-6 7-.2 4-4.4 8-2 7-7" stroke-width=".7" />
          </g>
          <g v-else fill="none" stroke="var(--fib-ion)" stroke-width="1.1">
            <path
              v-for="i in 6"
              :key="i"
              :d="'M' + (86 + i * 3) + ' ' + (205 - i * 1.6875) + 'h116'"
              opacity=".7"
            />
          </g>
          <g
            :transform="
              mode === 0
                ? 'translate(187 136)'
                : 'translate(166 151) rotate(-52)'
            "
          >
            <g fill="var(--fib-shell)" stroke="var(--fib-ink)" stroke-width="1">
              <path
                d="M-29-112H29V-94L18-83V-66L10-57H-10L-18-66V-83L-29-94Z"
              />
              <path
                d="M-16-112V-95L-9-88V-72L-5-68V-57H5V-68L9-72V-88L16-95V-112"
                fill="var(--fib-paper)"
              />
              <path d="M-29-99H-16M29-99H16M-18-76H-9M18-76H9" opacity=".5" />
              <path d="M-24-108h5v6h-5zM19-108h5v6h-5z" fill="var(--fib-cap)" />
            </g>
            <path
              d="M-3-57L0 0L3-57"
              :fill="mode ? 'var(--fib-ion)' : 'var(--fib-sem)'"
              opacity=".24"
            />
            <path
              d="M0-105V-1"
              fill="none"
              :stroke="mode ? 'var(--fib-ion)' : 'var(--fib-sem)'"
              stroke-width="1.65"
              :marker-end="'url(#' + uid + ')'"
            />
          </g>
          <g fill="none" stroke="var(--fib-ink)" stroke-width=".9">
            <path v-if="mode" d="M219 132l31-31h45M205 173v30l58 36h50" />
            <path v-else d="M199 137l53-42h43" />
          </g>
          <g
            v-if="!mode"
            stroke="var(--fib-se)"
            fill="none"
            stroke-width="1.6"
            :marker-end="'url(#' + uid + ')'"
          >
            <path d="M187 136Q172 125 166 116T130 100" />
            <path d="M188 136Q195 114 212 107T240 77" />
          </g>
          <g class="label">
            <text
              :x="mode ? 123 : 227"
              :y="mode ? 50 : 45"
              font-weight="600"
              :fill="mode ? 'var(--fib-ion)' : 'var(--fib-sem)'"
            >
              {{ mode ? 'Ga⁺ 离子束' : 'SEM 电子束' }}
            </text>
            <text x="253" :y="mode ? 94 : 88">
              {{ mode ? '保护层' : '窄缝' }}
            </text>
            <text v-if="mode" x="278" y="233">
              {{ mode === 2 ? '薄片' : '截面' }}
            </text>
            <text v-else x="64" y="98" fill="var(--fib-se)">二次电子</text>
          </g>
        </svg>
        <span>结构示意 · 尺寸与入射角未按比例</span>
      </div>
      <div class="menu">
        <div class="choices" role="group" aria-label="当前任务">
          <button
            v-for="(item, i) in tasks"
            :key="item.title"
            :aria-pressed="mode === i"
            @click="mode = i"
          >
            {{ item.title }}
          </button>
        </div>
        <div aria-live="polite">
          <strong>{{ task.lead }}</strong>
          <p>{{ task.text }}</p>
          <a :href="withBase(task.link)">{{ task.action }} ↗</a>
        </div>
      </div>
    </div>
    <nav class="shortcuts" aria-label="上机速查">
      <a
        v-for="[name, description, href] in shortcuts"
        :key="href"
        :href="withBase(href)"
      >
        <strong>{{ name }}</strong
        ><span>{{ description }}</span>
      </a>
    </nav>
  </section>
</template>
<style scoped>
.study {
  container-type: inline-size;
  margin-top: 1.3rem;
}
.intro {
  background: var(--fib-paper);
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  border-block: 1px solid var(--fib-line);
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 1.4rem 1.25rem 0.9rem;
}
.sample svg {
  display: block;
  width: 100%;
  max-height: 285px;
}
.faces {
  --tone: var(--fib-material);
  stroke: var(--fib-ink);
  stroke-width: 0.85;
  fill: var(--tone);
  stroke-linejoin: round;
}
.faces .end {
  fill: color-mix(in srgb, var(--tone), var(--fib-ink) 18%);
}
.faces .surface {
  fill: color-mix(in srgb, var(--tone), var(--fib-paper) 50%);
}
.shadow {
  --tone: var(--fib-ink);
}
.film {
  --tone: var(--fib-sem);
}
.oxide {
  --tone: var(--fib-shell);
}
.cap {
  --tone: var(--fib-cap);
}
.label {
  font-size: 15px;
  fill: var(--fib-ink);
}
.sample span {
  display: block;
  text-align: center;
  font-size: 0.76rem;
  color: var(--vp-c-text-2);
}
.choices {
  display: flex;
  gap: 0.95rem;
  margin-bottom: 1.3rem;
  border-bottom: 1px solid var(--fib-line);
}
.choices button {
  font-size: 0.95rem;
  padding: 0.6rem 0;
  border-bottom: 2px solid transparent;
}
.choices button[aria-pressed='true'] {
  color: var(--vp-c-brand-1);
  border-color: currentColor;
  font-weight: 650;
}
.menu strong {
  font-size: 1.25rem;
}
.menu p {
  margin: 0.6rem 0 0.8rem;
  line-height: 1.75;
  font-size: 0.95rem;
}
.menu a {
  font-size: 0.94rem;
}
.shortcuts {
  margin-top: 1.2rem;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.6rem;
}
.shortcuts a {
  text-decoration: none;
  border: 1px solid var(--fib-line);
  border-radius: 6px;
  padding: 0.8rem;
  line-height: 1.5;
}
.shortcuts a:hover,
.shortcuts a:focus-visible {
  background: var(--fib-paper);
  border-color: currentColor;
}
.shortcuts span {
  display: block;
  font-size: 0.83rem;
  color: var(--vp-c-text-2);
  margin-top: 0.22rem;
}
@container (max-width:625px) {
  .intro {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.6rem 1rem 1rem;
  }
  .sample {
    width: 100%;
  }
  .sample svg {
    max-height: 215px;
  }
  .choices {
    justify-content: space-around;
    margin-bottom: 0.8rem;
  }
  .choices button {
    flex: 1;
  }
  .shortcuts {
    grid-template-columns: repeat(2, 1fr);
  }
  .shortcuts a {
    padding: 0.6rem;
  }
  .shortcuts span {
    font-size: 0.78rem;
  }
}
</style>
