<script setup lang="ts">
import { lineProfile, integratedLineCharge } from '../lib/probe'
import ArrowHead from './figures/ArrowHead.vue'
import { electronEnvelope, electronPaths, backscatter } from '../lib/scattering'
import { computed, ref, useId } from 'vue'
defineProps<{ kind: 'electron' | 'ion' | 'current' | 'lens' }>()
const equal = ref(false)
const direction = useId()
const layers = [
  { name: '低入射能', factor: 0.42 },
  { name: '高入射能', factor: 0.83 },
]
const cascadeEnvelope = 'M0 0C-6 18-30 37-33 59C-36 81-18 91 3 94C27 94 39 73 26 49C15 28 7 19 0 0Z'
const ionTrack = 'M0 0L2 19-5 32 2 47-8 59-3 73-7 85'
const recoilPaths = 'M2 19L14 29 22 23 30 14 34 0M14 29L20 48 14 66M-5 32L-16 38-22 53-28 61M2 47L11 58 8 71'
const currents = computed(() => [
  { pa: 20, t: 10, core: 12, tail: 46, tailFraction: 0.09 },
  { pa: 100, t: equal.value ? 2 : 10, core: 27, tail: 81, tailFraction: 0.16 },
])
type Profile = (typeof currents.value)[number]
function profilePath(c: Profile, part: 'total' | 'tail', cumulative = false) {
  return Array.from({ length: 257 }, (_, i) => {
    const x = i - 128
    const current = lineProfile(x, c.pa, c.core, c.tail, c.tailFraction)[part]
    const y = cumulative ? 324 - integratedLineCharge(current, c.t) * 5600 : 203 - 88 * current
    return (i ? 'L' : 'M') + (57 + i) + ' ' + y.toFixed(2)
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
          <defs><ArrowHead :id="direction + i" /></defs>
          <path d="M18 81h264v141H18Z" class="material" />
          <path d="M18 81l55-19h197l12 19Z" class="thermal-top" />
          <path d="M18 81h264" class="surface" />
          <path
            d="M150 37V81"
            :class="kind === 'ion' ? 'ion beam' : 'sem beam'"
            :marker-end="'url(#' + direction + i + ')'"
          />
          <template v-if="kind === 'electron'">
            <path :d="i ? 'M142 39l6 42h4l6-42' : 'M136 39l8 42h12l8-42'" class="electron-cloud"/>
            <rect x="24" y="82" width="252" height="4" class="escape-band"/>
            <g :transform="'translate(150 81) scale(' + item.factor + ')'">
              <path :d="electronEnvelope" class="electron-cloud" />

              <path v-for="path in electronPaths" :key="path" :d="path" class="sem fine" />

            </g>
            <path :d="backscatter" :transform="'translate(150 81) scale('+(i ? .78 : .48)+' '+(i ? .88 : .34)+')'" class="bse"/>
            <path :d="i?'M147 90C136 106 119 128 125 151Q145 175 170 157C184 141 169 111 154 91Z':'M148 88Q138 99 144 108Q154 117 161 106Q160 96 153 88Z'" class="xray-volume"/>
            <path :d="i?'M166 133L242 97':'M155 100L242 97'" class="xray-ray"/>
            <text x="216" y="113" class="small">X 射线</text>
            <path :d="`M${150 + 56 * (i ? 0.78 : 0.48)} 81Q204 65 216 49`" class="bse" :marker-end="'url(#' + direction + i + ')'" />
            <path :d="`M${150-7*item.factor} ${81+9*item.factor}Q123 76 106 54`" class="se" :marker-end="'url(#' + direction + i + ')'" />
            <text x="223" y="49" class="small">BSE</text>
            <text x="82" y="48" class="small">SE</text>
            <text x="25" y="241" class="small">浅表逃逸层 · 内部散射区</text>
          </template>
          <template v-else>
            <g :transform="'translate(150 81) scale(' + item.factor + ' ' + (1.45 * item.factor) + ')'">
              <path :d="cascadeEnvelope" class="ion-cloud" />
              <path :d="recoilPaths" class="instrument fine" />
              <path :d="ionTrack" class="ion" />
              <circle cx="-7" cy="85" r="2.9" class="ion-dot" />
            </g>
            <path :d="`M${150+34*item.factor} 81L200 51`" class="instrument" :marker-end="'url(#' + direction + i + ')'" />
            <text x="206" y="49" class="small">溅射原子</text>
            <text x="25" y="241" class="small">灰线 · 反冲级联　橙点 · 离子终止</text>
          </template>
        </svg>
      </div>
      <figcaption>
        {{
          kind === 'ion'
            ? '同一靶材和入射方向，低能 Ga⁺ 通常有较浅的射程。表面逃逸原子与留在靶内的缺陷来自不同部分的碰撞级联。'
            : '蓝色束包络在表面给出入射探针，材料内蓝区标记散射范围。表面绿带为 SE 逃逸层，紫线为返回表面的 BSE，斜线指向特征 X 射线生成区。两档均假设高于所选壳层阈值。'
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
          viewBox="0 0 354 428"
          class="scientific-svg"
          role="img"
          :aria-label="c.pa + ' pA 束宽、尾部与曝光电荷'"
        >
          <text x="21" y="31" class="strong">{{ c.pa }} pA · {{ c.t }} s</text>
          <text x="68" y="56" class="small">线剖面电流密度 (pA/nm)</text>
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
          <text x="68" y="224" class="small">累计电荷线密度 (pC/nm)</text>
          <path d="M57 240v84h256 M57 296h256m-256-28h256m-256-28h256" class="grid-line"/>
          <path d="M57 240v84h256" class="dimension"/>
          <text v-for="n in [0,5,10,15]" :key="n" x="51" :y="328-5.6*n" text-anchor="end" class="small">{{n}}</text>
          <path :d="profilePath(c, 'total', true)" class="ion curve" data-profile="cumulative"/>
          <path :d="profilePath(c, 'tail', true)" class="bse dashed"/>
          <text x="55" y="343" class="small">−128</text><text x="181" y="343" class="small">0</text><text x="292" y="343" class="small">128</text>
          <text x="158" y="370" class="small">离束轴距离 (nm)</text>
          <rect x="57" y="379" width="256" height="9" rx="4" class="cavity"/>
          <rect x="57" y="379" :width="256*c.pa*c.t/1000" height="9" rx="4" class="dose-meter"/>
          <text x="57" y="410" class="small">总电荷 {{(c.pa*c.t/1000).toFixed(2)}} nC</text>
        </svg>
      </div>
      <figcaption>
        橙线为总分布，虚线为宽尾。上图沿另一横向坐标积分，得到电流线密度 i(x)。定点曝光 t 秒，下图为 t·i(x)。两图都截取 ±128 nm；在整个横轴上积分分别得到 I 和 It。同电荷时两档下图的全域面积相等，峰高和尾部不同。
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
            <ArrowHead :id="direction + '-lens' + i" />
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
            :marker-end="'url(#' + direction + '-lens' + i + ')'"
          />
          <path
            v-if="i === 2"
            d="M140 215l92-57"
            class="xray-ray"
            :marker-end="'url(#' + direction + '-lens' + i + ')'"
          />
          <text :x="i === 1 ? 178 : 197" :y="i === 1 ? 82 : 135" class="small">
            {{ m.label }}
          </text>
          <text x="16" y="272" class="small">{{ m.use }}</text>
        </svg>
      </div>
      <figcaption>
        蓝色虚线表示物镜边缘场的示意范围。青绿为 SE，蓝紫为 BSE，金色点划线为 X
        射线。三个视图使用相同的物镜与样品空间参照。
      </figcaption>
    </template>
  </figure>
</template>
