<script setup lang="ts">
const samples = [
  {
    name: '块体',
    shape: 'M31 98l78 -30 85 27v45l-81 30-82-27Z',
    face: 'M31 98l82 27 81-30M113 125v45',
    lines: ['M111 96q-14 15-49 27', 'M111 96v54', 'M111 96q19 17 57 28'],
    note: '热流向多个方向扩散',
  },
  {
    name: '厚薄片',
    shape: 'M36 124l18 -12V65l97 -25 12 8v57l17 7v15l-126 35-18-8Z',
    face: 'M54 65l12 7 97-24M66 72v58l-12-7m12 7 97-25',
    lines: ['M110 75q-2 20-35 44', 'M111 76q9 17 35 26'],
    note: '较大截面连接基体',
  },
  {
    name: '悬空超薄片',
    shape: 'M32 121l18-7v-19l102-25 5 3v49l-104 26-3-2v-12l-18 7Z',
    face: 'M53 100l99-25m-99 25v46',
    lines: ['M124 98l-61 19', 'M119 106l-56 19'],
    note: '热流汇入狭小焊点',
  },
  {
    name: '微柱 / 纳米柱',
    shape:
      'M51 140l55-21 62 16-53 22Z M94 119l3-66q15-9 30 0l4 67q-18 13-37-1Z',
    face: 'M97 53q15 9 30 0',
    lines: [
      'M106 61l-3 58',
      'M117 62l3 56',
      'M110 123l-33 13',
      'M117 124l31 11',
    ],
    note: '窄柱颈限制轴向热流',
  },
]
</script>
<template>
  <figure class="textbook-figure">
    <div class="op-views">
      <svg
        v-for="(s, i) in samples"
        viewBox="0 0 230 206"
        class="scientific-svg"
        role="img"
        :aria-label="s.name + '的热传导路径'"
      >
        <text x="13" y="23" class="panel-title">{{ s.name }}</text>
        <path :d="s.shape" class="material" />
        <path :d="s.face" class="instrument" />
        <g
          :transform="
            'translate(' +
            (i === 3 ? 111 : i === 2 ? 124 : 110) +
            ' ' +
            [92, 73, 95, 53][i] +
            ')'
          "
        >
          <path d="M-34 -42L-3 -1l-4-13Z" class="damage-fill" />
          <ellipse rx="9" ry="3.4" class="cap-material" />
        </g>
        <path v-for="l in s.lines" :d="l" class="se curve" />
        <path v-if="i === 2" d="M43 110l11-3v30l-11 3Z" class="cap-material" />
        <text x="13" y="190" class="small">{{ s.note }}</text>
      </svg>
    </div>
    <figcaption class="figure-caption">
      <strong>入射束与散热路径</strong
      >橙色为能量输入，青绿线沿样品通向支撑。热阻同时取决于导热率、通路长度、有效截面和接触界面。
    </figcaption>
  </figure>
</template>
