# 成像与探测器

## 信号与相互作用区域 {#interaction-volume}

**SE（Secondary electrons）** 主要是样品中的低能次级电子，能逃逸的多来自表层，常使边缘、倾斜面与微观地形突出。**BSE（Backscattered electrons）** 是经散射离开样品的入射电子，信号对成分、收集角、表面倾斜和晶向敏感。**SI（Secondary ions）** 是溅射出的带电粒子。离子像也可用 SE 产生对比，取决于收集器与设定。[NPL，信号与探测器](../references.md#npl143) · [Goldstein 等，成像信号](../references.md#goldstein)

<SciencePlate kind="signals" number="2.1" />

**Interaction volume（相互作用体积）** 由电子多次弹性及非弹性散射形成。一次电子的最深路径、BSE 出射位置、SE 逃逸层和特征 X 射线生成体积各有不同边界。图中用同一假想材料与任意长度单位演示入射能改变散射范围，不能从图量取深度，也没有把 SE 的逃逸层随电压等比例放大。[Goldstein 等，电子散射章节](../references.md#goldstein)

<ScienceLab kind="interaction" figure="2.2" />

## SEM 参数选择 {#sem-settings}

**5 kV、0.34 nA** 可以作为要评估的学习情境。现有源证实西湖 UX SOP §6.6 对找样给出 **5 kV、0.4 或 0.8 nA、ETD**，并建议对电子束敏感样品从较低电压开始。该 SOP 没有给出 0.34 nA 为通用起点。不同模式下实际档位与默认值要查本机。[西湖 UX SOP，§6.6](../references.md#westlake-ux)

在 0.34 nA、1 µs 示例中，每个像素平均有约 $2.12\times 10^3$ 个一次电子，通过探测效率、发射产额和几何接收后才产生实际计数。若计数为独立 Poisson 事件，信噪比的计数极限近似随 $\sqrt{N_{\rm detected}}$ 增长；漂移、充电与噪声会破坏这一近似。加电流、增加驻留或帧平均均可提高总计数，但分别可能牺牲束斑、单帧速度或漂移容忍度。低入射能可强化近表面信息，条件依赖的色差和充电同样影响分辨率。[Goldstein 等，图像形成](../references.md#goldstein) · [基本剂量](./01-fundamentals.md#voltage-current)

## 探测器位置和模式 {#detector-modes}

| 名称 | 2021 规格书或公开机构记录 | 解读 |
| --- | --- | --- |
| ETD | CX、UX 列 Everhart–Thornley SE | 样品腔 SE，收集效率受电场、几何与遮挡影响 |
| ICE | CX 标选配，UX 列腔内 SI/SE | 记录实际信号和偏压极性，避免从彩色图推断采集物种 |
| TLD | CX、UX 列镜筒内 SE/BSE | TLD-SE、TLD-BSE 是信号工作方式，同名硬件并不保证同一衬度 |
| ICD / MD | 两份均列柱内 ICD（SE/BSE）与 MD（BSE），CX 标选配 | 层级信息由规格书支持，具体角度、电子筛选机制与软件页待本机手册核实 |
| DBS | CX、UX 规格书列可伸缩定向固态 BSE 选件 | 可按接收角改变对比，具体分段读出按本机核对 |
| ABS / CBS | 西湖 UX §3 记载可伸缩 ABS/CBS | 记录只说明当地设备命名，不与 DBS 自动互换 |
| STEM 3+ | 两份规格书列可伸缩 BF/DF/HAADF 选件 | 探测透过薄样的电子，样品与探测器几何不同于体样 SE/BSE |

[CX，Detectors 与选配](../references.md#tf-cx) · [UX，Detectors 与选配](../references.md#tf-ux) · [西湖 UX，实机配置](../references.md#westlake-ux) · [ORNL 与 Georgia Tech 的 CX 配置示例](../references.md#ornl-cx)

<SciencePlate kind="detectors" number="2.3" />

**Beam Type** 回答用电子束还是离子束。**Detector Type** 指采集硬件。**Detector Mode** 指硬件选取的信号或读出方式。**SEM Mode** 指电子柱和成像条件的模式组合。仪器软件菜单文本和允许的组合取决于机型与版本。**Field-Free** 使样品附近物镜场较弱，适合对局域场敏感或有特殊几何约束的情境。**Immersion** 让物镜场延伸到样品，改变探针形成及出射电子收集，两套模式的成像条件需要重测。**EDX/EDS** 是采集特征 X 射线。对低入射能，先查目标谱线所需的激发条件；切换成像模式无法弥补没有足够过电压的入射能。[Goldstein 等，X 射线分析](../references.md#goldstein) · [CX/UX 磁浸没物镜标称](../references.md#tf-cx)

<SciencePlate kind="lensModes" number="2.4" />

## 探测器偏压 {#detector-bias}

**Detector bias（探测器偏压）** 改变收集极相对样品的电势。简单的接地样品、开口收集极模型中，正偏压吸引电子，负偏压可对低能电子形成势垒。高能 BSE 的能量通常远高于低能 SE，对这类电势尺度相对不敏感，但轨迹仍取决于角度、屏蔽与磁场。图中路径为原理示意，栅极输入范围不代表 CX/UX 的硬件范围。[NPL，SE 图像采集](../references.md#npl143) · [理想静电模型](../references.md#m1)

<ScienceLab kind="bias" figure="2.5" />

## 样品偏压与束流减速 {#beam-deceleration}

**Stage bias（样品偏压）** 改变样品相对柱端的电势。图中定义柱末参考 0 V、样品 $V_s$，电子带电 $-e$。能量守恒给出

$$E_{\rm landing}[\mathrm{eV}]=1000V_{\rm column}[\mathrm{kV}] + V_s[\mathrm V].$$

5 kV 柱压与 −2 kV 样品偏压理想得到 3 keV。把柱压直接设为 3 kV 并接地也得到 3 keV，但柱内探针形成和出射电子轨迹可以不同。能量余额非正时模型不再提供正常入射成像。规格书给出减速偏压范围 0 至 −4 kV，CX 标选配。图的范围是用于刻画截止条件的教学输入。[CX，Electron optics](../references.md#tf-cx) · [UX，Electron optics](../references.md#tf-ux) · [推导假设](../references.md#m1)

<ScienceLab kind="deceleration" figure="2.6" />

[进入对应操作流程并使用本页所学](../operations/imaging.md)
