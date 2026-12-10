import { ref } from 'vue'

const extraFields = {
  state: '材料晶态',
  incidence: '入射角 (°)',
  updated: '更新日期',
  measuredOn: '标定或记录日期 (YYYY-MM-DD)',
  betaA: 'A 面补偿 (°)',
  betaB: 'B 面补偿 (°)',
  height: '薄片高度 (µm)',
  thickness: '顶部 / 当前厚度 (nm)',
  targetThickness: '目标厚度 (nm)',
  bottom: '底部厚度 (nm)',
  referenceAngle: '基准台倾角 (°)',
  mount: '安装偏差 (°)',
  reserve: '后续预留 (nm)',
  targetDepth: '目标去除深度 (µm)',
}
export const fields = {
  ...extraFields,
  name: '配方名称',
  device: '设备',
  software: '软件版本',
  material: '材料',
  orientation: '晶向',
  voltage: '电压 (kV)',
  current: '电流 (pA)',
  detector: '探测器',
  pattern: 'Pattern',
  app: 'Application File',
  k: '有效去除率 (µm³/nC)',
  kRef: '参考去除率 (µm³/nC)',
  multiplier: '个人 Z 倍率',
  z: '设定 Z (µm)',
  dwell: '驻留 (µs)',
  overlapX: 'Overlap X (%)',
  overlapY: 'Overlap Y (%)',
  defocus: 'Defocus (µm)',
  blur: 'Blur (nm)',
  rid: 'RID (%)',
  pitch: 'Pitch (nm)',
  direction: '扫描方向',
  overtilt: '补偿角 (°)',
  passes: '遍数',
  segment: '单次加工 (s)',
  gap: '停束间隔 (s)',
  total: '累计开束 (s)',
  area: '加工面积 (µm²)',
  depth: '实测深度 (µm)',
  volume: '实测体积 (µm³)',
  result: '加工结果或偏差',
  source: '来源',
  status: '验证状态',
  note: '备注',
}
export type Entry = { id: string; stage: string } & Record<
  keyof typeof fields,
  string
>
const keys = ['id', 'stage', ...Object.keys(fields)] as (keyof Entry)[]
const storageKey = 'fib-operation-notebook-v1'
const backupVersion = 1
export const records = ref<Entry[]>([])
export function blank(stage: string): Entry {
  return Object.fromEntries(
    keys.map((key) => [key, key === 'stage' ? stage : '']),
  ) as Entry
}
function validate(data: unknown, strict = true): Entry[] {
  if (!Array.isArray(data) || data.length > 10000)
    throw Error('备份须为不超过一万条记录的数组')
  const ids = new Set<string>()
  return data.map((row) => {
    if (
      !row ||
      !keys
        .filter((key) => !(key in extraFields && row[key] === undefined))
        .every(
          (key) => typeof row[key] === 'string' && row[key].length <= 20000,
        ) ||
      !row.stage.trim() ||
      !row.name.trim() ||
      !row.id.trim() ||
      ids.has(row.id)
    )
      throw Error('记录缺字段、名称或 ID，或 ID 重复')
    if (strict) checkNumbers(row)
    ids.add(row.id)
    return Object.fromEntries(keys.map((key) => [key, row[key] ?? ''])) as Entry
  })
}
const signed = new Set([
  'overlapX',
  'overlapY',
  'defocus',
  'betaA',
  'betaB',
  'overtilt',
  'mount',
  'referenceAngle',
  'incidence',
])
const numericKeys =
  'voltage current k kRef multiplier z dwell overlapX overlapY defocus blur rid pitch overtilt passes segment gap total area depth volume betaA betaB height thickness targetThickness bottom referenceAngle mount reserve targetDepth incidence'.split(
    ' ',
  )
export function checkNumbers(row: Record<string, string>) {
  for (const key of numericKeys) {
    const raw = row[key]
    if (raw === undefined || raw === '') continue
    const n = Number(raw)
    if (
      !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw.trim()) ||
      !Number.isFinite(n) ||
      (!signed.has(key) && n < 0) ||
      (['k', 'kRef', 'multiplier', 'pitch'].includes(key) && n <= 0) ||
      (['overlapX', 'overlapY'].includes(key) && n >= 100) ||
      (key === 'passes' && !Number.isInteger(n))
    )
      throw Error(
        (fields[key as keyof typeof fields] || key) + ' 数值或单位无效',
      )
  }
}
export function encodeJson(rows: Entry[]) {
  return JSON.stringify({ version: backupVersion, records: rows }, null, 2)
}
export function decodeJson(raw: string, strict = true): Entry[] {
  const data = JSON.parse(raw)
  if (data?.version !== backupVersion) throw Error('无法识别备份版本')
  return validate(data.records, strict)
}
export function encodeCsv(rows: Entry[]) {
  const escape = (raw: string) => {
    const s = /^(?:['\t\r\n]|\s*[=+@-])/.test(raw) ? "'" + raw : raw
    return '"' + s.replaceAll('"', '""') + '"'
  }
  return [
    keys.join(','),
    ...rows.map((r) => keys.map((key) => escape(r[key])).join(',')),
  ].join('\r\n')
}
export function decodeCsv(raw: string): Entry[] {
  const data: string[][] = []
  let row: string[] = [],
    word = '',
    quoted = false,
    closed = false
  raw = raw.replace(/^\uFEFF/, '')
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]
    if (quoted) {
      if (c !== '"') word += c
      else if (raw[i + 1] === '"') {
        word += '"'
        i++
      } else {
        quoted = false
        closed = true
      }
    } else if (c === ',') {
      row.push(word)
      word = ''
      closed = false
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && raw[i + 1] === '\n') i++
      row.push(word)
      data.push(row)
      row = []
      word = ''
      closed = false
    } else if (c === '"' && !word && !closed) quoted = true
    else if (closed || c === '"') throw Error('CSV 引号位置错误')
    else word += c
  }
  if (quoted) throw Error('CSV 引号未闭合')
  if (word || row.length || closed) {
    row.push(word)
    data.push(row)
  }
  const header = data.shift() ?? []
  if (
    new Set(header).size !== header.length ||
    header.some((k) => !keys.includes(k as keyof Entry)) ||
    !keys.filter((k) => !(k in extraFields)).every((k) => header.includes(k))
  )
    throw Error('CSV 列名不匹配，请使用导出的模板')
  return validate(
    data.map((r) => {
      if (r.length !== header.length) throw Error('CSV 列数不一致')
      return Object.fromEntries(
        header.map((key, i) => [
          key,
          /^'(?:['\t\r\n]|\s*[=+@-])/.test(r[i]) ? r[i].slice(1) : r[i],
        ]),
      )
    }),
  )
}
export function refresh() {
  const raw = localStorage.getItem(storageKey)
  records.value = raw === null ? [] : decodeJson(raw, false)
}
export async function saveEntries(
  incoming: Entry[],
  remove: string[] = [],
  keepExisting = false,
  stageConstraint?: string,
) {
  const write = () => {
    refresh()
    const merged = new Map(records.value.map((r) => [r.id, r]))
    for (const id of remove) merged.delete(id)
    for (const r of validate(incoming)) {
      const previous = merged.get(r.id)
      if (previous && stageConstraint && previous.stage !== stageConstraint)
        throw Error('ID 与其他类型记录冲突')
      if (!previous || !keepExisting) merged.set(r.id, r)
    }
    const rows = validate([...merged.values()], false)
    localStorage.setItem(storageKey, encodeJson(rows))
    records.value = rows
  }
  if (navigator.locks) await navigator.locks.request(storageKey, write)
  else write()
}
export function bindNotebook(report: (s: string) => void) {
  const sync = () => {
    try {
      refresh()
    } catch {
      report('无法读取本地记录，请检查浏览器存储或备份文件。')
    }
  }
  sync()
  window.addEventListener('storage', sync)
  return () => window.removeEventListener('storage', sync)
}
export const defaults: Record<string, Partial<Entry>> = {
  'SEM 找样': {
    device: 'Helios 5 UX',
    voltage: '5',
    current: '400',
    detector: 'ETD',
    source: '西湖 UX SOP §6.6',
    status: '公开 SOP 案例',
  },
  'FIB 找样': {
    device: 'Helios 5 UX',
    voltage: '30',
    current: '41',
    source: '西湖 UX SOP §7.3 转移前取像',
    status: '公开 SOP 案例',
  },
  粗减薄: {
    device: 'Helios 5 UX',
    voltage: '30',
    current: '750',
    pattern: 'CCS',
    source: '西湖 UX SOP §7.3(11)',
    status: '公开 SOP 案例',
  },
  中间减薄: {
    device: 'Helios 5 UX',
    voltage: '30',
    current: '260',
    pattern: 'CCS',
    source: '西湖 UX SOP §7.3(11)',
    status: '公开 SOP 案例',
  },
  精减薄: {
    device: 'Helios 5 UX',
    voltage: '30',
    current: '90',
    pattern: 'CCS',
    source: '西湖 UX SOP §7.3(11)',
    status: '公开 SOP 案例',
  },
  '5 kV 清理': {
    device: 'Helios 5 UX',
    voltage: '5',
    current: '21',
    pattern: 'Rectangle',
    dwell: '0.1',
    source: '西湖 UX SOP §7.3(12)',
    status: '公开 SOP 案例',
  },
  '2 kV 清理': {
    device: 'Helios 5 UX',
    voltage: '2',
    current: '44',
    pattern: 'Rectangle',
    dwell: '0.1',
    source: '西湖 UX SOP §7.3(13)',
    status: '公开 SOP 案例',
  },
}
