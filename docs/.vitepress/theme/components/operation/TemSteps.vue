<script setup lang="ts">
import { computed, ref } from 'vue'
import { useOperation } from '../../lib/context'
import MaterialLab from './MaterialLab.vue'
import { numberText as f, exposure } from '../../lib/operations'
const steps = [
  [
    'ROI 定位',
    '在宽视场找到目标和两个可复认标记，并保留方位。',
    '比较低剂量图与样品图谱。沉积后标记仍须可见。',
    '5 kV、0.4 nA、ETD 找样案例',
    5,
    400,
  ],
  [
    '电子束保护层',
    '让 ROI 在首次高能离子照射前具有连续覆盖。',
    '观察覆盖物是否连续且跨过目标；针影或充电可妨碍判断。保留离子束加厚余量。',
    '2 kV、6.4 nA、Rectangle 案例',
    2,
    6400,
  ],
  [
    '离子束保护层',
    '在已有底层上增加保护厚度，缓和槽前缘的溅射差异。',
    '侧视核查位置与覆盖宽度。沉积材料、气体供给和实际速率按本机记录。',
    '30 kV、0.75 nA、Rectangle 案例',
    30,
    750,
  ],
  [
    '挖沟',
    '在薄片两侧打开加工和观察空间，使溅射物有逸出路径。',
    '粗束的束尾可能越过图形边界，检查槽底、保护层和两侧余量再靠近 ROI。',
    '30 kV、9.9 nA、RCS 案例',
    30,
    9900,
  ],
  [
    '预减薄',
    '收窄粗糙侧壁并留足支撑，使后续 U 切仍有连接点。',
    '换档后复核束心，观察截面是否逐步平整。若侧壁有条纹，先判别保护层与异相遮蔽。',
    '30 kV、2.6 nA、CCS 案例',
    30,
    2600,
  ],
  [
    'Undercut',
    '释放薄片底部与侧边，保留可控的最后连接。',
    '从独立视角确认释放间隙和支撑，防止误把阴影当作贯穿。下一步需要针与薄片可靠连接。',
    '30 kV、2.6 nA、U 切案例',
    30,
    2600,
  ],
  [
    'Lift-out',
    '先建立针与薄片的力学连接，再释放余下连接并转移。',
    '检查焊接区覆盖和相对位移，避免把沉积焊接电流误作取像电流。',
    '30 kV、0.26 nA 为连接沉积案例',
    30,
    260,
  ],
  [
    'Grid mounting',
    '将目标装到网格，建立足够的导热与机械支撑。',
    '确认连接区、目标方位和后续两面可达性，再分离探针。短而刚的支撑有利于减小漂移。',
    '30 kV、0.26 nA 为网格连接案例',
    30,
    260,
  ],
] as const
const op = useOperation()
const selected = ref(0),
  time = op.numeric('segment')
const step = computed(() => steps[selected.value])
function calculateStep() {
  // Finding and deposition never replace milling conditions.
  if (op.linked.value && (selected.value < 3 || selected.value > 5)) op.toggle()
  const [name, , , , voltage, current] = step.value
  const pattern =
    ['取像', 'Rectangle', 'Rectangle', 'RCS', 'CCS'][selected.value] ?? name
  Object.assign(op.params.value, {
    device: 'Helios 5 UX',
    voltage: String(voltage),
    current: String(current),
    pattern,
  })
  op.setK('')
  if (op.linked.value) op.shared.source.value = '西湖 UX SOP §7.3'
}
const dose = computed(() =>
  Number.isFinite(time.value) &&
  time.value >= 0 &&
  Number(op.params.value.voltage) > 0 &&
  Number(op.params.value.current) > 0
    ? exposure(
        Number(op.params.value.voltage),
        Number(op.params.value.current),
        time.value,
      )
    : null,
)
</script>
<template>
  <section class="op-box">
    <label
      >选择制样阶段<select v-model.number="selected">
        <option v-for="(s, i) in steps" :value="i">
          {{ i + 1 }} · {{ s[0] }}
        </option>
      </select></label
    >
    <div class="op-title">{{ step[0] }}</div>
    <p>{{ step[1] }}</p>
    <p><strong>进入下一阶段前</strong>　{{ step[2] }}</p>
    <p>
      {{ step[3] }}。来源为西湖 UX SOP §6.6 / §7.3 及附表，未给出目标设备实测。
    </p>
    <button @click="calculateStep">按案例计算本步电荷</button>
    <p class="op-note">
      定位及沉积案例在独立算例中计算。挖沟、预减薄与 U 切可联动下方加工参数。
    </p>
    <button @click="op.toggle">
      {{ op.linked.value ? '共享操作参数 · 解除联动' : '独立算例 · 恢复联动' }}
    </button>
    <div class="op-inputs">
      <label
        >本次开束时间 (s)<input
          type="number"
          step="any"
          min="0"
          v-model.number="time"
      /></label>
    </div>
    <p v-if="dose">
      当前 {{ op.params.value.voltage }} kV / {{ op.params.value.current }} pA
      的电荷 {{ f(dose.charge) }} nC，入射能量 {{ f(dose.energy) }} µJ。
    </p>
    <MaterialLab
      v-if="selected >= 3 && selected <= 5"
      :key="selected"
      :operation="op"
    />
  </section>
</template>
