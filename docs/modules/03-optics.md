# 束流光学

## 光阑、透镜与源亮度 {#aperture-lens}

光源亮度描述单位面积、单位立体角能送入多少电流。Schottky 热场发射利用高温和尖端电场降低发射势垒，获得尺寸小且稳定的虚源。聚光镜把源像缩小，有限孔径只接纳一部分角度。理想保守光学只能重新分配面积与角度，无法无代价地把任意电流挤入一个小点。[JEOL，电子探针](../references.md#jeol-probe) · [SEMOS，源及透镜成像](../references.md#semos)

### 电流、孔角和四项探针直径 {#probe-model}

对均匀圆形源像和近轴圆锥，面积 $A=\pi d_0^2/4$，立体角 $\Omega\simeq\pi\alpha^2$。由 $I=B A\Omega$ 得

$$B\simeq\frac{4I}{\pi^2d_0^2\alpha^2}.$$

$$d_0=\frac{2}{\pi\alpha}\sqrt{\frac I B},\qquad B_r\simeq B/V.$$

$I$ 为探针电流（A），$B$ 为当前能量下的普通亮度（A m⁻² sr⁻¹），$\alpha$ 为样品处会聚**半角**（rad）。$B_r$ 为约化亮度（另除以 V），适于非相对论、近轴且无显著空间电荷损失的保守加速系统。用 $B_r$ 比较不同柱压时，应先换回各能量下的 $B$。在下图切换亮度条件，可分别考察镜筒能量变化和源像缩小对探针的贡献。

$$d_p^2=d_0^2+d_d^2+d_s^2+d_c^2.$$

$$d_d\simeq\frac{0.61\lambda}{\alpha}.$$

$$d_s\simeq0.5 C_s\alpha^3,\quad
d_c=C_c\alpha\frac{\Delta E}{E}.$$

采用 JEOL 词条的**等效探针直径近似**。源像为等效圆直径，衍射项用 0.61 约定，像差项用最小弥散斑的特征直径，最后平方相加。这个组合给出统一的工程宽度估计。Airy 第一暗环的全直径约 $1.22\lambda/\alpha$，也不能把其中一项单独替换成 FWHM 后继续相加。$\lambda$、$C_s$（球差系数）、$C_c$（色差系数）与 $d$ 使用同一长度单位；$\Delta E$ 与 $E$ 同用 eV。$E$ 是此均匀柱模型的电子动能；减速物镜存在空间变化的能量与场，预测它需要沿光轴计算轨迹。[JEOL 探针模型及两组示例](../references.md#jeol-probe) · [SEMOS 光学模拟](../references.md#semos)

| 增大会聚半角（固定 $I,B,E$） | 对探针的影响 |
| --- | --- |
| 几何源像、衍射 | 两项均按 $1/\alpha$ 减小。更大的接受立体角容许更小源像，较宽波前也降低衍射展宽。 |
| 球差 | 边缘射线比近轴射线聚焦更强。孔角加倍，球差直径增为八倍。 |
| 色差 | 同一激励对不同动量的电子聚焦不同。孔角加倍，色差直径加倍。缩小 $\Delta E$ 或提高 $E$ 可降低此项。 |

**换档时先看哪条曲线？** 先在 5 kV 把 20 pA 提到 80 pA。固定半角，几何源像直径增加一倍，衍射和像差项不变。总直径按四项平方和开根号，因此增幅小于一倍。再恢复 20 pA，比较 5 和 15 kV。若保持约化亮度，普通亮度随电压增大，源像也会缩小。回到实际样品，仍需对照[信号的产生与逸出范围](./02-imaging.md#interaction-volume)。

<ProbeLab />
<OpticsPlate kind="aberrations" />
<MillingMechanism kind="aperture" />

同一标样上想分开很近的两条边，可先比较小电流。若需要 EDS 计数，可提高电流并重新调焦。换光阑时通量和半角常一起变，实际束径由各项竞争决定。[SEM 选档案例](../operations/imaging.md#sem)

## 从发射尖端到样品 {#columns}

<OpticsPlate kind="columns" />

| 光路中的位置 | 设计理由及控制量 |
| --- | --- |
| 电子枪、引出极、加速区 | Schottky 尖端提供有限亮度及能散。紧邻尖端的引出极建立局部强场以控制发射，加速电势决定束能。两种电压承担不同任务。 |
| 聚光镜、物镜光阑 | 聚光镜控制源的缩小倍率和照在孔上的束宽。光阑截去大角度射线，限制电流及球差。偏心孔会选择偏轴束。 |
| 消像散器、扫描偏转器 | 多极校正使两个正交方向的焦点接近。成对扫描线圈是通用 SEM 的一种实现，使束绕近似支点扫描，控制落点而保持聚焦。CX/UX 规格列的是**静电扫描**。 |
| 物镜、极靴、工作距离 | 物镜线圈激励磁路，极靴把磁场集中到轴附近。末级透镜把中间源像投到试样上，WD 影响焦距、会聚角和腔内空间。 |
| Ga LMIS、引出及加速 | 液态镓润湿钨针，尖端强场形成液锥并发射 Ga⁺。引出与加速共同设定发射状态和束能。G3 CX 教材 §2.2.2 的 suppressor 调节尖端局部电场与发射量。该例的电极连接仅对应 G3，公开 Helios 5 规格未给出相同结构。[G3 培训教材](../references.md#training-g3) |
| 静电透镜、孔条 | 电极间弯曲的等势面会聚离子。孔条选择电流及孔角，有限虚源和能散最终投影到样品面。相同动能下离子磁刚度 $p/q=\sqrt{2mE}/q$ 远高于电子。这里 $p$ 是动量（kg·m/s），$m$ 是质量（kg），$E$ 是动能（J），$q$ 取电荷的绝对值（C）。静电聚焦与偏转便于实现紧凑的重离子光柱。 |
| 多极偏转、消像散、Quad steering | 不同电极组合控制落点、束轴对中及正交方向聚焦。调焦时边缘横移提示对中偏差；穿焦时长轴换向提示像散。Quad steering 用于离子束对中。 |
| 停束、分级真空 | 停束偏转将束移出通光孔，限定回扫、跳点和每点的实际曝光。小孔限制气体传导，独立抽气级维持源区与样品腔的压力差。 |

图与表给出通用的功能次序。23 位孔条、两级差分抽气见两份 Helios 规格；专有电极形状、消像散器与偏转器的实际间距未公开。[NPL，离子源与双束](../references.md#npl143) · [Orloff](../references.md#orloff-fib) · [CX](../references.md#tf-cx) · [UX](../references.md#tf-ux)

## 物镜设计与样品空间 {#objective-design}

**物镜离样品近，常可用更短焦距和较小的像差系数。** 末级透镜需要把有限角度的束会聚到样品。对相近的磁路与孔角，把强场和主面布置得更靠近试样，通常能缩短焦距，减小 $C_s,C_c$ 对探针的影响。实际系数由场分布决定，单个 WD 读数不足以反算像差。[JEOL 物镜](../references.md#jeol-objective)

<OpticsPlate kind="objectives" />

外置物镜给大块试样、倾转和侧置附件留出空间。间隙内物镜把试样送进极靴间的强场，适合小样品和高分辨成像。半浸没（snorkel）物镜把强场伸向镜外，使大样品也能利用近场聚焦。复合物镜则用电极叠加静电场，调节近样品能量和透镜作用。前三个名称描述**试样相对磁极的位置**，第四个描述**聚焦场的组成**，两种分类可以重叠。[In-lens](../references.md#jeol-inlens) · [Semi-in-lens](../references.md#jeol-semi) · [减速场](../references.md#jeol-decel)

浸没场也作用于出射电子。均匀磁场中的回旋半径 $r_L=p_\perp/(eB_m)$，其中 $p_\perp$ 为横向动量，$B_m$ 为磁通密度（T）。慢 SE 更易沿轴被引入穿镜通道，较快的 BSE 角分布也会重新映射。X 射线沿直线传播，EDX 模式改变的是伴随电子背景及收集条件。EBSD 则依赖出射电子方向到屏上位置的对应，强场可能弯曲轨迹，使花样位置与几何标定改变。Helios 的 Field-Free、Immersion/UHR 和 EDX 是同一系统的工作模式。[Helios 模式与信号图](./02-imaging.md#sem-modes) · [Sequence M 4-40–41](../references.md#manual-m)

## 束流剖面与尾部 {#beam-profile}

**Beam profile（束流剖面）** 描述探针横向分布。此处用一维高斯核心与标准差 $4\sigma$ 的宽尾叠加，总积分归一为 1。尾部份额是模型参数，未由仪器拟合。累计曲线为 $D(x)=Tf(x)$，阴影是超过假设阈值 0.2 的区域。即使核心尺寸不变，尾部随曝光累计也可扩大超阈值区域。图的一维线分布与二维轴对称面密度具有不同归一化和单位。[教学模型与假设](../references.md#m1) · [NPL，束尾与加工边缘](../references.md#npl143)

<ScienceLab kind="profile" figure="3.2" />

## 聚焦、离焦与像散 {#defocus}

**Focus（聚焦）** 调整束腰相对样品的位置。**Defocus（离焦）** 描述样品离开选定的最佳焦面。**Astigmatism（像散）** 使不同方向对应不同最佳焦面，穿焦时拉伸方向可能互换。**Stigmation（消像散）** 校正这种方向性失配。单纯移动束流中心属于 **Beam offset**，无需出现拉伸。**Depth of field（物方景深）** 指样品沿轴向仍能获得可接受清晰度的范围。**Depth of focus（像方焦深）** 描述像侧的容许焦面变化，具体判据需要说明采用的成像模型。[Goldstein 等，探针形成](../references.md#goldstein) · [西湖 UX，聚焦与消像散](../references.md#westlake-ux)

在稳定边缘上缓慢穿过焦点。**全方向一起变虚**，优先改 Focus。**一点焦前呈横向拉长、焦后呈纵向拉长**，优先消像散。**边缘在调焦时整体移动**，检查 Lens Alignment 或离子 Quad Steering；先用固定标记排除台漂。Beam Shift 用于平移视野内靶点，调整后仍需核对束心与像差。可在操作章的[穿焦图](../operations/preparation.md#alignment)直接比较这三种表现。[Sequence M，Table 3-25](../references.md#manual-m)

<FocusLab />

二维轴对称展宽模型保持积分电流 $I$，假设样品面束宽为 $\sigma$：

$$j(r)=\frac{I}{2\pi\sigma^2}\exp\!\left(-\frac{r^2}{2\sigma^2}\right).$$

$\sigma$ 加倍时峰值变为四分之一。离焦位置、样品面 $\sigma$ 和软件 **Blur** 属于不同层面的量。组件独立输入焦点示意与 $\sigma$，以避免把无标定的轴向离焦量换算成真实束径。[模型推导](../references.md#m1)

<ScienceLab kind="defocus" figure="3.4" />

## 束心与选档变动 {#alignment}

**Aperture alignment** 调整光阑与束轴的对中，**Beam shift** 用偏转改变样品面靶点。**Quad steering** 是指通过多极偏转控制束路的校正类操作，具体 UI 行为须与本机软件文档相对照。**Lens alignment** 与焦点、轴对中相关，不能用任意 beam shift 抵消所有离轴像差。改变电流若涉及另一光阑或光学条件，先在可牺牲区域检查焦点、像散、实际束心与成像/加工边界，之后再回 ROI。[NPL，Setup 与初步聚焦](../references.md#npl143) · [西湖 UX，§6.6](../references.md#westlake-ux)

[进入对应操作流程并使用本页所学](../operations/preparation.md)
