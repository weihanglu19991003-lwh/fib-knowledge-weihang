<script setup lang="ts">
import { computed, ref } from 'vue'
const props = defineProps<{ kind: 'electron' | 'ion' | 'current' | 'lens' }>()
const equal = ref(false)
const layers = [
  { name: '低入射能', width: 44, depth: 67 },
  { name: '高入射能', width: 79, depth: 121 },
]
const currents = computed(() => [
  { pa: 20, t: 10 },
  { pa: 100, t: equal.value ? 2 : 10 },
])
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
          v-for="(c, i) in currents"
          :key="c.pa"
          viewBox="0 0 300 206"
          class="scientific-svg"
          role="img"
          :aria-label="c.pa + ' pA 的束斑与曝光量'"
        >
          <text x="17" y="29" class="strong">{{ c.pa }} pA · {{ c.t }} s</text>
          <path d="M25 110h250" class="dimension" />
          <path
            :d="
              i
                ? 'M25 109Q75 107 108 92T150 56Q173 58 192 92T275 109'
                : 'M25 109Q103 109 128 103Q144 96 148 55Q150 48 152 55Q156 96 172 103Q200 110 275 109'
            "
            class="ion curve"
          />
          <path
            :d="i ? 'M33 106Q96 79 150 74T267 106' : 'M83 108Q151 95 216 108'"
            class="bse dashed"
          />
          <text x="170" y="71" class="small">宽尾部</text>
          <rect x="25" y="138" width="250" height="13" rx="4" class="cavity" />
          <rect
            x="25"
            y="138"
            :width="(c.pa * c.t) / 4"
            height="13"
            rx="4"
            class="dose-meter"
          />
          <text x="25" y="178">{{ ((c.pa * c.t) / 1000).toFixed(2) }} nC</text>
        </svg>
      </div>
      <figcaption>
        曲线为相对强度示意，条长为总电荷。采用同电荷时长后，宽尾与边界仍可不同。
      </figcaption>
    </template>
    <template v-else>
      <div class="beam-panels lens-panels">
        <svg
          v-for="(name, i) in ['Field-Free', 'Immersion / UHR', 'EDX']"
          :key="name"
          viewBox="0 0 260 218"
          class="scientific-svg"
          role="img"
          :aria-label="name + ' 磁场及信号路径'"
        >
          <text x="15" y="28" class="strong">{{ name }}</text>
          <path
            d="M79 54h94v49l-17 23H96l-17-23Z M32 165l61-13 123 13-61 15Z"
            class="material"
          />
          <path
            v-if="i"
            :d="
              i === 1
                ? 'M102 124C73 148 97 174 127 161M153 124C192 146 164 174 127 161'
                : 'M113 125Q105 147 126 159M141 125Q149 145 126 159'
            "
            class="sem field"
          />
          <path d="M127 53v105" class="sem beam" />
          <path
            :d="
              i === 1
                ? 'M128 158Q102 130 129 100V68'
                : i === 2
                  ? 'M129 158Q153 137 143 108'
                  : 'M129 158Q172 129 217 119'
            "
            :class="[i === 2 ? 'bse' : 'se', 'signal-path']"
          />
          <path v-if="i === 2" d="M126 158l94-49" class="ion dashed" />
          <text x="16" y="202" class="small">
            {{
              ['侧向收集 · 巡查', '轴向导引 · 细节', '背散射电子与 X 射线分流'][
                i
              ]
            }}
          </text>
        </svg>
      </div>
      <figcaption>
        磁场和路径是定性比较。EDX 用于分析时仍需按谱线选择入射能。
      </figcaption>
    </template>
  </figure>
</template>
