<script setup lang="ts">
import { computed, ref } from 'vue'
const selected = ref('ETD'),
  signal = ref('SE')
const modes = computed(() =>
  selected.value === 'ICE' ? ['SE', 'BSE', 'SI'] : ['SE', 'BSE'],
)
function choose(id: string) {
  selected.value = id
  signal.value = 'SE'
}
const low = computed(() => signal.value === 'SE')
const description = computed(() => {
  if (selected.value === 'TLD')
    return low.value
      ? '正 Suction Tube 抽取低能 SE；Mirror 将信号偏转向收集区。'
      : '负 Suction Tube 排斥低能 SE；部分高能 BSE 到达 Mirror 后可转换为次级信号。'
  if (signal.value === 'SI')
    return '负 Grid 排斥低能电子。带正电的次级离子通过入口，在负 Converter 非弹性转换后由后端读出。'
  if (selected.value === 'ICE')
    return low.value
      ? '正 Grid 抽取低能 SE，Converter 按手册设为零。'
      : '负 Grid 抑制低能 SE，较高能 BSE 仍可被收集，Converter 按手册设为零。'
  return low.value
    ? '正 Grid 把低能 SE 拉向闪烁体。光经导光传至光电倍增器。'
    : '负 Grid 反射多数低能 SE。能跨过势垒的 BSE 仍可以到达闪烁体。'
})
</script>
<template>
  <figure class="knowledge-plate detector-mechanism">
    <div class="plate-intro">
      <h3>电极怎样筛选信号</h3>
      <p>切换硬件，再比较收集和排斥两种路径。</p>
    </div>
    <div class="plate-actions">
      <button
        v-for="d in ['ETD', 'ICE', 'TLD']"
        :key="d"
        :aria-pressed="selected === d"
        @click="choose(d)"
      >
        {{ d }}
      </button>
      <button
        v-for="m in modes"
        :key="m"
        :aria-pressed="signal === m"
        @click="signal = m"
      >
        {{ m }}
      </button>
    </div>
    <svg
      class="scientific-svg"
      viewBox="0 0 480 276"
      role="img"
      :aria-label="selected + ' ' + signal + ' 电极和粒子路径'"
    >
      <path
        d="M38 201l105-16 128 25-106 19Z M38 201v16l127 26 106-18v-15"
        class="material"
      />
      <text x="35" y="256">样品表面</text>
      <path
        v-if="selected === 'TLD'"
        d="M137 86h79v49l-20 33h-39l-20-33Z M154 25h47v71h-47Z M178 78l82-39 48 8-46 26Z"
        class="shell"
      />
      <g v-else>
        <path d="M267 100l72-63 103 14v34l-95 17-54 36Z" class="shell" />
        <path d="M277 83l29 51m-23-55 29 51m-23-55 29 51" class="dimension" />
        <path d="M325 64l16 40" class="cap-material" />
      </g>
      <path
        :d="selected === 'TLD' ? 'M176 25V188' : 'M90 92l71 107'"
        :class="selected === 'ICE' ? 'ion beam' : 'sem beam'"
      />
      <path
        v-if="selected === 'TLD'"
        :d="
          low
            ? 'M172 196Q148 154 177 119L180 68 261 52'
            : 'M172 196Q208 147 184 91L179 69 261 52'
        "
        :class="[low ? 'se' : 'bse', 'signal-path']"
      />
      <path
        v-else
        :d="
          signal === 'SI'
            ? 'M163 198Q197 116 299 109L331 78 361 68'
            : low
              ? 'M163 198Q234 190 292 108L334 81 370 69'
              : 'M163 198Q224 116 291 106L332 81 375 69'
        "
        :class="[signal === 'SI' ? 'ion' : low ? 'se' : 'bse', 'signal-path']"
      />
      <path
        v-if="!low"
        :d="
          selected === 'TLD'
            ? 'M178 193Q166 143 151 143Q129 147 128 176'
            : 'M162 198Q234 153 259 138Q238 130 215 156'
        "
        class="se dashed"
      />
      <text v-if="!low" x="15" y="150">低能 SE 折返</text>
      <text x="27" y="47">{{ selected }} · {{ signal }}</text>
      <g v-if="selected === 'TLD'">
        <text x="229" y="110">Suction Tube {{ low ? '＋' : '−' }}</text>
        <text x="276" y="32">Mirror</text>
      </g>
      <g v-else>
        <text x="274" y="169">Grid {{ low ? '＋' : '−' }}</text>
        <text x="338" y="124">
          {{
            selected === 'ICE'
              ? signal === 'SI'
                ? 'Converter −'
                : 'Converter 0'
              : '闪烁体'
          }}
        </text>
        <text x="368" y="34">
          {{ selected === 'ICE' ? '转换信号读出' : '光电倍增器' }}
        </text>
      </g>
    </svg>
    <figcaption>
      {{ description }} 曲线示意收集和排斥，差异也受入射角、磁场和能量分布影响。
    </figcaption>
  </figure>
</template>
