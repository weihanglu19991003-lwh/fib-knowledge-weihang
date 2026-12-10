<script setup lang="ts">
import { computed, ref } from 'vue'
defineProps<{ kind: 'electron' | 'ion' | 'current' | 'lens' }>()
const equal = ref(false)
const layers = [
  { name: '低入射能', width: 44, depth: 67 },
  { name: '高入射能', width: 79, depth: 121 },
]
const currents = computed(() => [
  { pa: 20, t: 10, core: 12, tail: 46, tailFraction: 0.09 },
  { pa: 100, t: equal.value ? 2 : 10, core: 27, tail: 81, tailFraction: 0.16 },
])
type Profile = (typeof currents.value)[number]
function profilePath(c: Profile, part: 'total' | 'tail') {
  return Array.from({ length: 129 }, (_, i) => {
    const x = (i - 64) * 2
    const gaussian = (sigma: number) =>
      Math.exp(-0.5 * (x / sigma) ** 2) / (Math.sqrt(2 * Math.PI) * sigma)
    const core = (1 - c.tailFraction) * gaussian(c.core)
    const tail = c.tailFraction * gaussian(c.tail)
    const intensity = c.pa * (part === 'tail' ? tail : core + tail)
    return (
      (i ? 'L' : 'M') + (57 + i * 2) + ' ' + (203 - 88 * intensity).toFixed(2)
    )
  }).join(' ')
}
const lensModes = [
  { name: 'Field-Free', use: '宽视场找样与表面巡查', label: '侧向 ETD' },
  { name: 'Immersion / UHR', use: '高分辨表面观察', label: '轴向 TLD' },
  { name: 'EDX', use: '测谱与元素分布', label: 'EDS 窗口' },
]
</script>
<template>
  <figure class="knowledge-plate beam-figure" :data-beam="kind">
    <div v-if="kind !== 'lens'" class="plate-intro">
      <h3>
        {{
          kind === 'electron'
            ? '探针尺寸与散射范围分别决定分辨率'
            : kind === 'ion'
              ? '离子的碰撞把能量分给材料'
              : '电流同时改变剂量速率与探针包络'
        }}
      </h3>
      <p v-if="kind === 'current'">
        以 20 和 100 pA 比较，保持能量与标称扫描面积。
      </p>
    </div>
    <template v-if="kind === 'ion' || kind === 'electron'">
      <div class="beam-panels">
        <svg
          v-for="(item, i) in layers"
          :key="item.name"
          viewBox="0 0 300 252"
          class="scientific-svg"
          role="img"
          :aria-label="item.name + ' 相互作用截面'"
        >
          <text x="17" y="27" class="strong">{{ item.name }}</text>
          <path class="material" d="M18 77l76-19h174l14 19v145H18Z" />
          <path d="M18 77h264M94 58l-12 19" class="instrument" />
          <path
            :d="
              'M150 79C' +
              (150 - item.width) +
              ' 109 ' +
              (150 - item.width) +
              ' ' +
              (78 + item.depth) +
              ' 150 ' +
              (78 + item.depth) +
              'S' +
              (150 + item.width) +
              ' 111 150 79Z'
            "
            :class="kind === 'ion' ? 'damage-fill' : 'electron-cloud'"
          />
          <path
            d="M150 36v48m-4-9 4 9 4-9"
            :class="kind === 'ion' ? 'ion beam' : 'sem beam'"
          />
          <g v-if="kind === 'electron'">
            <path
              v-for="(a, j) in [-0.8, -0.36, 0.32, 0.76]"
              :key="a"
              :d="
                'M150 80q' +
                a * item.width +
                ' ' +
                item.depth * 0.55 +
                ' ' +
                a * item.width * 0.55 +
                ' ' +
                item.depth * (0.58 + j * 0.09) +
                't' +
                -a * item.width * 0.8 +
                ' ' +
                -item.depth * 0.17
              "
              class="sem fine"
            />
            <path d="M155 87Q201 90 204 45" class="bse signal-path" />
            <path d="M144 80Q114 70 110 45" class="se signal-path" />
            <text x="208" y="50" class="small">BSE</text>
            <text x="83" y="43" class="small">SE</text>
            <text x="25" y="241" class="small">浅表逃逸层 · 内部散射区</text>
          </g>
          <g v-else>
            <path
              v-for="a in [-1, -0.55, 0.45, 0.9]"
              :key="a"
              :d="
                'M150 84l' +
                a * item.width * 0.27 +
                ' ' +
                item.depth * 0.37 +
                ' ' +
                a * item.width * 0.41 +
                ' ' +
                item.depth * 0.25 +
                'm' +
                -a * item.width * 0.35 +
                ' ' +
                -item.depth * 0.19 +
                'l' +
                -a * item.width * 0.37 +
                ' ' +
                item.depth * 0.19
              "
              class="ion fine"
            />
            <path d="M159 82l30-34m-11 4 11-4-4 11M143 84l-25-28" class="ion" />
            <path
              :d="'M145 ' + (75 + item.depth) + 'h10m-5-5v10'"
              class="instrument"
            />
            <text x="194" y="49" class="small">溅射原子</text>
            <text x="25" y="241" class="small">
              分支 · 碰撞级联　十字 · 终止位置示意
            </text>
          </g>
        </svg>
      </div>
      <figcaption>
        {{
          kind === 'ion'
            ? '同一靶材和入射方向，低能 Ga⁺ 通常有较浅的射程。表面逃逸原子与留在靶内的缺陷来自不同部分的碰撞级联。'
            : '低能区体积通常较浅。SE 的逃逸仍受浅表层限制，BSE 可从更深处返回；探针直径由电子光学另行决定。'
        }}
        图中尺寸为机制示意。
      </figcaption>
    </template>
    <template v-else-if="kind === 'current'">
      <div class="plate-actions">
        <button :aria-pressed="!equal" @click="equal = false">同时间</button
        ><button :aria-pressed="equal" @click="equal = true">同总电荷</button>
      </div>
      <div class="beam-panels">
        <svg
          v-for="c in currents"
          :key="c.pa"
          viewBox="0 0 354 322"
          class="scientific-svg"
          role="img"
          :aria-label="c.pa + ' pA 束宽、尾部与曝光电荷'"
        >
          <text x="21" y="31" class="strong">{{ c.pa }} pA · {{ c.t }} s</text>
          <text x="22" y="60" class="small">线剖面电流密度 (pA/nm)</text>
          <path
            d="M57 71v132h256 M57 159h256m-256-44h256m-256-44h256M185 71v132"
            class="grid-line"
          />
          <path d="M57 71v132h256" class="dimension" />
          <text
            v-for="n in [0, 0.5, 1, 1.5]"
            :key="n"
            x="51"
            :y="207 - 88 * n"
            class="small"
            text-anchor="end"
          >
            {{ n }}
          </text>
          <path :d="profilePath(c, 'total')" class="ion curve" />
          <path :d="profilePath(c, 'tail')" class="bse dashed" />
          <text x="58" y="226" class="small">−128</text>
          <text x="182" y="226" class="small">0</text>
          <text x="290" y="226" class="small">128</text>
          <text x="150" y="247" class="small">离束轴距离 (nm)</text>
          <rect x="57" y="264" width="256" height="12" rx="4" class="cavity" />
          <rect
            x="57"
            y="264"
            :width="(256 * c.pa * c.t) / 1000"
            height="12"
            rx="4"
            class="dose-meter"
          />
          <text x="57" y="300" class="small">
            总电荷 {{ ((c.pa * c.t) / 1000).toFixed(2) }} nC
          </text>
        </svg>
      </div>
      <figcaption>
        橙线为总分布，蓝紫虚线为宽尾。纵轴共用同一尺度。两档使用不同的假设束宽和尾部份额；曲线积分等于设定电流，条长编码总电荷。
      </figcaption>
    </template>
    <template v-else>
      <div class="beam-panels lens-panels">
        <svg
          v-for="(m, i) in lensModes"
          :key="m.name"
          viewBox="0 0 280 285"
          class="scientific-svg"
          role="img"
          :aria-label="m.name + ' 磁场及信号路径'"
        >
          <defs>
            <marker
              :id="'lens-direction-' + i"
              viewBox="0 0 10 10"
              markerWidth="7"
              markerHeight="7"
              refX="8"
              refY="5"
              orient="auto"
            >
              <path d="M0 0l10 5-10 5 2-5Z" fill="context-stroke" />
            </marker>
          </defs>
          <text x="16" y="28" class="strong">{{ m.name }}</text>
          <path
            d="M72 61h136v27l-14 11v32l-21 24h-65l-21-24V99L72 88Z"
            class="shell"
          />
          <path d="M109 61h61v48l-13 27v15h-34v-15l-14-27Z" class="cavity" />
          <path d="M87 108h25m57 0h25m-83 31h16m26 0h18" class="annotation" />
          <path d="M119 75h12v11h-12m30-11h12v11h-12Z" class="sensor" />
          <path
            d="M52 221l58-16 107 16-60 16Z M52 221v11l105 16 60-16v-11"
            class="material"
          />
          <path
            v-if="i === 1"
            d="M108 152Q72 185 122 212Q130 219 135 216M172 152Q207 181 160 213Q150 221 145 216M120 155Q98 181 131 205M160 155Q182 181 150 205"
            class="sem field"
          />
          <path
            v-if="i === 2"
            d="M120 151q-18 20 6 34m34-34q18 20-6 34"
            class="sem field"
          />
          <path d="M140 64v151" class="sem beam" />
          <path
            v-if="i === 0"
            d="M225 165h38v14h-38Z M228 164v16"
            class="sensor"
          />
          <path v-if="i === 2" d="M226 151l23-16 12 15-24 15Z" class="sensor" />
          <path
            :d="
              i === 1
                ? 'M140 215Q122 196 139 178Q150 157 139 131L128 86'
                : i === 2
                  ? 'M140 215Q188 172 158 128'
                  : 'M140 215Q199 177 226 172'
            "
            :class="[i === 2 ? 'bse' : 'se', 'signal-path']"
            :marker-end="'url(#lens-direction-' + i + ')'"
          />
          <path
            v-if="i === 2"
            d="M140 215l92-57"
            class="ion dashed"
            :marker-end="'url(#lens-direction-' + i + ')'"
          />
          <text :x="i === 1 ? 178 : 197" :y="i === 1 ? 82 : 135" class="small">
            {{ m.label }}
          </text>
          <text x="16" y="272" class="small">{{ m.use }}</text>
        </svg>
      </div>
      <figcaption>
        蓝色虚线表示物镜边缘场的示意范围。青绿为 SE，蓝紫为 BSE，橙色虚线为 X
        射线。三个视图使用相同的物镜与样品空间参照。
      </figcaption>
    </template>
  </figure>
</template>
