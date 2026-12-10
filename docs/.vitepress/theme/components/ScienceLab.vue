<script setup lang="ts">
import { computed, reactive } from 'vue'
import * as model from '../lib/models'
const props = defineProps<{ kind: string }>()
type Field = { key: string; label: string; min: number; max: number; step: number; value: number }
const f = (key: string, label: string, min: number, max: number, step: number, value: number): Field => ({ key, label, min, max, step, value })
const configs: Record<string, { title: string; fields: Field[]; note: string }> = {
  voltage: { title: 'Voltage–Current · 电压与电流', fields: [f('v','加速电压 / kV',1,30,1,30),f('i','束流电流 / pA',1,1000,1,100)], note: '假设单电荷粒子（电子或 Ga⁺），忽略能量展宽。点的大小固定，数量仅表示通量趋势；电流不决定单粒子能量。' },
  interaction: { title: 'Interaction Volume · 相互作用区域', fields: [f('v','电子加速电压 / kV',1,30,1,5)], note: '定性示意，非 Monte Carlo 模拟，无长度标尺。固定假想材料；区域大小不代表真实深度，不区分不同材料的密度与原子序数。' },
  bias: { title: 'Detector Bias · 探测器偏压', fields: [f('bias','相对样品的收集极偏压 / V',-100,300,10,100)], note: '抽象静电收集模型：正偏压吸引电子，负偏压可抑制低能 SE。高能 BSE 对该电势尺度较不敏感。路径仅示意；非 ETD / TLD 等具体探测器的传递函数。' },
  deceleration: { title: 'Beam Deceleration · 电子减速', fields: [f('v','电子柱加速电压 / kV',1,30,1,5),f('bias','样品电势（相对接地柱）/ V',-10000,1000,100,-2000)], note: '假设柱参考电势为 0 V，电子电荷为 −e；入射能量 E/e = 1000 Vcolumn[kV] + Vsample[V]。负样品电势使电子减速。此输入范围不是设备允许范围。' },
  geometry: { title: 'DualBeam Geometry · 双束几何', fields: [f('tilt','向 FIB 方向的样品台倾角 / °',0,90,1,0)], note: '二维理想共心模型：SEM 与 FIB 轴夹角设为 52°，样品绕交点旋转，无高度或横向误差。真实设备几何与碰撞限制须核对本机 SOP。' },
  profile: { title: 'Beam Profile · 束流尾部与剂量', fields: [f('sigma','核心束宽 σ / 归一化单位',0.4,2,0.1,0.7),f('tail','宽尾部电流份额 / %',0,40,1,10),f('time','累计照射时间 / 相对单位',1,10,1,1)], note: '一维归一化高斯与宽高斯混合模型；总电流固定。剂量 = 归一化强度 × 时间。虚线为假定加工阈值；越界不等于真实材料被去除。' },
  overtilt: { title: 'Overtilt · 锥度补偿', fields: [f('h','薄片高度 / µm',0.1,20,0.1,5),f('angle','初始单侧锥度角 / °',0,10,0.1,2),f('comp','每侧补偿角 / °',0,10,0.1,1)], note: '对称双侧、平面侧壁模型；Δt = t底 − t顶 = 2h tan(α − β)。正值为底厚，负值为过补偿。单侧加工只取 h tan(α − β)。不预测真实去除量、再沉积或束流损伤。' },
  dwell: { title: 'Dwell Time · 驻留粒子数', fields: [f('i','离子电流 / pA',1,1000,1,10),f('us','单次驻留时间 / µs',0.1,100,0.1,1)], note: 'N = Iτ/e，假设 Ga⁺ 单电荷离子。结果是平均数，可以小于 1，并不是每次驻留的确定粒子数；不含扫描回扫或 blanking 时间。' },
  overlap: { title: 'Overlap · 步长与重叠', fields: [f('d','约定束斑直径 / nm',1,100,1,20),f('overlap','线性重叠率 / %',0,95,1,50)], note: '采用线性直径定义 p = d(1 − O)，图示 X/Y 等步长网格，圆为约定直径轮廓。Gaussian 束斑没有硬边界；此定义不等于重叠面积比例，需核对 Application File。' },
  defocus: { title: 'Defocus · 固定电流下的束斑扩大', fields: [f('i','总电流 / pA',1,1000,1,100),f('sigma','束宽 σ / nm',1,50,1,10)], note: '二维圆对称 Gaussian：j(r) = I/(2πσ²) exp[−r²/(2σ²)]。积分总电流保持 I；σ 加倍时峰值降为 1/4。没有把镜筒离焦量换算为束宽。' },
  damage: { title: 'Damage Fraction · 侧壁损伤比例', fields: [f('d','圆柱直径 / nm',10,2000,10,200),f('layer','假设侧壁损伤层 / nm',0,100,1,20)], note: '均匀圆柱截面、均匀侧壁损伤层：f = 1 − [max(0, D − 2δ)/D]²。不含顶底损伤；不推断强度、损伤层实际厚度或材料响应。' }
}
const cfg = computed(() => configs[props.kind]!)
const values = reactive<Record<string, number>>(Object.fromEntries(configs[props.kind]!.fields.map(x => [x.key, x.value])))
const n = (key: string) => values[key]!
const format = (v: number) => Number.isFinite(v) ? v.toLocaleString('en-US', { maximumSignificantDigits: 5 }) : '无效输入'
const result = computed(() => {
  switch (props.kind) {
    case 'voltage': { const b = model.beam(n('v'), n('i')); return `${format(b.energyEV)} eV / 粒子 · ${format(b.particlesPerSecond)} 粒子/s · ${format(b.powerW * 1e6)} µW` }
    case 'interaction': return `电压 ${n('v')} kV · 图中区域仅表达随电压增大而扩展的趋势`
    case 'bias': return `${n('bias')} V · ` + (n('bias') > 0 ? '正偏压：增强低能 SE 的吸引（定性）' : n('bias') < 0 ? '负偏压：抑制部分低能 SE；BSE 相对不敏感（定性）' : '零偏压：无额外收集电场（定性）')
    case 'deceleration': { const r = model.landingEnergy(n('v'), n('bias')); return r.reachesSample ? `入射能量 ${format(r.energyEV)} eV` : `能量余额 ${format(r.energyEV)} eV：不能按此模型到达样品，零能量临界点亦不作正常成像条件` }
    case 'geometry': { const r = model.geometry(n('tilt')); return `SEM 与法线夹角 ${r.semAngle}° · FIB 与法线夹角 ${r.fibAngle}°` }
    case 'profile': return `峰值累计剂量 ${format(model.profile(0,n('sigma'),n('tail')/100)*n('time'))} / 相对单位 · 加工阈值假设为 0.2`
    case 'overtilt': { const r = model.taper(n('h'),n('angle'),n('comp')); return `Δt（底 − 顶）= ${format(r.bottomMinusTopNm)} nm · ${Math.abs(r.residualDeg)<1e-9 ? '理想补偿' : r.residualDeg>0 ? '补偿不足' : '过度补偿'}` }
    case 'dwell': return `平均 ${format(model.dwell(n('i'),n('us')))} 个离子 / 次驻留`
    case 'overlap': return `X/Y 步长 p = ${format(model.pitch(n('d'),n('overlap')))} nm`
    case 'defocus': return `峰值电流密度 ${format(model.gaussianDensity(n('i'),n('sigma')))} pA/nm² · 总电流 ${n('i')} pA`
    case 'damage': return `侧壁损伤截面积比例 ${format(model.damageFraction(n('d'),n('layer'))*100)}%`
    default: return ''
  }
})
const plot = computed(() => Array.from({length: 161},(_,i) => {
  const x = (i-80)/10
  const y = props.kind === 'defocus' ? Math.exp(-x*x/(2*(n('sigma')/10)**2))/(n('sigma')/10)**2 * 0.2 : model.profile(x,n('sigma'),n('tail')/100)*n('time')
  return `${40+i*2.25},${210-Math.min(y,1.7)*100}`
}).join(' '))
const wall = computed(() => model.taper(n('h') || 1,n('angle') || 0,n('comp') || 0).residualDeg*3)
const coreRadius = computed(() => 65*Math.max(0,1-2*n('layer')/n('d')))
</script>

<template>
  <section class="science-lab" :data-lab="kind" :aria-label="cfg.title">
    <p class="lab-title">{{ cfg.title }}</p>
    <div class="lab-layout">
      <div class="lab-controls">
        <label v-for="field in cfg.fields" :key="field.key">
          <span>{{ field.label }} <strong>{{ values[field.key] }}</strong></span>
          <input v-model.number="values[field.key]" type="range" :min="field.min" :max="field.max" :step="field.step" :aria-label="field.label">
        </label>
        <output aria-live="polite" class="lab-result">{{ result }}</output>
      </div>
      <svg viewBox="0 0 440 270" role="img" :aria-label="cfg.title + '：' + result" class="lab-diagram">
        <title>{{ cfg.title }}</title>
        <template v-if="kind === 'voltage' || kind === 'dwell'">
          <path d="M35 215H405" class="sample"/><text x="310" y="245">样品表面</text>
          <g v-for="i in Math.ceil((kind==='voltage' ? n('i') : n('i')*n('us'))/100)+2" :key="i">
            <circle :cx="65+(i*47)%310" :cy="40+(i*31)%140" r="4" class="particle"/>
          </g>
          <path :d="`M220 35v${kind==='voltage' ? 30+n('v')*3 : 100}l-6 -10m6 10l6 -10`" class="beam"/>
          <text x="25" y="25">{{ kind==='voltage' ? '箭头长度：能量趋势' : '粒子点数：平均数量趋势' }}</text>
        </template>
        <template v-else-if="kind === 'interaction'">
          <rect x="30" y="90" width="380" height="155" class="sample-fill"/>
          <ellipse cx="220" :cy="98+n('v')*1.8" :rx="15+n('v')*3" :ry="8+n('v')*1.8" class="volume"/>
          <path d="M220 20V90m-6 -10l6 10 6 -10" class="beam"/><text x="30" y="75">假想材料表面</text>
          <text x="30" y="263">无尺度 · 区域形状仅用于教学</text>
        </template>
        <template v-else-if="kind === 'bias'">
          <path d="M40 220H400" class="sample"/><rect x="320" y="40" width="70" height="45" class="volume"/>
          <text x="315" y="30">收集极</text><text x="45" y="247">样品</text>
          <path :d="n('bias')>0 ? `M160 220Q${260-n('bias')*.3} ${180-n('bias')*.3} 320 65` : n('bias')<0 ? `M160 220Q${220-n('bias')*.5} ${160-n('bias')*.5} 220 220` : 'M160 220L200 105'" class="beam"/>
          <path d="M100 220L320 50" class="secondary"/><text x="70" y="100">高能 BSE</text><text x="245" y="160">低能 SE</text>
        </template>
        <template v-else-if="kind === 'deceleration'">
          <path d="M40 220H400" class="sample"/><text x="30" y="250">样品 {{ n('bias') }} V</text>
          <path :d="model.landingEnergy(n('v'),n('bias')).reachesSample ? 'M220 30V215m-6 -10l6 10 6 -10' : 'M200 30V140Q220 165 240 140V30'" class="beam"/>
          <text x="30" y="25">接地柱 · 入射 / 反射示意</text>
        </template>
        <template v-else-if="kind === 'geometry'">
          <path d="M220 15V160M102 68L220 160" class="beam"/>
          <text x="230" y="32">SEM</text><text x="55" y="58">FIB</text><text x="160" y="90">52°</text>
          <g :transform="`rotate(${-n('tilt')},220,160)`">
            <path d="M100 160H340" class="sample"/><path d="M220 160V55" class="normal"/>
          </g>
          <circle cx="220" cy="160" r="5" class="particle"/><text x="235" y="205">理想共心点</text>
          <text x="28" y="250">虚线：样品表面法线</text>
        </template>
        <template v-else-if="kind === 'profile' || kind === 'defocus'">
          <path d="M40 30V210H410" class="sample"/><polyline :points="plot" class="beam"/>
          <path v-if="kind==='profile'" d="M40 190H410" class="normal"/>
          <text x="45" y="25">{{ kind==='profile' ? '累计剂量（相对单位）' : '固定总电流 · 归一化径向剖面' }}</text>
          <text x="140" y="245">{{ kind==='profile' ? '位置（归一化单位）' : 'r / 10 nm（横轴）' }}</text>
          <text x="270" y="265">曲线超出纵轴时截断</text>
        </template>
        <template v-else-if="kind === 'overtilt'">
          <polygon :points="`170,60 270,60 ${270+wall},210 ${170-wall},210`" class="volume"/>
          <path d="M170 40H270M150 60V210" class="normal"/>
          <text x="280" y="65">顶部</text><text x="300" y="215">底部</text><text x="30" y="145">h={{ n('h') }} µm</text>
          <text x="35" y="252">角度夸张示意；顶部厚度未作为输入</text>
        </template>
        <template v-else-if="kind === 'overlap'">
          <g v-for="row in 4" :key="row"><circle v-for="col in 6" :key="col" :cx="60+(col-1)*60*(1-n('overlap')/100)" :cy="55+(row-1)*60*(1-n('overlap')/100)" r="30" class="spot"/></g>
          <text x="30" y="260">圆直径归一化显示；图中整体尺度随 d 改变</text>
        </template>
        <template v-else-if="kind === 'damage'">
          <circle cx="220" cy="130" r="65" class="damage-shell"/>
          <circle cx="220" cy="130" :r="coreRadius" class="core"/>
          <text x="30" y="235">外圈：假设损伤层 · 内圈：未损伤核心</text>
        </template>
      </svg>
    </div>
    <p class="model-note"><strong>模型边界：</strong>{{ cfg.note }}</p>
  </section>
</template>
