<script setup lang="ts">
defineProps<{ kind: 'patterns' | 'redeposition' | 'aperture' }>()
const patterns = [
  {
    label: 'Rectangle',
    caption: '覆盖矩形区域',
    scan: 'M49 83h156v9H49v9h156v9H49v9h156v9H49',
    floor: 'M49 83h156v45H49Z',
  },
  {
    label: 'RCS',
    caption: '体积去除，打开观察槽',
    scan: 'M49 128h156v-9H49v-9h156v-9H49v-9h156v-9H49',
    floor: 'M49 83h156v45H49Z',
  },
  {
    label: 'CCS',
    caption: '从打开的槽侧推进到目标面',
    scan: 'M49 125h156m-156-14h156m-156-14h156m-156-14h156',
    floor: 'M49 83h156v45H49Z',
  },
]
</script>
<template>
  <figure class="knowledge-plate">
    <div v-if="kind === 'patterns'" class="beam-panels lens-panels">
      <svg
        v-for="(p, i) in patterns"
        :key="p.label"
        class="scientific-svg"
        viewBox="0 0 265 202"
        role="img"
        :aria-label="p.label + ' 加工区域'"
      >
        <text x="15" y="26" class="strong">{{ p.label }}</text>
        <path
          class="material"
          d="M25 71l35-24h179l-33 25Z M25 71v78l181 12v-89Z M206 72l33-25v86l-33 28Z"
        />
        <path :d="p.floor" :class="i ? 'cavity' : 'cap-material'" />
        <path :d="p.scan" class="ion" />
        <path
          v-if="i === 2"
          d="M230 130V82l-4 9m4-9 4 9M51 77h140"
          class="ion"
        />
        <path v-if="i === 1" d="M49 130h158v16H50Z" class="shell" />
        <text x="15" y="184" class="small">{{ p.caption }}</text>
      </svg>
    </div>
    <svg
      v-else-if="kind === 'redeposition'"
      class="scientific-svg"
      viewBox="0 0 490 264"
      role="img"
      aria-label="敞开区域逸出和深槽侧壁再沉积"
    >
      <text x="21" y="29" class="strong">为什么深槽容易回填</text>
      <path
        class="material"
        d="M32 101h61v52h112v-52h46v91h68v-91h124v112H32Z"
      />
      <path
        class="shell"
        d="M32 101l33-20h61l-33 20Zm173 0 33-20h46l-33 20Zm114 0 33-20h124l-33 20Z"
      />
      <path d="M148 58v93m-4-9 4 9 4-9m132-84v128m-4-9 4 9 4-9" class="ion" />
      <path
        d="M151 149Q162 81 187 45m-3 9 3-9-9 5M286 185q27-44 33-43m-8 2 8-2-3 8"
        class="bse curve"
      />
      <path d="M313 163q-11-4-7-13l13-15v43Z" class="damage-fill" />
      <path d="M319 153l38 10h84" class="guide-line" />
      <text x="350" y="154" class="small">侧壁回填</text>
      <text x="45" y="240">敞开槽 · 逸出</text>
      <text x="251" y="240">高深宽比 · 截留</text>
    </svg>
    <div v-else class="beam-panels">
      <svg
        v-for="(label, i) in ['小孔径 · 近轴照明', '大孔径 · 边缘光线参与']"
        :key="label"
        class="scientific-svg"
        viewBox="0 0 260 205"
        role="img"
        :aria-label="label"
      >
        <text x="15" y="27" class="strong">{{ label }}</text>
        <path
          class="shell"
          :d="
            i
              ? 'M28 66h55v9H28Zm149 0h55v9h-55Z'
              : 'M28 66h87v9H28Zm117 0h87v9h-87Z'
          "
        />
        <path
          class="electron-cloud"
          d="M49 111Q130 87 211 111Q130 135 49 111Z"
        />
        <path d="M130 45v137M51 167h158" class="guide-line" />
        <path
          v-for="n in [-1, 1]"
          :key="n"
          :d="
            'M' +
            (130 + n * (i ? 42 : 10)) +
            ' 46V109L' +
            (130 + n * (i ? -7 : 0)) +
            ' 167'
          "
          class="sem beam"
        />
        <path v-if="i" d="M113 45v64l17 58 17-58V45" class="sem fine" />
        <path d="M70 168h124v15H70Z" class="material" />
      </svg>
    </div>
    <figcaption>
      {{
        kind === 'patterns'
          ? '浅色区显示目标区域，橙线为访问顺序的概念示意。RCS 先打开空间，CCS 让处理前沿逐行靠近待保留面。'
          : kind === 'redeposition'
            ? '蓝紫曲线代表溅射物的飞行方向。截留比例随槽形、材料、入射角和前沿推进改变。'
            : '小孔径减少大角度光线；更大孔径增加可通过的电流，也使边缘光线的聚焦误差更明显。'
      }}
    </figcaption>
  </figure>
</template>
