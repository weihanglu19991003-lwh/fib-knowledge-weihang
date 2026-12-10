<script setup lang="ts">
import { useId } from 'vue'
import ArrowHead from './figures/ArrowHead.vue'
import InstrumentPlate from './InstrumentPlate.vue'
import { plates } from '../lib/plates'
const props = defineProps<{ kind: string; number: string }>()
const direction = useId()
const plate = plates[props.kind]
</script>
<template>
  <figure class="textbook-figure" :data-plate="kind">
    <InstrumentPlate
      v-if="['columns', 'curtains', 'detectors', 'tem'].includes(kind)"
      :kind="kind"
    />
    <div
      v-else
      class="figure-panels"
      :class="{ 'figure-single': plate.panels.length === 1 }"
    >
      <svg
        v-for="(panel, panelIndex) in plate.panels"
        :key="panel.title"
        viewBox="0 0 360 208"
        class="scientific-svg"
        role="img"
        :aria-label="panel.title"
      >
        <title>{{ panel.title }}</title>
        <defs><ArrowHead v-if="panel.paths.some((path) => path[2])" :id="direction + panelIndex" /></defs>
        <text x="18" y="24" class="panel-title">{{ panel.title }}</text>
        <path
          v-for="([shape, ink, directed], index) in panel.paths"
          :key="index"
          :d="shape"
          :class="ink"
          :marker-end="directed ? 'url(#' + direction + panelIndex + ')' : undefined"
        />
        <text
          v-for="([x, y, label], index) in panel.labels"
          :key="index"
          :x="x"
          :y="y"
          class="small"
        >
          {{ label }}
        </text>
      </svg>
    </div>
    <figcaption class="figure-caption">
      <strong
        ><span class="figure-number">图 {{ number }} · </span
        >{{ plate.title }}</strong
      >
      <span>{{ plate.description }}</span>
    </figcaption>
  </figure>
</template>
