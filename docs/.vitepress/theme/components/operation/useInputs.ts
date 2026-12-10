import { computed, reactive } from 'vue'
export type Field = [string, string, number, number, number?]
export function useInputs(fields: Field[], initial: number[]) {
  const values = reactive<Record<string, number>>(
    Object.fromEntries(fields.map(([key], i) => [key, initial[i]])),
  )
  const error = computed(() => {
    for (const [key, label, min, max, step] of fields) {
      const n = values[key]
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
    values,
    error,
    set: (key: string, n: number) => {
      values[key] = n
    },
  }
}
