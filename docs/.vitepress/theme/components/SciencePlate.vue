<script setup lang="ts">
import InstrumentPlate from './InstrumentPlate.vue'
import { plates } from '../lib/plates'
const props = defineProps<{ kind: string; number: string }>()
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
        v-for="panel in plate.panels"
        :key="panel.title"
        viewBox="0 0 360 208"
        class="scientific-svg"
        role="img"
        :aria-label="panel.title"
      >
        <title>{{ panel.title }}</title>
        <text x="18" y="24" class="panel-title">{{ panel.title }}</text>
        <path
          v-for="([shape, ink], index) in panel.paths"
          :key="index"
          :d="shape"
          :class="ink"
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
