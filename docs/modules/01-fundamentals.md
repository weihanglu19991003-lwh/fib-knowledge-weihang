# FIB 基础原理

电子束把表面的形貌、成分和晶向差异转换为可收集的信号。镓离子束还会移走原子、留下植入离子和晶格缺陷。双束仪把两条光轴交在同一点，因而可以用电子束观察刚由离子束暴露的截面。[双束几何](./04-geometry.md#coincidence) · [找样起点](../operations/imaging.md#sem)

## 双束系统与信号 {#dualbeam}

电子撞入材料后会弹性散射、激发低能二次电子（SE），还可电离内壳层而产生特征 X 射线。背散射电子（BSE）是返回真空的入射电子。Ga⁺ 把动量传给靶原子，引发碰撞级联。靠近自由表面的反冲原子获得足够的向外动能后可以逸出，形成溅射。[Goldstein](../references.md#goldstein) · [NPL 第 2–3 章](../references.md#npl143)

<SciencePlate kind="columns" number="1.1" />
<SciencePlate kind="mechanisms" number="1.2" />

### Helios 5 CX 与 UX 的设计取舍 {#cx-ux}

两款都采用 Schottky Elstar 电子柱、磁浸没物镜与静电扫描。CX 的 UHR 柱提供较高的最大分析电流，UX 的 Extreme HR 柱带 UC+ 单色器，优先改善低能量、小电流下的探针。离子侧的差异主要在可用通量和低能聚焦性能。[CX 规格第 3 页](../references.md#tf-cx) · [UX 规格第 1、3 页](../references.md#tf-ux)

| 2021 规格与测试条件 | Helios 5 CX | Helios 5 UX |
| --- | --- | --- |
| 电子柱压 / 电流 | 0.2–30 kV / 0.8 pA–176 nA | 0.35–30 kV / 0.8 pA–100 nA |
| 负样品偏压 / 最低着陆能 | 减速为选配，最低 20 eV 依配置 | 列有减速与 UC+，最低 20 eV |
| 最佳 WD，电子像 1 kV | 1.0 nm，带减速时 0.9 nm | 0.7 nm |
| 双束交点，SEM WD 4 mm | 15 kV 时 0.6 nm；1 kV、减速与 DBS 时 1.5 nm | 15 kV 时 0.6 nm；1 kV 时 1.2 nm |
| Ga⁺ 柱压 / 电流 | Tomahawk HT，0.5–30 kV / 1 pA–100 nA | Phoenix，0.5–30 kV / 1 pA–65 nA |
| 30 kV 离子像，交点 | 统计法 4.0 nm，选择边缘法 2.5 nm | 同一组测试方法和标称值 |

表中能量与电流列出工作范围的端点。选择边缘法与统计法对同一束给出不同数字，比较两台仪器要固定测试方法。CX 的高流档适合大体积去除；UX 的 Phoenix 公开设计强调低至 500 V 的离子聚焦，便于 TEM 末段减少新损伤，同时保住局部清理的横向定位。两款都能设置 500 V，仅靠最低电压无法推出低压束径。

两份规格中的 **60-degree dual objective lens** 用极靴外形为较大试样的倾转留出空间，60° 描述设计，并非通用安全倾角。**ConstantPower** 以热稳定性为目标，减少透镜热状态改变引起的焦点和像移。**SmartAlign** 减少用户手动对中步骤。离子飞行时间近似 $t=L\sqrt{m/(2qV)}$，在均匀漂移区，$m$ 为离子质量（kg），$q$ 为电荷（C），$V$ 为加速电压（V）。低能离子走过相同长度 $L$（m）所需的时间（s）更长；**TOF correction** 针对传输延迟带来的时序问题。两级差分抽气隔离枪区和样品腔。规格没有公开专有控制回路、延迟补偿算法或电极尺寸。[CX Electron/Ion optics](../references.md#tf-cx) · [UX Electron/Ion optics](../references.md#tf-ux)

## 电压、电流与剂量 {#voltage-current}

**电压决定单个带电粒子获得的能量，电流决定每秒到达的电荷。** 在 SEM 中，两者都会影响入射探针。图像中两条边能否分开还取决于所收信号来自多大范围，以及两边的反差能否从噪声中辨认。

### SEM 加速电压

提高柱压会缩短电子波长，并降低同一绝对能量展宽所占的比例。在均一加速电势、无样品偏压时，电子动能 $E=eV$。非相对论近似与相对论修正分别为

$$\lambda_{\rm nr}=\frac{h}{\sqrt{2m_e eV}},\qquad
\lambda=\frac{h}{\sqrt{2m_e eV[1+eV/(2m_ec^2)]}}.$$

$h$ 是普朗克常数，$m_e$ 是电子静质量，$e$ 为元电荷，$c$ 为光速。以 V 代入加速电压，SI 结果是 m。1、5、30 kV 下修正波长分别约 **38.8、17.3、6.98 pm**。同一会聚半角 $\alpha$ 下，衍射展宽随 $\lambda/\alpha$ 减小，色差展宽随 $\alpha\Delta E/E$ 减小。波长比最终探针小得多，源像和像差同样参与定焦。[四项探针模型](./03-optics.md#probe-model) · [JEOL 探针直径](../references.md#jeol-probe)

**高压可以聚出较小的探针，也会让电子在样品中散射得更深、更远。** 低着陆能常有利于表面薄膜，但低柱压下的色差和衍射会放大入口足迹。UX 规格书在双束交点（SEM 工作距离 4 mm）列出 15 kV 的 0.6 nm 和 1 kV 的 1.2 nm；在最佳工作距离，1 kV 的标称值为 0.7 nm。工作距离、探测信号与测试方法都是读数的一部分。[UX 规格，第 3 页](../references.md#tf-ux)

<BeamMechanism kind="electron" />

以块体 Si 为例，Kanaya–Okayama 经验射程 $R(\mathrm{µm})\simeq0.0276 A E_0^{1.67}/(\rho Z^{0.89})$，其中 $E_0$ 用 keV，$A$ 为摩尔质量（g/mol），$\rho$ 用 g/cm³，$Z$ 为原子序数。Si 取 $A=28.09$、$\rho=2.33$、$Z=14$。5 → 15 kV 时，估算射程约从 **0.47 增至 2.9 µm**。射程表示穿透尺度，特定谱线的生成深度、BSE 返回范围和 SE 逃逸深度各有不同。下图按各自单位比较光学侧和材料侧。[Goldstein 第 11 章公开预览](../references.md#goldstein)

<EnergyCompetition />

| 量 | 含义与决定因素 |
| --- | --- |
| 探针直径 | 入射束在样品面的横向宽度，由源、孔角、波长和透镜决定。 |
| 相互作用体积 | 一次电子在靶内传递能量和动量的三维区域，依赖着陆能、材料密度及散射截面。 |
| 信号产生体积 | 产生某种信号的那部分相互作用体积。特征 X 射线仅能在电子能量仍高于相应电离阈值时产生。 |
| SE 逃逸深度 | 低能 SE 到达自由表面前仍可逸出的深度尺度。深处产生的 SE 多会损失能量。离轴返回的 BSE 也能激发浅表 SE。 |
| 空间分辨率 | 在给定信号与判据下可以区分的横向间距。探针、材料信号的横向来源及仪器稳定性共同限制它。 |
| 像素大小 | 样品面采样间距。水平视场宽 $W$、每行 $n_x$ 点时为 $W/n_x$。 |
| 信噪比 SNR | 信号相对于随机涨落的幅度。它决定微弱反差是否可辨，并不直接给出长度。 |

若探针与信号的**横向**响应均可近似为空间不变、独立的高斯核，卷积给出 $\sigma_{\rm image}^2=\sigma_{\rm probe}^2+\sigma_{\rm signal}^2$，各项用相同长度单位的标准差。逃逸深度是纵向量，不能直接代入这个横向公式。成分界面、长尾和充电下应使用实际线剖面。[Goldstein，电子信号和图像形成](../references.md#goldstein) · [EDS 选压](./02-imaging.md#eds-voltage)

### SEM 束流电流

**较大电流增加计数，也要求光学系统接纳更大的源面积或角度。** 固定亮度和会聚角时，几何源像直径 $d_0\propto\sqrt I$。固定驻留 $\tau$、有效收集比例 $\eta$ 时，独立计数的期望 $\bar N=\eta I\tau/e$，泊松标准差为 $\sqrt{\bar N}$，故计数受限的 $\mathrm{SNR}\propto\sqrt I$。电流加倍，几何源像项和理想 SNR 都增至约 1.41 倍，**总探针直径**的变化还取决于其余三项。

高分辨表面成像优先保住窄探针，稳定样品可用快扫帧平均补计数。EDS 在均匀大相中常可用更高电流积累光子，其空间取样还受 X 射线生成区限制。实机换档可同时改变光阑、会聚角、源工作点和聚光镜激励，两个电流读数不足以推出实际束宽。[亮度与最优孔角](./03-optics.md#probe-model) · [找样与快扫对照](../operations/imaging.md#sem)

### FIB 加速电压

Ga⁺ 经电势差 $V$ 获得约 $eV$ 的能量。LMIS 有有限的虚源和能量展宽，静电透镜对不同入射高度和不同能量的离子有球差、色差。降低能量通常使射程和级联深度减小，同时相对能散增大，低压探针可能变宽。单位电荷去除量还随能量、材料和入射角变化。硅侧壁约 88° 入射（相对法线）的案例中，30、5、2 keV 后的非晶层约为 22、2.5、0.5–1.5 nm。这些是沿深度测得的损伤层。[Mayer 图 4](../references.md#mayer) · [Orloff，离子聚焦](../references.md#orloff-fib)

<BeamMechanism kind="ion" />

### FIB 束流电流

高电流提供更多离子，适合开槽。接受更大的源相空间也可能扩大束斑核心和束尾。在保留区边缘即使局部电流密度很低，长时间累计仍会加工材料。因此，切口宽度取决于横向剂量、材料响应和再沉积。到 TEM 最终边界时通常先降流控制横向余量，最后降压控制新损伤深度。[NPL，束流与去除](../references.md#npl143) · [TEM 分阶段案例](./07-tem.md#stage-table)

<BeamMechanism kind="current" />

## 入射能量与材料去除 {#energy-and-sputtering}

对单电荷 Ga⁺，离子到达率、理想去除体积率和实测系数估算分别为

$$\dot N=\frac{I}{e},\qquad \dot{\mathcal V}=\frac{Y I}{e n_{\rm at}},\qquad \mathcal V_{\rm removed}=KIt.$$

$I$ 用 A，$Y$ 为每离子溅出的原子数，$n_{\rm at}$ 为靶材原子数密度（m⁻³），第二式得到 m³/s，并假定产额恒定且溅出物全部离开。实用估算采用同材料、角度、扫描策略标定的有效 $K$（µm³/nC），此时 $I$ 用 nA、$t$ 用 s。以 30 kV、80 pA 照射 20 s 为例，入射功率 $IV=2.4$ µW、电荷 1.6 nC、能量 48 µJ。局部发热还取决于沉积比例与散热路径。[Sigmund](../references.md#sigmund) · [实测 K](./05-milling.md#dose-depth)

<ScienceLab kind="voltage" figure="1.3" />

[进入 SEM / FIB 成像操作页](../operations/imaging.md)
