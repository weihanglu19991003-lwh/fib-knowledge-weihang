<script setup lang="ts">
import { computed, ref } from 'vue'
import { useOperation } from '../../lib/context'
import {
  fields,
  records,
  saveEntries,
  encodeCsv,
  encodeJson,
  decodeCsv,
  decodeJson,
  type Entry,
} from '../../lib/notebook'
import {
  referenceMaterials,
  materialStage,
  materialColumns,
  differences,
  materialRow,
  download,
} from '../../lib/materials'
import { numberText as f } from '../../lib/operations'
const emit = defineEmits<{ adopt: [number, string] }>()
const { params: p, snapshot, shared } = useOperation()
const positive = (s: string) => (Number(s) > 0 ? Number(s) : NaN)
const show = (n: number) => (Number.isFinite(n) ? f(n) : '—')
const q = ref(''),
  desc = ref(false),
  msg = ref(''),
  draft = ref<Entry | null>(null),
  pending = ref<Entry[]>([]),
  remove = ref<string[]>([]),
  confirmRow = ref<Entry | null>(null),
  policy = ref('保留本机')
const personal = computed(() =>
  records.value.filter((r) => r.stage === materialStage),
)
const rows = computed(() =>
  [...referenceMaterials, ...personal.value]
    .filter((r) =>
      (r.material + ' ' + r.device + ' ' + r.orientation)
        .toLowerCase()
        .includes(q.value.toLowerCase()),
    )
    .sort(
      (a, b) => (desc.value ? -1 : 1) * (1 / Number(a.k) - 1 / Number(b.k)),
    ),
)
const appChoices = computed(() => [
  ...new Set(
    personal.value
      .filter((r) => r.app && Number(r.kRef) > 0)
      .map((r) => r.app + ' · ' + r.kRef),
  ),
])
function selectReference(event: Event) {
  const [app, k] = (event.target as HTMLSelectElement).value.split(' · ')
  if (k) {
    p.value.app = app
    p.value.kRef = k
  }
}
function edit(r?: Entry) {
  draft.value = r
    ? {
        ...r,
        id: personal.value.some((v) => v.id === r.id) ? r.id : '',
        ...(r.id.startsWith('ref-')
          ? {
              status: '个人修订 · 待验证',
              source: '个人修订，参考 ' + r.source,
            }
          : {}),
        kRef: p.value.kRef,
      }
    : snapshot(materialStage)
  draft.value.multiplier = String(Number(p.value.kRef) / Number(draft.value.k))
  msg.value = ''
}
function recalc(key: string) {
  const d = draft.value!
  if (key === 'multiplier') d.k = String(Number(d.kRef) / Number(d.multiplier))
  else if (key === 'k' || key === 'kRef')
    d.multiplier = String(Number(d.kRef) / Number(d.k))
}
async function save() {
  try {
    const d = materialRow({
      ...draft.value!,
      updated: new Date().toISOString(),
    })
    await saveEntries([{ ...d, id: d.id || crypto.randomUUID() }])
    draft.value = null
    msg.value = '个人材料记录已保存'
  } catch (e) {
    msg.value = String(e)
  }
}
function apply(r: Entry) {
  p.value.material = r.material
  p.value.k = r.k
  shared.measured.value = true
  emit('adopt', Number(r.k), r.source)
  confirmRow.value = null
  msg.value = '已显式采用 ' + r.material + ' 的 K；参考条件见来源行。'
}
function exportRows(csv: boolean, template = false) {
  const data = template
    ? [
        {
          ...referenceMaterials[0],
          id: 'sample-001',
          name: '个人试坑模板',
          status: '示例，请修改',
          source: '请写明实际出处',
        },
      ]
    : personal.value
  download(
    'fib-materials' + (template ? '-template' : '') + (csv ? '.csv' : '.json'),
    csv ? encodeCsv(data) : encodeJson(data),
    csv ? 'text/csv' : 'application/json',
  )
}
async function load(e: Event) {
  pending.value = []
  const el = e.target as HTMLInputElement,
    file = el.files?.[0]
  if (!file) return
  try {
    if (file.size > 8e6) throw Error('文件超过 8 MB')
    const raw = await file.text()
    const rows = file.name.toLowerCase().endsWith('.csv')
      ? decodeCsv(raw)
      : decodeJson(raw)
    if (rows.some((r) => r.stage !== materialStage || r.id.startsWith('ref-')))
      throw Error('请使用材料模板和个人 ID')
    pending.value = rows.map(materialRow)
  } catch (e) {
    msg.value = String(e)
  }
  el.value = ''
}
async function merge() {
  try {
    await saveEntries(
      pending.value,
      [],
      policy.value === '保留本机',
      materialStage,
    )
    pending.value = []
    msg.value = '材料库已更新'
  } catch (e) {
    msg.value = String(e)
  }
}
async function erase() {
  try {
    await saveEntries([], remove.value)
    remove.value = []
    msg.value = '个人记录已删除，参考库保留'
  } catch (e) {
    msg.value = String(e)
  }
}
</script>
<template>
  <details class="op-box material-db" open>
    <summary>材料去除率数据库</summary>
    <div class="op-inputs">
      <label>搜索材料 / 晶向 / 设备<input v-model="q" /></label
      ><label>参考应用文件<input v-model="p.app" /></label
      ><label
        >从记录选参考文件<select @change="selectReference">
          <option value="">手工指定</option>
          <option v-for="c in appChoices">{{ c }}</option>
        </select></label
      ><label
        >统一参考 K (µm³/nC)<input
          v-model="p.kRef"
          type="number"
          step="any" /></label
      ><label
        >统一目标深度 (µm)<input
          v-model="p.targetDepth"
          type="number"
          step="any"
      /></label>
    </div>
    <button @click="desc = !desc">按 Z 倍率{{ desc ? '降' : '升' }}序</button>
    <table>
      <thead>
        <tr>
          <th>材料与条件</th>
          <th>K (µm³/nC)</th>
          <th>Z 倍率</th>
          <th>Z 设定 (µm)</th>
          <th>来源 / 操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.id">
          <th>
            {{ r.material
            }}<small>{{
              [r.state, r.orientation, r.device, r.voltage && r.voltage + ' kV']
                .filter(Boolean)
                .join(' · ')
            }}</small>
          </th>
          <td data-label="K (µm³/nC)">{{ r.k }}</td>
          <td data-label="Z 倍率">
            {{ show(positive(p.kRef) / positive(r.k)) }}
          </td>
          <td data-label="Z 设定 (µm)">
            {{
              show((positive(p.targetDepth) * positive(p.kRef)) / positive(r.k))
            }}
          </td>
          <td class="row-actions">
            <details>
              <summary>{{ r.status || '个人记录' }}</summary>
              <p>{{ r.source }}</p>
              <p v-for="key in materialColumns.filter((k) => r[k])">
                {{ fields[key] }}　{{ r[key] }}
              </p>
            </details>
            <button @click="edit(r)">编辑</button
            ><button @click="confirmRow = r">选用</button
            ><button
              v-if="personal.some((a) => a.id === r.id)"
              @click="remove = [r.id]"
            >
              删除
            </button>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-if="confirmRow">
      条件缺失或不同：{{
        differences(confirmRow, p)
          .map((k) => fields[k])
          .join('、') || '全部匹配'
      }}。<button @click="apply(confirmRow)">确认采用此 K</button>
    </p>
    <div class="op-actions">
      <button @click="edit()">新增材料</button
      ><button @click="exportRows(true, true)">下载个人 CSV 模板</button
      ><button @click="exportRows(true)">导出材料 CSV</button
      ><button @click="exportRows(false)">导出材料 JSON</button
      ><button @click="remove = personal.map((r) => r.id)">恢复参考库</button>
    </div>
    <div v-if="draft">
      <div class="op-inputs">
        <label v-for="key in materialColumns.filter((k) => k !== 'updated')"
          >{{ fields[key] }}<input v-model="draft[key]" @change="recalc(key)"
        /></label>
      </div>
      <button @click="save">保存材料编辑</button
      ><button @click="draft = null">取消编辑</button>
    </div>
    <label
      >导入个人材料 CSV / JSON<input
        type="file"
        accept=".csv,.json"
        @change="load"
    /></label>
    <p v-if="pending.length">
      预览 {{ pending.length }} 条：{{
        pending
          .slice(0, 8)
          .map((r) => r.material + ' ' + r.k)
          .join('，')
      }}。<select v-model="policy">
        <option>保留本机</option>
        <option>覆盖同 ID</option></select
      ><button @click="merge">确认批量导入</button>
    </p>
    <p v-if="remove.length">
      将删除 {{ remove.length }} 条个人材料记录。<button @click="erase">
        确认删除</button
      ><button @click="remove = []">取消</button>
    </p>
    <p role="status">{{ msg }}</p>
  </details>
</template>
