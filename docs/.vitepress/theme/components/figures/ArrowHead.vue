<script setup lang="ts">
withDefaults(defineProps<{ id: string; size?: number }>(), { size: 8 })
</script>

<template>
  <marker
    :id="id"
    :markerWidth="size"
    :markerHeight="size * 0.65"
    viewBox="0 0 10 6"
    refX="9.6"
    refY="3"
    orient="auto"
    markerUnits="userSpaceOnUse"
  >
    <path d="M0 .2 10 3 0 5.8 2.15 3Z" fill="context-stroke" />
  </marker>
</template>
