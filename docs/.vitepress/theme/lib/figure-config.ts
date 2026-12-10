type Field = {
  key: string
  label: string
  min: number
  max: number
  step: number
  value: number
}
const f = (key: string, label: string, min: number, max: number, step: number, value: number): Field => ({ key, label, min, max, step, value })
export const configs: Record<string, { title: string; fields: Field[]; note: string }> = {
  voltage: { title: 'Voltage–Current · 电压与电流', fields: [
    f('v','加速电压 / kV',1,30,1,30),
    f('i','束流电流 / pA',1,30000,1,100)
  ], note: '假设单电荷粒子（电子或 Ga⁺），忽略能量展宽。能量条和通量条分别编码电压和对数电流。束流功率是入射能量率，样品吸收热功率还取决于能量沉积和逸出。' },
  interaction: { title: 'Interaction Volume · 相互作用区域', fields: [
    f('v','电子加速电压 / kV',1,30,1,5)
  ], note: '定性示意，非 Monte Carlo 模拟，无长度标尺。固定假想材料；各小图使用同一任意比例，区域大小不代表真实深度，不区分不同材料的密度与原子序数。' },
  bias: { title: 'Detector Bias · 探测器偏压', fields: [
    f('bias','相对样品的收集极偏压 / V',-100,300,10,100)
  ], note: '抽象静电收集模型：正偏压吸引电子，负偏压可抑制低能 SE。高能 BSE 对该电势尺度较不敏感。路径仅示意；非 ETD / TLD 等具体探测器的传递函数。' },
  deceleration: { title: 'Beam Deceleration · 电子减速', fields: [
    f('v','电子柱加速电压 / kV',1,30,1,5),
    f('bias','样品电势（相对接地柱）/ V',-10000,1000,100,-2000)
  ], note: '假设柱参考电势为 0 V，电子电荷为 −e；入射能量 E/e = 1000 Vcolumn[kV] + Vsample[V]。负样品电势使电子减速。此输入范围不是设备允许范围。' },
  geometry: { title: 'DualBeam Geometry · 双束几何', fields: [
    f('tilt','向 FIB 方向的样品台倾角 / °',0,90,1,0)
  ], note: '二维理想共心模型：SEM 与 FIB 轴夹角设为 52°，样品绕交点旋转，无高度或横向误差。真实设备几何与碰撞限制须核对本机 SOP。' },
  profile: { title: 'Beam Profile · 束流尾部与剂量', fields: [
    f('sigma','核心束宽 σ / 归一化单位',0.4,2,0.1,0.7),
    f('tail','宽尾部电流份额 / %',0,40,1,10),
    f('time','累计照射时间 / 相对单位',1,10,1,1)
  ], note: '一维归一化高斯与宽高斯混合模型；总电流固定。剂量 = 归一化强度 × 时间。虚线为假定加工阈值；越界不等于真实材料被去除。' },
  overtilt: { title: 'Overtilt · 锥度补偿', fields: [
    f('h','薄片高度 / µm',0.1,20,0.1,5),
    f('angle','初始单侧锥度角 / °',0,10,0.1,2),
    f('comp','每侧补偿角 / °',0,10,0.1,1)
  ], note: '对称双侧、平面侧壁模型；Δt = t底 − t顶 = 2h tan(α − β)。正值为底厚，负值为过补偿。单侧加工只取 h tan(α − β)。不预测真实去除量、再沉积或束流损伤。' },
  dwell: { title: 'Dwell Time · 驻留粒子数', fields: [
    f('i','离子电流 / pA',1,1000,1,10),
    f('us','单次驻留时间 / µs',0.1,100,0.1,1),
    f('passes','遍数',1,20,1,4),
    f('point','观察像素',1,32,1,12)
  ], note: 'N = Iτ/e，假设 Ga⁺ 单电荷离子。结果是平均数，可以小于 1，并不是每次驻留的确定粒子数；不含扫描回扫或 blanking 时间。' },
  overlap: { title: 'Overlap · 步长与重叠', fields: [
    f('d','约定束斑直径 / nm',1,100,1,20),
    f('overlap','X 重叠率 / %',0,95,1,50),
    f('oy','Y 重叠率 / %',0,95,1,50),
    f('i','电流 / pA',1,1000,1,10),
    f('us','参考驻留时间 / µs（50% X/Y）',0.1,100,0.1,1)
  ], note: '采用线性直径定义 p = d(1 − O)，圆为约定直径轮廓，曲线用 FWHM=d 的二维 Gaussian 点阵。Gaussian 束斑没有硬边界；此定义不等于重叠面积比例，需核对 Application File。' },
  defocus: { title: 'Defocus · 固定电流下的束斑扩大', fields: [
    f('i','总电流 / pA',1,1000,1,100),
    f('sigma','样品面束宽 σ / nm',1,50,1,10),
    f('focus','焦点状态（−1 上 / 0 在面 / +1 下）',-1,1,1,1)
  ], note: '二维圆对称 Gaussian：j(r) = I/(2πσ²) exp[−r²/(2σ²)]。积分总电流保持 I；σ 加倍时峰值降为 1/4。没有把镜筒离焦量换算为束宽。' },
  damage: { title: 'Damage Fraction · 侧壁损伤比例', fields: [
    f('d','圆柱直径 / nm',10,2000,10,200),
    f('layer','假设侧壁损伤层 / nm',0,100,1,20)
  ], note: '均匀圆柱截面、均匀侧壁损伤层：f = 1 − [max(0, D − 2δ)/D]²。不含顶底损伤；不推断强度、损伤层实际厚度或材料响应。' }
}

export type FigureValues = Record<string, number>
