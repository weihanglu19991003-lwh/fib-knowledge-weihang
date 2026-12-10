<script setup lang="ts">
import { useOperation, initial, type Param } from '../../lib/context'
import { fields } from '../../lib/notebook'
import { defaults } from '../../lib/reference-parameters'
const props = defineProps<{ stage: string }>()
const { params, shared } = useOperation()
const imaging = props.stage === 'imaging'
const keys: Param[] = imaging
  ? ['voltage', 'current', 'dwell']
  : ['voltage', 'current', 'segment']
if (!shared.started.value) {
  shared.started.value = true
  if (imaging) shared.apply(defaults['SEM 教学起点'])
}
function change(key: Param, event: Event) {
  params.value[key] = (event.target as HTMLInputElement).value
  shared.source.value = '临时输入'
}
function reset() {
  const example = imaging ? defaults['SEM 教学起点'] : initial
  shared.apply(example)
  if (!imaging) shared.measured.value = false
}
</script>

<template>
  <section class="op-box compact-operation" aria-label="当前操作参数">
    <h3 class="op-title">{{ imaging ? '成像算例' : '当前减薄算例' }}</h3>
    <div class="op-inputs">
      <label v-for="key in keys" :key="key"
        >{{ fields[key]
        }}<input
          type="number"
          step="any"
          :value="params[key]"
          @input="change(key, $event)"
      /></label>
    </div>
    <button @click="reset">恢复教学起点</button>
    <p class="op-note">
      同页计算器共用这些临时值。厚度、补偿角和材料参数可在相应计算器内调整。
    </p>
  </section>
</template>
