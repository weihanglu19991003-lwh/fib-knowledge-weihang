<script setup lang="ts">
import Inputs from './Inputs.vue'
import { useInputs, type Field } from './useInputs'
import { numberText as f } from '../../lib/operations'
const fields: Field[] = [
  ['tilt', '台倾角 (°)', 0, 90],
  ['length', '面内真长 (µm)', 0.01, 1000],
]
const { values: v, error, set } = useInputs(fields, [52, 5])
</script>
<template>
  <section class="op-box">
    <div class="op-title">线段在两个视角中的投影</div>
    <Inputs :fields="fields" :values="v" @change="set" />
    <p v-if="error">{{ error }}</p>
    <p v-else>
      SEM 投影 {{ f(v.length * Math.cos((v.tilt * Math.PI) / 180)) }} µm，FIB
      投影
      {{
        f(v.length * Math.cos(((52 - v.tilt) * Math.PI) / 180))
      }}
      µm。线段在倾转平面内且位于平坦样品面；沿倾转轴的线段保持原长。
    </p>
  </section>
</template>
