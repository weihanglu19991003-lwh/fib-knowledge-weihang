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
function change(key: Param, event: Event) {
  params.value[key] = (event.target as HTMLInputElement).value
  shared.source.value = '临时输入'
}
function reset() {
  if (imaging) shared.apply(defaults['SEM 教学起点'])
  else {
    shared.apply({ ...initial, source: '教材算例' }, true)
    shared.measured.value = false
  }
}
</script>

<template>
  <section class="op-box compact-operation" aria-label="当前操作参数">
    <div class="op-title">{{ imaging ? 'SEM 电子束' : '当前减薄参数' }}</div>
    <p class="op-note">
      {{
        imaging
          ? '340 pA 是教学初值。要跟随西湖 UX 找样案例，选 400 pA。'
          : '80 pA 用于复算教材中的功率。跟随西湖 UX 精减薄案例时，选 90 pA。'
      }}
    </p>
    <div class="op-actions">
      <button
        v-for="name in imaging
          ? ['SEM 找样', 'SEM 教学起点']
          : ['粗减薄', '中间减薄', '精减薄', '5 kV 清理', '2 kV 清理']"
        :key="name"
        @click="shared.apply(defaults[name])"
      >
        {{ name }} · {{ defaults[name].current }} pA
      </button>
    </div>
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
    <p v-if="!imaging" class="op-note">
      当前图形 {{ params.pattern }} · 单点驻留
      {{ params.dwell || '—' }} µs。清理案例载入 0.1
      µs，其他阶段保留当前驻留。单次开束时间由你设置。
      <span v-if="!params.k"
        >请<a href="#fine-z">核对这一档的材料 K</a>，再估算体积。</span
      >
    </p>
    <button @click="reset">恢复教学起点</button>
    <p class="op-note">
      {{
        imaging
          ? '只联动下方 SEM 取像。离子成像单独计算。'
          : '本次会话的加工工具共用这些值。刷新恢复教学初值。'
      }}
    </p>
  </section>
</template>
