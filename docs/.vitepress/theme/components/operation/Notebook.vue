<script setup lang="ts">
import { defaults } from '../../lib/reference-parameters'
import { useOperation } from '../../lib/context'
import { checkNumbers } from '../../lib/notebook'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  blank,
  bindNotebook,
  fields,
  records,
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
const { snapshot, shared } = useOperation()
const search = ref(''),
  device = ref(''),
  material = ref(''),
  status = ref(''),
  advanced = ref(false),
  deleting = ref(false),
  policy = ref('覆盖同 ID')
const visible = computed(() =>
  records.value.filter(
    (r) =>
      (props.all || r.stage === stage.value) &&
      (!device.value || r.device === device.value) &&
      (!material.value || r.material === material.value) &&
      (!status.value || r.status === status.value) &&
      (r.name + r.note).toLowerCase().includes(search.value.toLowerCase()),
  ),
)
const common = computed(
  () =>
    [
      'name',
      'device',
      'material',
      'voltage',
      'current',
      stage.value.includes('找样') ? 'detector' : 'pattern',
      'segment',
      'source',
      'status',
      'result',
    ] as (keyof typeof fields)[],
)
function fillCurrent() {
  draft.value = {
    ...draft.value,
    ...snapshot(stage.value),
    id: draft.value.id,
    name: draft.value.name,
  }
}
function apply() {
  try {
    checkNumbers(draft.value)
    shared.apply(draft.value, !!draft.value.targetThickness)
    notice.value = '已应用到共享操作参数'
  } catch (e) {
    notice.value = String(e)
  }
}
function editField(key: keyof typeof fields) {
  if (follow.value && key in shared.values)
    shared.values[key as keyof typeof shared.values] = draft.value[key]
}
function toggleFollow() {
  follow.value = !follow.value
  if (follow.value) fillCurrent()
}
async function erase() {
  try {
    await saveEntries([], [draft.value.id])
    reset()
    deleting.value = false
    notice.value = '已删除个人记录'
  } catch (e) {
    notice.value = String(e)
  }
}
const follow = ref(true)
function openRow(r: Entry) {
  follow.value = false
  deleting.value = false
  draft.value = { ...r }
}
watch(
  () => ({ ...shared.values }),
  (v) => {
    if (follow.value) Object.assign(draft.value, v)
  },
)
const reference = computed(() => defaults[stage.value] ?? {})
const draft = ref(snapshot(stage.value))
function copyReference() {
  follow.value = false
  deleting.value = false
  draft.value = {
    ...blank(stage.value),
    ...reference.value,
    name: stage.value + ' · 案例副本',
  }
}
function reset() {
  deleting.value = false
  follow.value = true
  draft.value = {
    ...snapshot(stage.value),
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
      updated: new Date().toISOString(),
      id: copy || !draft.value.id ? crypto.randomUUID() : draft.value.id,
    }
    await saveEntries([row])
    deleting.value = false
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
      '已核对 ' + pending.value.length + ' 条；请在预览中选择同 ID 处理方式。'
  } catch (e) {
    notice.value = String(e)
  }
  input.value = ''
}
async function restore() {
  try {
    await saveEntries(pending.value, [], policy.value === '保留本机')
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
      时可将列设为文本，保留原始备注。LocalStorage 配额由浏览器决定，通常为数
      MiB，跨设备请手动导入备份。
    </p>
    <label v-if="all">操作类别<input v-model="stage" /></label>
    <p v-if="reference.source">
      默认案例 · {{ reference.source }}：{{ reference.voltage }} kV，{{
        reference.current
      }}
      pA，{{ reference.pattern || reference.detector }}。
    </p>
    <div class="op-inputs">
      <label>搜索配方<input v-model="search" /></label
      ><label
        >筛选材料<select v-model="material">
          <option value="">全部</option>
          <option
            v-for="m in [
              ...new Set(records.map((r) => r.material).filter(Boolean)),
            ]"
          >
            {{ m }}
          </option>
        </select></label
      ><label
        >筛选设备<select v-model="device">
          <option value="">全部</option>
          <option
            v-for="d in [
              ...new Set(records.map((r) => r.device).filter(Boolean)),
            ]"
          >
            {{ d }}
          </option>
        </select></label
      ><label
        >验证状态筛选<select v-model="status">
          <option value="">全部</option>
          <option
            v-for="s in [
              ...new Set(records.map((r) => r.status).filter(Boolean)),
            ]"
          >
            {{ s }}
          </option>
        </select></label
      >
    </div>
    <div class="op-actions">
      <button v-for="r in visible" :key="r.id" @click="openRow(r)">
        {{ r.name }}
      </button>
    </div>
    <div class="op-inputs">
      <label
        v-for="key in advanced
          ? (Object.keys(fields) as (keyof typeof fields)[])
          : common"
        :key="key"
        ><span>{{ fields[key] }}</span
        ><input
          v-model="draft[key]"
          @input="editField(key)"
          :aria-label="fields[key]"
      /></label>
    </div>
    <div class="op-actions">
      <button @click="advanced = !advanced">
        {{ advanced ? '收起高级字段' : '展开高级字段' }}</button
      ><button @click="toggleFollow">
        {{ follow ? '共享操作参数 · 解除联动' : '独立草稿 · 恢复联动' }}</button
      ><button @click="fillCurrent">取当前整套参数</button
      ><button @click="apply">应用到当前操作</button
      ><button v-if="draft.id" @click="deleting = true">删除此配方</button
      ><button v-if="deleting" @click="erase">确认删除配方</button
      ><button v-if="deleting" @click="deleting = false">取消删除</button
      ><button @click="save()">保存个人配方</button
      ><button @click="save(true)">另存为新配方</button
      ><button @click="reset">回到当前参数草稿</button
      ><button v-if="reference.source" @click="copyReference">
        恢复本阶段参考配方副本
      </button>
    </div>
    <div class="op-actions">
      <button @click="backup(false)">导出全部 JSON</button
      ><button @click="backup(true)">导出全部 CSV</button
      ><label
        >导入 CSV / JSON
        <input type="file" accept=".csv,.json" @change="loadFile"
      /></label>
    </div>
    <p v-if="pending.length">
      导入预览：{{
        pending
          .slice(0, 6)
          .map((r) => r.name)
          .join('、')
      }}；已有 ID
      {{ pending.filter((r) => records.some((x) => x.id === r.id)).length }}
      个。<select v-model="policy">
        <option>覆盖同 ID</option>
        <option>保留本机</option>
      </select>
    </p>
    <button v-if="pending.length" @click="restore">
      确认合并 {{ pending.length }} 条
    </button>
    <p role="status">{{ notice }}</p>
  </details>
</template>
