<script setup lang="ts">
import { ref } from 'vue'
defineProps<{ width: number }>()
const enlarged = ref(false)
</script>
<template>
  <div class="detail-panel">
    <button :aria-expanded="enlarged" @click="enlarged = !enlarged">
      {{ enlarged ? '还原全图' : '放大细节' }}
      <span v-if="enlarged">· 左右滑动查看</span>
    </button>
    <div
      class="viewport"
      :tabindex="enlarged ? 0 : undefined"
      :class="{ enlarged }"
    >
      <div :style="enlarged ? { minWidth: width + 'px' } : undefined">
        <slot />
      </div>
    </div>
  </div>
</template>
<style scoped>
.detail-panel {
  min-width: 0;
  container-type: inline-size;
}
button {
  display: none;
  color: var(--vp-c-brand-1);
  font-size: 0.86rem;
  margin-inline: 0.6rem;
  padding: 0.5rem 0.4rem;
  min-height: 40px;
}
@container (max-width:540px) {
  button {
    display: block;
  }
  .viewport {
    overflow-x: auto;
    overscroll-behavior-inline: contain;
  }
  .enlarged :deep(.detector-section text) {
    font-size: 15px !important;
  }
}
</style>
