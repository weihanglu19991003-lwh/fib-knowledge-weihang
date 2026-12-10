<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  blank,
  bindNotebook,
  fields,
  records,
  defaults,
  saveEntries,
  encodeJson,
  encodeCsv,
  decodeJson,
  decodeCsv,
  type Entry,
} from '../../lib/notebook'
const props = defineProps<{ stage: string; all?: boolean }>()
const stage = ref(props.stage),
  notice = ref(''),
  pending = ref<Entry[]>([])
const visible = computed(() =>
  records.value.filter((r) => props.all || r.stage === stage.value),
)
const reference = computed(() => defaults[stage.value] ?? {})
const draft = ref(blank(stage.value))
function reset() {
  draft.value = {
    ...blank(stage.value),
    ...reference.value,
    name: stage.value + '记录',
  }
  notice.value = ''
}
watch(
  () => props.stage,
  (s) => {
    stage.value = s
  },
)
watch(stage, reset, { immediate: true })
let unbind: (() => void) | undefined
onMounted(() => {
  unbind = bindNotebook((s) => (notice.value = s))
})
onUnmounted(() => unbind?.())
async function save(copy = false) {
  try {
    const row = {
      ...draft.value,
      id: copy || !draft.value.id ? crypto.randomUUID() : draft.value.id,
    }
    await saveEntries([row])
    draft.value = row
    notice.value = '已保存在此浏览器'
  } catch (e) {
    notice.value = String(e)
  }
}
function backup(csv: boolean) {
  const blob = new Blob(
    [csv ? encodeCsv(records.value) : encodeJson(records.value)],
    { type: csv ? 'text/csv;charset=utf-8' : 'application/json' },
  )
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = 'fib-notebook.' + (csv ? 'csv' : 'json')
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
async function loadFile(event: Event) {
  const input = event.target as HTMLInputElement,
    file = input.files?.[0]
  pending.value = []
  if (!file) return
  try {
    if (file.size > 8e6) throw Error('备份限 8 MB')
    const raw = await file.text()
    pending.value = file.name.toLowerCase().endsWith('.csv')
      ? decodeCsv(raw)
      : decodeJson(raw)
    notice.value =
      '已核对 ' +
      pending.value.length +
      ' 条；确认后合并，相同 ID 使用文件版本。'
  } catch (e) {
    notice.value = String(e)
  }
  input.value = ''
}
async function restore() {
  try {
    await saveEntries(pending.value)
    pending.value = []
    notice.value = '备份已合并'
  } catch (e) {
    notice.value = String(e)
  }
}
</script>
<template>
  <details class="op-box notebook">
    <summary>个人记录与备份 · {{ stage }}</summary>
    <p class="op-note">
      记录保存在当前浏览器和站点。导出包含所有阶段，可在其他设备恢复。导入 CSV
      时可将列设为文本，保留原始备注。
    </p>
    <label v-if="all">操作类别<input v-model="stage" /></label>
    <p v-if="reference.source">
      默认案例 · {{ reference.source }}：{{ reference.voltage }} kV，{{
        reference.current
      }}
      pA，{{ reference.pattern || reference.detector }}。
    </p>
    <div class="op-actions">
      <button v-for="r in visible" :key="r.id" @click="draft = { ...r }">
        {{ r.name }}
      </button>
    </div>
    <div class="op-inputs">
      <label v-for="(label, key) in fields" :key="key"
        ><span>{{ label }}</span
        ><input v-model="draft[key]" :aria-label="label"
      /></label>
    </div>
    <div class="op-actions">
      <button @click="save()">保存个人配方</button
      ><button @click="save(true)">另存为新配方</button
      ><button @click="reset">回到默认草稿</button>
    </div>
    <div class="op-actions">
      <button @click="backup(false)">导出全部 JSON</button
      ><button @click="backup(true)">导出全部 CSV</button
      ><label
        >导入 CSV / JSON
        <input type="file" accept=".csv,.json" @change="loadFile"
      /></label>
    </div>
    <button v-if="pending.length" @click="restore">
      确认合并 {{ pending.length }} 条
    </button>
    <p role="status">{{ notice }}</p>
  </details>
</template>
