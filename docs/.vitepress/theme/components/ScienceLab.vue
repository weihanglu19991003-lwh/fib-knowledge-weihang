<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useData } from 'vitepress'
import { useOperation, type Param } from '../lib/context'
import { configs } from '../lib/figure-config'
import * as model from '../lib/models'
import VoltageCurrent from './figures/VoltageCurrent.vue'
import InteractionVolume from './figures/InteractionVolume.vue'
import DetectorBias from './figures/DetectorBias.vue'
import BeamDeceleration from './figures/BeamDeceleration.vue'
import DualBeamGeometry from './figures/DualBeamGeometry.vue'
import BeamProfile from './figures/BeamProfile.vue'
import OvertiltCalculator from './figures/OvertiltCalculator.vue'
import DwellTime from './figures/DwellTime.vue'
import OverlapSimulator from './figures/OverlapSimulator.vue'
import DefocusSimulator from './figures/DefocusSimulator.vue'
import DamageFraction from './figures/DamageFraction.vue'

const props = defineProps<{ kind: string; figure?: string }>()
const figures = {
  voltage: VoltageCurrent, interaction: InteractionVolume, bias: DetectorBias,
  deceleration: BeamDeceleration, geometry: DualBeamGeometry, profile: BeamProfile,
  overtilt: OvertiltCalculator, dwell: DwellTime, overlap: OverlapSimulator,
  defocus: DefocusSimulator, damage: DamageFraction
}
const cfg = configs[props.kind]
const graph = figures[props.kind as keyof typeof figures]
const values = reactive(Object.fromEntries(cfg.fields.map(field => [field.key, field.value])))
const onOperation = useData().page.value.relativePath.startsWith('operations/')
const op = useOperation()
const binding: Record<string, Param> = {
  i: 'current',
  us: 'dwell',
  overlap: 'overlapX',
  oy: 'overlapY',
  comp: 'betaA',
  h: 'height',
  v: 'voltage',
}
if (onOperation)
  for (const [key, param] of Object.entries(binding)) {
    if (!(key in values)) continue
    const cell = op.numeric(param)
    Object.defineProperty(values, key, {
      get: () => cell.value,
      set: (v: number) => {
        cell.value = v
      },
      enumerable: true,
      configurable: true,
    })
  }
const invalidField=computed(()=>cfg.fields.find(field=>!Number.isFinite(values[field.key])||values[field.key]<field.min||values[field.key]>field.max))
const fixedDose = ref(false)
const format = (value: number) => value.toLocaleString('en-US', { maximumSignificantDigits: 5 })
const currentPresets = [1, 10, 100, 1000, 10000, 30000]
const tiltPresets = [0, 52]
const results = computed(() => {
  if(invalidField.value)return [invalidField.value.label+' 超出本教学图输入范围']
  const { v, i, bias, tilt, sigma, tail, time, h, angle, comp, us, passes, d, overlap, oy, layer } = values
  switch (props.kind) {
    case 'voltage': {
      const beam = model.beam(v, i)
      return [`${format(beam.energyEV)} eV / 粒子`, `${format(beam.particlesPerSecond)} 粒子/s`, `${format(beam.powerW * 1e6)} µW 入射束流功率`]
    }
    case 'interaction': return [`${v} kV`, '散射范围随电压的定性趋势']
    case 'bias': return [`${bias} V`, bias > 0 ? '吸引低能 SE' : bias < 0 ? '抑制部分低能 SE' : '栅极与样品等电势']
    case 'deceleration': {
      const landing = model.landingEnergy(v, bias)
      return [`入射能量余额 ${format(landing.energyEV)} eV`, landing.reachesSample ? '理想模型可到达样品' : '不能按此模型到达样品']
    }
    case 'geometry': {
      const { semAngle, fibAngle } = model.geometry(tilt)
      return [`SEM 入射角 ${semAngle}°`, `FIB 入射角 ${fibAngle}°`]
    }
    case 'profile': return [`峰值累计剂量 ${format(model.profile(0, sigma, tail / 100) * time)}`, '加工阈值设为 0.2']
    case 'overtilt': {
      const { bottomMinusTopNm, residualDeg } = model.taper(h, angle, comp)
      const state = Math.abs(residualDeg) < 1e-9 ? '理想补偿' : residualDeg > 0 ? '补偿不足' : '过度补偿'
      return [`Δt（底 − 顶）= ${format(bottomMinusTopNm)} nm`, `残余 ${format(residualDeg)}° · ${state}`]
    }
    case 'dwell': return [`平均 ${format(model.dwell(i, us))} 个离子 / 次驻留`, `${passes} 遍共 ${format(model.dwell(i, us) * passes)} 个 / 像素`]
    case 'overlap': {
      const dose = model.scanDose(d, overlap, oy, i, us, fixedDose.value)
      return [`pₓ ${format(dose.px)} nm · pᵧ ${format(dose.py)} nm`, `${format(dose.dwellUs)} µs / 点`, `${format(dose.ionsPerNm2)} 离子/nm² / 遍`]
    }
    case 'defocus': return [`峰值 ${format(model.gaussianDensity(i, sigma))} pA/nm²`, `总电流 ${i} pA`]
    case 'damage': {
      const fraction = model.damageFraction(d, layer)
      return [`损伤面积 ${format(fraction * 100)}%`, `核心面积 ${format((1 - fraction) * 100)}%`]
    }
    default: return []
  }
})
</script>

<template>
  <figure class="science-lab textbook-figure" :data-lab="kind" :aria-label="cfg.title">
    <div class="lab-workspace">
      <button v-if="onOperation && cfg.fields.some(f => f.key in binding)" @click="op.toggle">{{ op.linked.value ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}</button>
      <div class="lab-controls">
        <label v-for="field in cfg.fields" :key="field.key">
          <span>{{ field.label }} <strong>{{ values[field.key] }}</strong></span>
          <input v-model.number="values[field.key]" type="range" :min="field.min" :max="field.max" :step="field.step" :aria-label="field.label">
        </label>
      </div>
      <div v-if="kind === 'voltage' || kind === 'geometry' || kind === 'overlap'" class="lab-presets">
        <template v-if="kind === 'voltage'">
          <span>跨量级档位</span>
          <button v-for="current in currentPresets" :key="current" type="button" :aria-pressed="values.i === current" @click="values.i = current">{{ current < 1000 ? current + ' pA' : current / 1000 + ' nA' }}</button>
        </template>
        <template v-if="kind === 'geometry'">
          <button v-for="tilt in tiltPresets" :key="tilt" type="button" :aria-pressed="values.tilt === tilt" @click="values.tilt = tilt">{{ tilt }}° 几何</button>
        </template>
        <label v-if="kind === 'overlap'"><input v-model="fixedDose" type="checkbox"> 保持 50% X/Y 参考面剂量</label>
      </div>
      <output aria-live="polite" class="lab-result"><span v-for="result in results" :key="result">{{ result }}</span></output>
    </div>
    <component v-if="!invalidField" :is="graph" :v="values" :fixed-dose="fixedDose" />
    <figcaption class="figure-caption">
      <strong><span v-if="figure" class="figure-number">图 {{ figure }} · </span>{{ cfg.title }}</strong>
      <span>{{ cfg.note }}</span>
    </figcaption>
  </figure>
</template>
