import { useOperation, type Param } from '../../lib/context'
import { computed, reactive } from 'vue'
export type Field = [string, string, number, number, number?]
export function useInputs(
  fields: Field[],
  initial: number[],
  binding: Record<string, Param> = {},
  optional: string[] = [],
) {
  const values = reactive<Record<string, number>>(
    Object.fromEntries(fields.map(([key], i) => [key, initial[i]])),
  )
  const operation = useOperation()
  const { numeric, linked, toggle } = operation
  for (const [key, param] of Object.entries(binding)) {
    if (!(key in values)) continue
    const cell = numeric(param)
    Object.defineProperty(values, key, {
      enumerable: true,
      configurable: true,
      get: () => cell.value,
      set: (n: number) => {
        cell.value = n
      },
    })
  }
  const error = computed(() => {
    for (const [key, label, min, max, step] of fields) {
      const n = values[key]
      if (Number.isNaN(n) && optional.includes(key)) continue
      if (
        !Number.isFinite(n) ||
        n < min ||
        n > max ||
        (step === 1 && !Number.isInteger(n))
      )
        return (
          label +
          '：请输入 ' +
          min +
          ' 至 ' +
          max +
          (step === 1 ? ' 的整数' : ' 的数值')
        )
    }
    return ''
  })
  return {
    operation,
    linked,
    toggle,
    values,
    error,
    set: (key: string, n: number) => {
      values[key] = n
    },
  }
}
