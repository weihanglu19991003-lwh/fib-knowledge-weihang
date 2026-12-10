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
const ions = computed(() => signal.value === 'SI')
const tld = computed(() => selected.value === 'TLD')
const collected = computed(() =>
  tld.value
    ? low.value
      ? 'M194 275Q161 240 184 200Q201 173 202 134Q203 104 224 91L357 69'
      : 'M194 275Q257 227 211 179L207 108Q214 91 226 88L357 69'
    : ions.value
      ? 'M194 276Q265 260 343 162L390 127'
      : low.value
        ? 'M194 276Q253 202 343 162L390 127'
        : 'M194 276Q282 254 343 162L390 127',
)
const rejected = computed(() =>
  tld.value
    ? 'M194 275Q177 227 166 221Q142 227 141 251'
    : 'M194 276Q255 242 312 204Q263 199 250 238',
)
const description = computed(() => {
  if (tld.value)
    return low.value
      ? '正 Suction Tube 抽取低能 SE，Mirror 将信号偏转至侧向收集区。'
      : '负 Suction Tube 排斥低能 SE，部分 BSE 到达 Mirror 后转换为次级信号。'
  if (ions.value)
    return '负 Grid 排斥低能电子。带正电的次级离子进入探测头，在负 Converter 转换后读出。'
  if (selected.value === 'ICE')
    return low.value
      ? '正 Grid 抽取低能 SE，Converter 在该模式置零。'
      : '负 Grid 抑制低能 SE，较高能 BSE 可被收集，Converter 在该模式置零。'
  return low.value
    ? '正 Grid 吸引低能 SE。闪烁体发光，经导光送至光电倍增器。'
    : '负 Grid 抑制多数低能 SE。能跨过势垒的 BSE 仍可在闪烁体中产生读出。'
})
</script>

<template>
  <figure class="knowledge-plate detector-mechanism">
    <div class="plate-intro">
      <h3>电极怎样筛选信号</h3>
      <p>从样品沿箭头读到入口电极，再看信号在哪里被转换或收集。</p>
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
      class="scientific-svg mechanism-section"
      viewBox="0 0 570 348"
      role="img"
      :aria-label="selected + ' ' + signal + ' 的电极和信号路径'"
    >
      <defs>
        <marker
          id="electrode-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="7.5"
          refY="4"
          viewBox="0 0 8 8"
          orient="auto"
        >
          <path d="M0 0l8 4-8 4 2-4Z" fill="context-stroke" />
        </marker>
      </defs>
      <path
        d="M50 280l105-17 146 22-103 23Z M50 280v14l148 25 103-20v-14"
        class="material"
      />
      <path d="M172 278l22-6 27 4-24 7Z" class="cap-material" />
      <text x="51" y="330" class="small">样品表面</text>
      <g v-if="tld">
        <path
          d="M150 49h111v91l-13 12v44l-20 24h-65l-19-23v-45l-13-12V49Z"
          class="shell"
        />
        <path d="M171 53h62v73l-16 25v55h-36v-55l-10-24Z" class="cavity" />
        <path
          d="M144 146h25v11h-25m73-11h31v11h-31M152 185h29m36 0h22"
          class="annotation"
        />
        <path d="M175 171h10v45h-10m38-45h10v45h-10Z" class="sensor" />
        <path d="M221 86l111-36h79v31h-63l-116 33Z" class="shell" />
        <path d="M218 82l20 15-10 11-20-15Z" class="cap-material" />
        <path d="M355 58h32v19h-32Z" class="sensor" />
        <path d="M413 69h28m-212 127h72m-33-104h37" class="annotation" />
        <text x="450" y="74" class="small">信号收集</text>
        <text x="306" y="201" class="small">
          Suction Tube {{ low ? '＋' : '−' }}
        </text>
        <text x="311" y="111" class="small">Mirror</text>
        <text x="62" y="147" class="small">物镜极靴</text>
        <path d="M113 149h30" class="annotation" />
        <path
          d="M198 63v209"
          class="sem beam"
          marker-end="url(#electrode-arrow)"
        />
      </g>
      <g v-else>
        <g transform="translate(343 162) rotate(-36)">
          <path d="M3-20h66l13 7h55v26H82l-13 7H3Z" class="shell" />
          <path d="M1-16h67v32H1Z" class="cavity" />
          <path d="M-3-20v40m6-38v36m5-36v36" class="annotation" />
          <path d="M20-15h6v30h-6Zm42 0h8v30h-8Z" class="sensor" />
          <path d="M71-8h51v16H71Z" class="cap-material" />
          <path d="M122-10h17v20h-17Z" class="sensor" />
        </g>
        <path d="M338 174v23h29m27-72h79m-30-51h67" class="annotation" />
        <text x="374" y="203" class="small">Grid {{ low ? '＋' : '−' }}</text>
        <text x="466" y="149" class="small">
          {{
            selected === 'ICE'
              ? ions
                ? 'Converter −'
                : 'Converter 0'
              : '闪烁体'
          }}
        </text>
        <text x="416" y="60" class="small">
          {{ selected === 'ICE' ? '信号读出' : '光电倍增' }}
        </text>
        <path
          d="M117 87l73 181"
          :class="ions ? 'ion beam' : 'sem beam'"
          marker-end="url(#electrode-arrow)"
        />
      </g>
      <path
        :d="collected"
        :class="[ions ? 'ion' : low ? 'se' : 'bse', 'signal-path']"
        marker-end="url(#electrode-arrow)"
      />
      <path
        v-if="!low"
        :d="rejected"
        class="se dashed"
        marker-end="url(#electrode-arrow)"
      />
      <text v-if="!low" :x="tld ? 20 : 260" :y="tld ? 244 : 263" class="small">
        低能 SE 折返
      </text>
      <text x="26" y="40" class="strong">{{ selected }} · {{ signal }}</text>
    </svg>
    <figcaption>
      {{ description }} 轨迹定性示意。箭头端点对应入口、转换面或收集区。
    </figcaption>
  </figure>
</template>
