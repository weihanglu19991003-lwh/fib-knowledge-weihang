<script setup lang="ts">
import { provide } from 'vue'
import { createOperation, operationKey } from '../../lib/context'
import { defaults } from '../../lib/reference-parameters'

// Separate the imaging beams from milling and from each other.
const props = defineProps<{ kind: 'SEM' | 'FIB' }>()
const scope = createOperation()
scope.apply(defaults[props.kind === 'SEM' ? 'SEM 教学起点' : 'FIB 找样'])
scope.values.k = ''
provide(operationKey, scope)
</script>
<template><slot /></template>
