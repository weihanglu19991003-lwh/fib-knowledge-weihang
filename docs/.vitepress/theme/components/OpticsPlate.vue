<script setup lang="ts">
defineProps<{ kind: 'columns' | 'objectives' | 'aberrations' }>()
const columns = [
  {
    title: '电子柱 · 磁透镜聚焦',
    labels: [
      'Schottky 发射尖端',
      '引出极 / 加速极',
      '聚光镜 · 缩小源像',
      '物镜光阑 · 限制孔角',
      '消像散 / 扫描偏转',
      '物镜线圈与极靴',
      '样品面与工作距离',
    ],
  },
  {
    title: 'Ga⁺ 柱 · 静电透镜聚焦',
    labels: [
      '液态镓 / 钨针尖',
      '引出极 / 加速极',
      '静电透镜 · 成像',
      '可换孔条 · 选电流',
      '消像散 / 多极偏转',
      '末级静电透镜',
      '样品面与束腰',
    ],
  },
]
const heights = [42, 83, 132, 182, 219, 268, 323]
const objectives = [
  {
    title: '外置样品 Out-lens',
    sample: 127,
    body: '样品在极靴下方，侧向留出大样品、倾转及探测器的空间。',
  },
  {
    title: '间隙内样品 In-lens',
    sample: 93,
    body: '样品处于上下极靴之间的强场内。短焦距降低像差，极靴间隙限制试样尺寸。',
  },
  {
    title: '半浸没 Semi-in-lens',
    sample: 110,
    body: '极靴把边缘场伸至镜筒外。下方开放，仍可在较强物镜场中成像。',
  },
  {
    title: '电磁与静电复合',
    sample: 122,
    body: '磁透镜与近样品减速电场叠加。柱内保持较高能量，电子到表面时着陆能较低。',
  },
]
</script>
<template>
  <figure class="knowledge-plate optics-plate" :data-optics="kind">
    <template v-if="kind === 'columns'">
      <div class="optic-grid">
        <svg
          v-for="(col, i) in columns"
          :key="col.title"
          class="scientific-svg"
          viewBox="0 0 316 347"
          role="img"
          :aria-label="col.title"
        >
          <text x="13" y="19" class="strong">{{ col.title }}</text>
          <path
            d="M30 30H135V242L122 265V284L101 300H68L47 284V263L30 243Z"
            class="shell"
          />
          <path
            d="M48 36h68v197l-11 22v22l-13 12H76l-13-12v-22l-15-22Z"
            class="cavity"
          />
          <path
            v-if="i === 0"
            d="M66 32L84 53L100 32M75 36Q84 47 94 36"
            class="instrument"
          />
          <g v-else>
            <path d="M75 32h18l-9 22Z" class="cap-material" />
            <path d="M69 36Q73 43 80 46l4 9 5-11q8-3 9-8" class="ion" />
          </g>
          <path
            d="M49 68h22l4 7H49Zm68 0H97l-4 7h24Z M48 84h26v5H48Zm69 0H94v5h23Z"
            class="sensor"
          />
          <template v-if="i === 0">
            <path
              d="M40 111h23v13l12 10v13l-27-12-8-6Zm87 0h-23v13l-12 10v13l27-12 8-6Z"
              class="shell"
            />
            <path
              d="M36 246h27l13 19v17l-20-10-14-16Zm96 0h-27l-13 19v17l20-10 14-16Z"
              class="sensor"
            />
            <path
              d="M47 116v12m4-12v14m4-14v16m59-16v14m5-14v12"
              class="annotation"
            />
          </template>
          <template v-else>
            <path
              v-for="y in [117, 128, 139, 252, 264, 276]"
              :key="y"
              :d="'M47 ' + y + 'h24v5H47Zm70 0H96v5h21Z'"
              class="sensor"
            />
            <path d="M32 101H16v-9m118 65h13v-8" class="instrument" />
          </template>
          <path d="M45 178h35v5H45Zm77 0H88v5h34Z" class="cap-material" />
          <path
            d="M58 201l11 3v9l-11-3Zm51 0-11 3v9l11-3Zm-51 22 11-3v8l-11 3Zm51 0-11-3v8l11 3Z"
            class="sensor"
          />
          <path
            d="M84 54Q66 110 70 133L85 164L81 180L68 259Q68 270 74 278L84 317M84 54Q101 110 98 133L83 164L87 180L100 259Q100 270 94 278L84 317"
            :class="i ? 'ion fine' : 'sem fine'"
          />
          <g v-if="i === 1">
            <path d="M68 149h5v12h-5Zm29 0h5v12h-5Z" class="sensor" />
            <path d="M84 149q6 15 17 28" class="ion dashed fine" />
            <path d="M103 157h56l4-1h5" class="annotation" />
            <text x="172" y="160" class="small">停束偏转 → 孔条</text>
          </g>
          <path d="M52 318h65l9 5H43Z M43 323h83v5H43Z" class="material" />
          <path
            v-if="i === 0"
            d="M113 292h9m-4 0v24m-5 0h9"
            class="dimension"
          />
          <g v-for="(label, j) in col.labels" :key="label">
            <path
              :d="'M' + (j === 0 ? 99 : 128) + ' ' + heights[j] + 'H148'"
              class="annotation"
            />
            <text x="155" :y="heights[j] + 4" class="small">{{ label }}</text>
          </g>
        </svg>
      </div>
      <figcaption>
        源、选束、偏转和末级聚焦的通用功能剖面。成对实线表示束包络。镓柱两侧支管表示分级抽气，虚线为停束时偏离通孔的束路。中间交叉点与器件间距用于读图。Helios
        的扫描实现和选件见设备对照表。
      </figcaption>
    </template>
    <template v-else-if="kind === 'objectives'">
      <div class="optic-grid">
        <div v-for="(m, i) in objectives" :key="m.title">
          <svg
            viewBox="0 0 270 155"
            class="scientific-svg"
            role="img"
            :aria-label="m.title"
          >
            <text x="12" y="21" class="strong">{{ m.title }}</text>
            <g v-if="i === 0">
              <path
                d="M34 34h68l19 14v8l-32-9H44v13h54l20 6v8l-29-6H34ZM235 34h-68l-19 14v8l32-9h45v13h-54l-20 6v8l29-6h55Z"
                class="shell"
              />
              <ellipse cx="134" cy="61" rx="22" ry="18" class="magnetic-zone" />
            </g>
            <g v-else-if="i === 1">
              <path
                d="M34 34h68l19 19v16l-31-9H34Zm201 0h-68l-19 19v16l31-9h56Z"
                class="shell"
              />
              <ellipse cx="134" cy="87" rx="23" ry="26" class="magnetic-zone" />
            </g>
            <g v-else>
              <path
                d="M34 34h69l18 14v27l-15-6V53H51v12l28 11v7L34 69Zm201 0h-69l-18 14v27l15-6V53h55v12l-28 11v7l45-14Z"
                class="shell"
              />
              <path
                :d="
                  i === 2
                    ? 'M98 69Q101 104 134 116Q168 105 173 69Q143 81 135 71Q124 83 98 69Z'
                    : 'M106 68Q109 90 134 97Q158 90 164 68Q133 80 106 68Z'
                "
                class="magnetic-zone"
              />
            </g>
            <path d="M44 39h45v14H44Zm181 0h-46v14h46Z" class="cap-material" />
            <path
              v-if="i === 1"
              d="M34 128h65l22-17v-9l-31 9H34Zm201 0h-66l-21-17v-9l31 9h56Z"
              class="shell"
            />

            <path
              v-if="i === 3"
              d="M85 116q49-23 99 0m-92-8q43-26 84 0m-73-10q31-23 63 0"
              class="ion dashed fine"
            />
            <path
              :d="
                'M122 33Q119 55 123 65L134 ' +
                (m.sample - 2) +
                'L145 65Q149 55 146 33'
              "
              class="sem"
            />
            <path
              :d="'M110 ' + m.sample + 'h50l8 4h-66Zm-8 4h66v5h-66Z'"
              class="material"
            />
          </svg>
          <p>{{ m.body }}</p>
        </div>
      </div>
      <figcaption>
        灰蓝为样品，灰色为极靴，金色为励磁线圈截面。淡蓝区表示强轴向磁场的大致范围，橙色虚线标记等势线。四图共用朝下的光轴。
      </figcaption>
    </template>
    <template v-else>
      <div class="optic-grid">
        <svg
          v-for="(title, i) in ['球差 · 不同孔角', '色差 · 不同能量']"
          :key="title"
          viewBox="0 0 300 155"
          class="scientific-svg"
          role="img"
          :aria-label="title"
        >
          <text x="12" y="20" class="strong">{{ title }}</text>
          <path d="M13 84h270" class="guide-line" />
          <path d="M96 32Q80 83 96 137Q112 84 96 32Z" class="electron-cloud" />
          <path
            :d="
              i
                ? 'M16 55H92Q98 55 104 57L241 84L280 92'
                : 'M16 64H91Q98 64 104 65L241 84L281 90'
            "
            class="sem"
          />
          <path
            :d="
              i
                ? 'M16 55H92Q98 55 104 58L190 84L279 112'
                : 'M16 40H91Q98 40 104 43L190 84L279 126'
            "
            class="ion"
          />
          <path d="M190 80v12m51-12v12" class="dimension" />
          <text x="128" y="142" class="small">
            {{ i ? '低能（橙）焦点较近' : '大孔角（橙）焦点较近' }}
          </text>
        </svg>
      </div>
      <figcaption>
        同一透镜激励下的子午射线，电子从左向右传播。球差比较同能电子，色差比较同一入射高度的两种能量。样品只有一个焦面，焦点沿轴分开就会产生横向展宽。
      </figcaption>
    </template>
  </figure>
</template>
<style scoped>
.magnetic-zone {
  fill: color-mix(in srgb, var(--fib-sem) 16%, transparent);
  stroke: var(--fib-sem);
  stroke-width: 0.8;
  stroke-dasharray: 3 2;
}
.optic-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.optic-grid p {
  margin: 0.35rem 0 0.7rem;
  font-size: 0.92rem;
}
@media (max-width: 680px) {
  .optic-grid {
    grid-template-columns: 1fr;
  }
}
</style>
