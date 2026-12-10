<script setup lang="ts">
type Field = [string, string, number, number, number?]
defineProps<{ fields: Field[]; values: Record<string, number> }>()
const emit = defineEmits<{ change: [key: string, value: number] }>()
</script>
<template>
  <div class="op-inputs">
    <label v-for="[key, label, min, max, step] in fields" :key="key">
      <span>{{ label }}</span
      ><input
        type="number"
        :value="Number.isFinite(values[key]) ? values[key] : ''"
        :min="min"
        :max="max"
        :step="step ?? 'any'"
        @input="
          emit('change', key, ($event.target as HTMLInputElement).valueAsNumber)
        "
      />
    </label>
  </div>
</template>
