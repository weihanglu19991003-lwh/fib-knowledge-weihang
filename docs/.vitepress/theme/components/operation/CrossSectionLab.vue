<script setup lang="ts">
import ArrowHead from '../figures/ArrowHead.vue'
import { computed, onUnmounted, ref, useId } from 'vue'
const frame = ref(0),
  reverse = ref(false),
  playing = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
function stop() {
  clearInterval(timer)
  playing.value = false
}
function step() {
  if (frame.value < 20) frame.value++
  else stop()
}
function play() {
  if (playing.value) {
    stop()
    return
  }
  if (frame.value === 20) frame.value = 0
  playing.value = true
  timer = setInterval(step, 200)
}
onUnmounted(stop)
const x = computed(() => 74 + frame.value * 8.9)
const opening = useId()
const direction = opening + '-direction'
const depth = computed(() => (frame.value ? 44 : 0))
const ledge = 24,
  dip = 17,
  end = 324,
  top = 114,
  bottom = 185
function face(a: number, b: number, y: number) {
  return `M${a} ${y}H${b}l${ledge} -${dip}H${a + ledge}Z`
}
const floor = computed(() => top + depth.value)
const bank = computed(() => Math.min(15, frame.value))
function advanceOne() {
  stop()
  step()
}
function reset() {
  stop()
  frame.value = 0
}
</script>
<template>
  <figure class="op-box">
    <div class="op-title">CCS 前沿怎样接近保护层</div>
    <svg
      viewBox="0 0 360 219"
      class="scientific-svg"
      role="img"
      aria-label="扫描前沿、槽底、保护层及再沉积的截面序列"
    >
      <defs><ArrowHead :id="direction" /></defs>
      <text x="15" y="23" class="panel-title">沿扫描方向的截面</text>
      <g :transform="reverse ? 'translate(360 0) scale(-1 1)' : ''">
        <path
          :d="`M${end} ${top}l${ledge} -${dip}V${bottom - dip}l-${ledge} ${dip}Z`"
          class="thermal-side"
        />
        <path
          :d="`M24 ${top}H74V${floor}H${x}V${top}H${end}V${bottom}H24Z`"
          class="thermal-front"
        />
        <path v-if="!frame" :d="face(24, end, top)" class="thermal-top" />
        <g v-else>
          <clipPath :id="opening">
            <rect x="74" :y="top - dip" :width="x - 74" :height="dip + depth" />
          </clipPath>
          <g :clip-path="'url(#' + opening + ')'">
            <path
              :d="`M${74 + ledge} ${top - dip}H${x + ledge}V${floor - dip}H${74 + ledge}Z`"
              class="thermal-side"
            />
            <path :d="face(74, x, floor)" class="thermal-top" />
            <path
              :d="`M74 ${top}l${ledge} -${dip}v${depth}l-${ledge} ${dip}Z`"
              class="thermal-side"
            />
            <path
              v-for="n in 6"
              :key="n"
              :d="`M${74 + (n * (x - 74)) / 7} ${floor}l${ledge} -${dip}`"
              class="guide-line"
            />
          </g>
          <path :d="face(24, 74, top)" class="thermal-top" />
          <path :d="face(x, end, top)" class="thermal-top" />
        </g>
        <path
          d="M265 108h39v6h-39Z M304 108l24-17v6l-24 17Z"
          class="cap-material"
        />
        <path :d="face(265, 304, 108)" class="cap-material" />
        <path d="M278 114v71" class="bse dashed" />
        <path :d="`M${x - 19} 43L${x + 8} 109`" class="ion" :marker-end="'url(#' + direction + ')'" />
        <path
          v-if="x - 74 >= 25"
          :d="`M${x - 3} 154Q${x - 26} ${101 - bank} ${Math.max(77, x - 62)} 139`"
          class="bse dashed"
        />
        <path
          v-if="frame > 0"
          :d="`M74 ${floor}v-${bank}l${bank} ${bank}Z`"
          class="damage-fill"
        />
      </g>
      <text x="15" y="208" class="small">
        橙 · 入射离子　蓝紫虚线 · 逸出和 ROI　棕 · 保护层
      </text>
    </svg>
    <div class="op-actions">
      <button @click="play">{{ playing ? '暂停' : '播放' }}</button
      ><button @click="advanceOne">推进一行</button
      ><button @click="reset">重置</button
      ><label><input type="checkbox" v-model="reverse" /> 镜像观察另一面</label>
    </div>
    <figcaption class="op-note">
      第 {{ frame }} / 20
      行。加工从已打开的槽侧朝待观察截面推进。槽底角的色块表示部分材料可能再沉积，形状和数量为定性示意。镜像后
      ROI 和扫描方向同时翻转。
    </figcaption>
  </figure>
</template>
