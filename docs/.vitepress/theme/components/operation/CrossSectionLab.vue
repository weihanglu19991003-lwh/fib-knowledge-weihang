<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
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
const x = computed(() => 74 + frame.value * 9)
const depth = computed(() => (frame.value === 0 ? 0 : 49))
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
      <text x="15" y="23" class="panel-title">沿扫描方向的截面</text>
      <g :transform="reverse ? 'translate(360 0) scale(-1 1)' : ''">
        <path
          :d="'M24 121H74v' + depth + 'H' + x + 'V121H336V187H24Z'"
          class="material"
        />
        <path
          :d="
            'M24 121l15-14h50l-15 14Z M' +
            x +
            ' 121l15-14h' +
            (336 - x) +
            'l-15 14Z'
          "
          class="material"
        />
        <path
          v-if="frame"
          :d="
            'M74 170l15-14h' +
            (x - 74) +
            'l-15 14Z M' +
            x +
            ' 121l15-14v49l-15 14Z'
          "
          class="column-body"
        />
        <path
          v-for="n in Math.min(12, frame)"
          :d="
            'M' +
            (74 + ((x - 74) * n) / (Math.min(12, frame) + 1)) +
            ' 170l15-14'
          "
          class="guide-line"
        />
        <path d="M259 114l15-14h39l-15 14Z" class="cap-material" />
        <path d="M259 114h39v7h-39Z" class="cap-material" />
        <path d="M268 121v66" class="bse dashed" />
        <path :d="'M' + (x - 14) + ' 45l14 70m-5 -7l5 7 1 -9'" class="ion" />
        <path
          v-if="frame > 0"
          :d="
            'M' +
            (x - 2) +
            ' 164Q' +
            (x - 29) +
            ' 102 ' +
            Math.max(74, x - 65) +
            ' 140'
          "
          class="ion dashed"
        />
        <path
          v-if="frame > 0"
          :d="'M74 170v-' + bank + 'l' + bank + ' ' + bank + 'Z'"
          class="damage-fill"
        />
      </g>
      <text x="15" y="208" class="small">
        橙色 · 离子与逸出路径　蓝虚线 · ROI　棕色 · 保护层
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
