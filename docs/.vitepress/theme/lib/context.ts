import { computed, inject, reactive, ref, watch, type InjectionKey } from 'vue'
import { blank, type Entry } from './notebook'

export const initial = {
  device: 'Helios 5 UX',
  material: 'Si',
  orientation: '',
  state: '',
  incidence: '',
  direction: '',
  voltage: '30',
  current: '80',
  app: 'Si 参考算例',
  k: '0.27',
  kRef: '0.27',
  pattern: 'CCS',
  dwell: '1',
  overlapX: '50',
  overlapY: '25',
  defocus: '0',
  blur: '0',
  rid: '0',
  pitch: '50',
  betaA: '0',
  betaB: '0',
  thickness: '100',
  targetThickness: '60',
  bottom: '187.27',
  height: '5',
  referenceAngle: '52',
  mount: '0',
  reserve: '20',
  area: '10',
  targetDepth: '5',
  segment: '20',
  gap: '10',
  total: '60',
}
export type Param = keyof typeof initial
export const operationKey: InjectionKey<ReturnType<typeof createOperation>> =
  Symbol('current operation')
export const conditionKeys = [
  'device',
  'material',
  'state',
  'orientation',
  'incidence',
  'voltage',
  'current',
  'pattern',
  'app',
  'direction',
] as const
export function createOperation() {
  const values = reactive({ ...initial })
  const source = ref('教材算例'),
    measured = ref(false)
  watch(
    () => conditionKeys.map((key) => values[key]),
    (newValues, oldValues) => {
      if (
        conditionKeys.some(
          (key, i) =>
            newValues[i] !== oldValues[i] &&
            (key !== 'current' || measured.value),
        )
      ) {
        values.k = ''
        measured.value = false
      }
    },
    { flush: 'sync' },
  )
  function apply(row: Partial<Entry>, replace = false) {
    if (
      !row.k &&
      conditionKeys.some((key) => row[key] && row[key] !== values[key])
    )
      values.k = ''
    for (const key of Object.keys(initial) as Param[]) {
      if (row[key] !== undefined && (replace || row[key] !== ''))
        values[key] = row[key]!
      else if (replace) values[key] = ''
    }
    if (row.k) {
      values.k = row.k
      measured.value = true
    }
    source.value = row.source || '个人参数'
  }
  return { values, source, apply, measured }
}
export function useOperation() {
  const shared = inject(operationKey)!
  const copy = createOperation()
  const local = copy.values
  const linked = ref(true)
  const params = computed(() => (linked.value ? shared.values : local))
  function toggle() {
    if (linked.value) {
      Object.assign(local, shared.values)
      local.k = shared.values.k
      copy.measured.value = shared.measured.value
    }
    linked.value = !linked.value
  }
  function field(key: Param) {
    return computed({
      get: () => params.value[key],
      set: (v: string) => {
        params.value[key] = v
      },
    })
  }
  function setK(value: string) {
    params.value.k = value
    const active = linked.value ? shared : copy
    active.measured.value = !!value
  }
  function numeric(key: Param) {
    return computed({
      get: () => (params.value[key] === '' ? NaN : Number(params.value[key])),
      set: (v: number) => {
        const value = Number.isFinite(v) ? String(v) : ''
        if (key === 'k') setK(value)
        else params.value[key] = value
      },
    })
  }
  function snapshot(stage: string): Entry {
    return {
      ...blank(stage),
      ...params.value,
      name: stage + '配方',
      source: shared.source.value,
      status: '个人记录',
      updated: new Date().toISOString(),
    }
  }
  return { shared, linked, params, toggle, field, numeric, snapshot, setK }
}
