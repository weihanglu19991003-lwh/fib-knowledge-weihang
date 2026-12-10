# FIB 基础原理

## 双束系统与信号 {#dualbeam}

**DualBeam（双束）** 把扫描电子束和聚焦离子束放在同一个真空腔。两束的设计交点让用户在同一个目标区域切换观察与去除材料。SEM 主要通过散射和发射信号成像。Ga⁺ 可以触发次级信号，也能把动量传给固体原子，使近表面原子逸出（sputtering，溅射）。其余能量可能留在固体里，离子也可能停留形成注入。双束交点、工作距离与共心倾转的区别见[空间几何](./04-geometry.md#coincidence)。[NPL，FIB 技术基础](../references.md#npl143) · [Thermo Fisher 教材](../references.md#tf-learning)

<SciencePlate kind="columns" number="1.1" />

<SciencePlate kind="mechanisms" number="1.2" />

2021 年规格书中，CX 配 Tomahawk HT，UX 配 Phoenix。两个型号的 SEM 和 Ga⁺ 能量范围、离子柱、探测器选配及样品台并非一套规格。厂商列出的同位点离子分辨率还取决于采用统计法还是选择边缘法。比较分辨率前先对齐方法、束流、电压与工作距离。[CX，Ion optics](../references.md#tf-cx) · [UX，Ion optics](../references.md#tf-ux)

## 电压、电流与剂量 {#voltage-current}

**Accelerating voltage（加速电压）** 设定单个带电粒子跨越的电势差。**Beam current（束流电流）** 计量单位时间通过截面的电荷量。对正值电压幅值和单电荷粒子，$E=eV$，$\dot N=I/e$，入射束流功率 $P=IV$。电子在有样品偏压时还要区分柱压与样品实际入射能。$e$ 的 SI 定义精确值为 $1.602176634\times10^{-19}\,\mathrm C$。[BIPM，§2.2、表 1](../references.md#r1) · [电子减速](./02-imaging.md#beam-deceleration)

<ScienceLab kind="voltage" figure="1.3" />

保持电压并把电流从 10 pA 提高到 1 nA，粒子通量增至 100 倍。保持电流并把 5 kV 改到 30 kV，单电荷粒子的电势能变化增至 6 倍。功率是束流携带的能量率。样品实际吸收的热功率还取决于能量沉积、溅射与电子逸出。

一段恒流曝光的总电荷为 $Q=It$。均匀照射面积 $A$ 时，平均粒子面剂量 $\Phi=It/(eA)$。10 pA 照射 10 s 与 100 pA 照射 1 s 的理想总离子数量相同。束斑、步长或照射顺序发生变化时，局部剂量及加工结果仍可不同。[NPL，多遍曝光与图 26](../references.md#npl143) · [驻留与重叠](./05-milling.md#dwell-time)

## 入射能量与材料去除 {#energy-and-sputtering}

提高 SEM 电子入射能通常扩大同一块材料中的散射范围。同等几何下，较小的入射能可使成像更偏表面，但电子光学像差、充电、探测器以及信号统计可能限制图像质量。成像应围绕所需信号取舍，不能用高压或低压单独排序。[Goldstein 等，电子束—样品相互作用](../references.md#goldstein) · [信号与作用体积](./02-imaging.md#interaction-volume)

<SciencePlate kind="energy" number="1.4" />

**Sputtering yield（溅射产额）** $Y$ 指每个入射离子平均溅射逸出的靶原子数。若 $Y$、原子数密度 $n_{\rm at}$ 恒定并忽略再沉积，理想去除体积率为 $\dot{\mathcal V}=YI/(e n_{\rm at})$。材料键合、离子能量和入射方向均可能改变产额。束流进入晶体开放方向时，沟道效应还能改变能量沉积；深槽侧壁则可能接住原本已溅射的物质。[Sigmund，碰撞级联与溅射机制](../references.md#sigmund) · [NPL，离子柱与再沉积](../references.md#npl143) · [缺陷机制](./06-artifacts.md)

<SciencePlate kind="current" number="1.5" />

小电流通常用于减小束斑或减少单位时间注入，但延长驻留或增加重复扫描会重新积累剂量。FIB 去除边界还取决于束流尾部、超过材料去除阈值的区域和邻近结构。切换电流后确认焦点与束心，再比较实际去除的体积与边缘。[NPL，Minimising ion beam damage](../references.md#npl143) · [束流尾部](./03-optics.md#beam-profile)

[进入对应操作流程并使用本页所学](../operations/imaging.md)
