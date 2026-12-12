# 成像与探测器

## 信号与相互作用区域 {#interaction-volume}

**探测器所在的位置决定它接收哪些方向、能量和种类的信号。** 侧向 SE 对局部坡向敏感，近轴 BSE 有助于在平截面区分平均原子序数，EDS 则辨认特征 X 射线能量。一次电子可以深入样品，只有部分产生的信号能逸出并落入实际接收立体角。晶向、倾角和遮挡都会改变这一步。[七个不同的成像量](./01-fundamentals.md#voltage-current) · [Goldstein](../references.md#goldstein)

<ScienceLab kind="interaction" figure="2.1" />

## SEM 参数选择 {#sem-settings}

找样需要宽视场和足够计数，西湖 UX 采用 5 kV、0.4 或 0.8 nA、ETD。拍表面浅划痕可比较 5 与 3 kV 的 SE 像，在相同视场重新调焦后比较边缘过渡和窄缝。平截面上的两相先用 BSE 比较反差，再分点取谱确认元素；电子透明薄片则可用 STEM-BF 比较透射。具体调焦与曝光判断见操作页。[西湖 UX §6.6](../references.md#westlake-ux) · [SEM 找样实操](../operations/imaging.md#sem)

### 做 EDS 时，怎样选电压和电流？ {#eds-voltage}

**在抛光钢块上测 Fe K 系谱线时，可以这样选。** 先查 Fe 的 K 壳层电离阈值 7.112 keV。样品偏压为零时，5 kV 的电子能量低于这个阈值。若分析区是足够大的均匀相，可以从 **15 kV** 试取一张谱，入射能与阈值的比值约为 **2.1**。在颗粒中心和相邻基体分别取谱，看目标峰相对背景能否辨认。这里的 15 kV 是按 Fe K 阈值选出的试拍值。[NIST 铁 K 吸收边](../references.md#nist-fe-k) · [Goldstein，特征 X 射线](../references.md#goldstein)

若颗粒很小，电子可以在周围基体中激发 X 射线，即使 SE 图里界面很锐利，EDS 元素图的边缘仍会变宽。这时可试较低着陆能和可激发的低能谱线，并检查峰重叠。若分析区足够大、谱峰仍淹在背景里，先延长活时间。需要提高采集速度时再加一档电流，观察有效计数率和探测器死时间。多收光子能改善峰的计数统计，空间上混入的基体信号也会一起累积。[Newbury，低能谱峰辨认](../references.md#eds-low-kv) · [Goldstein，X 射线产生体积](../references.md#goldstein)

## 探测器位置和模式 {#detector-modes}

| 软件控制 | 实际选择 | 先问自己 |
| --- | --- | --- |
| Beam Type | 入射电子束或 Ga⁺ 离子束 | 目标是低损伤观察、离子观察还是去除材料？ |
| Detector Type | 接受信号的硬件 | 需要看边缘、成分、元素，还是薄样透射？ |
| Detector Mode | 同一硬件的电极设定、分区或读出通道 | 目标是增强 SE、BSE、SI 还是某个散射角？ |
| SEM Mode | 电子物镜的磁场与系统配置 | 当前要找样、拍高分辨表面，还是做能谱？ |
| Electron Source Mode | 电子源的工作点与能量展宽 | UX 的 UC 能否在所需电压和电流内工作？ |

**把同一处深槽看两遍。** 先选“找样与标记”，看侧置 ETD 需要怎样的逸出路径。再选“看深槽底”，沿图中高亮的轴向通道追踪信号。如果视场没变、只有朝向 ETD 的一面特别亮，值得换一个收集方向复查遮挡。要判断台阶两侧是否为不同材料，再对照平坦区域的 BSE 和特征谱线。[收集几何与探测器模式](../references.md#manual-m) · [EDS 选压](#eds-voltage)

<DetectorExplorer />

ETD、ICE 和 CCD 的相对方位来自手册 Stage Location Overlay 的示例。ICE 固定在离子柱末端附近，TLD 的收集路径经过电子物镜，ICD 与 MD 属柱内功能区。图中 DBS 的 ABS、CBS 指两种分区方式。可伸缩 BSE 探测在物镜下方，STEM 3+ 则在电子透明薄片下方。EDS 从侧向接收 X 射线，CCD 收集腔内照明的反射光。用本机导航叠层和选件清单确认实机布局；公开 CX/UX 规格书和实验室配备存在差异。[Sequence M，3-18、3-64、3-66、4-21 至 4-36](../references.md#manual-m) · [CX 规格](../references.md#tf-cx) · [UX 规格](../references.md#tf-ux) · [西湖 UX](../references.md#westlake-ux)

### 位置怎样选择信号

| 探测器及位置 | 选择机制 | 优势与优先任务 |
| --- | --- | --- |
| ETD，样品侧上方 | 正栅压吸引慢 SE，负栅压排斥其中一部分。面向探头的坡面具有更开阔的出射视线，背面可能遮挡。 | 方向性起伏鲜明，适合低倍定位和裂纹。 |
| ICE，靠近离子柱末端 | 在离子侧有直达的收集路径。Grid 按电荷与动能筛选，SI 模式中 Converter 将次级离子转成可放大的电子信号。 | 同一截面比较离子激发的 SE 与 SI，后者对表面成分和产额敏感。 |
| TLD，穿过电子物镜 | 浸没场引导出射电子沿轴返回。Suction Tube 决定慢电子能否进入，Mirror 偏转电子或转换高能信号。 | 高分辨表面与有轴向逃逸路径的深槽，侧探头容易在这里被槽壁挡住。 |
| ICD / MD，柱内 | 孔径与场选择进入柱内的角度和能量。ICD 偏重近轴 BSE，MD 与 TLD 采到不同能量权重。减速会加速、准直出射电子，使两者都可能混收 SE/BSE。 | 平截面成分衬度；MD 可与 TLD-SE 同时读出。 |
| ABS，物镜下方位分区 | 一阶近似下相对区输出为 $S_0\pm g$，求和保留共同项，求差突出与坡向相关的 $2g$。 | 检查凸起、坡向以及成分图中的地形干扰。 |
| CBS，物镜下同心环 | 忽略场弯曲，离样品轴向距离 $L$、半径 $r$ 对应极角 $\arctan(r/L)$。内外环改变角度加权，实际比例随 WD 和场而变。 | 用同一区域的内外环比较近轴成分与地形贡献。 |
| STEM 3+，薄片下方 | 电子必须穿过薄片。BF 中心区收直透及小角电子，DF 接收离轴电子，HAADF 外环接收高角散射。 | 找透明区、比较衍射或质量厚度对比。 |
| EDS，倾斜的侧向窗口 | X 射线沿直线出射。产生深度 $z$、出射角 $\psi$（相对表面）的平面试样内路径是 $z/\sin\psi$。低出射角加重吸收，夹具可直接遮挡。 | 识别元素。选择分析 WD 让发射区对准窗口并保留视线。 |
| CCD，腔壁 | 光学相机接收照明反射光，手册列有红外 LED 照明。 | 看台面、附件与极靴相对位置。 |

型号选择器依据 2021 规格中的星号区分标准配置与选配。手册表 4-1 将电子束的 ETD 和 ICE 列在 Mode 1，TLD 的子通道另有模式及倍率偏好。具体读出见总览的状态说明。[Sequence M，4-21–36](../references.md#manual-m) · [CX 规格](../references.md#tf-cx) · [UX 规格](../references.md#tf-ux)

## 探测器偏压 {#detector-bias}

<DetectorMechanism />

::: details 通用栅极静电算例
<ScienceLab kind="bias" figure="2.5" />
:::

**ETD** 的栅极先按能量和入射方向改变收集概率，闪烁体将入射粒子信号变成光，光电倍增管放大。正 Grid 容易吸引低能 SE；负 Grid 会反射一部分 SE，能穿过势垒的高能电子仍会被读出。SE/BSE 是偏向的信号成分，边缘产生的次级电子与散射贡献可交叠。

**ICE** 在 SE 模式典型使用正 Grid，BSE 与 SI 使用负 Grid。Grid 决定入口筛选，Converter 在 SI 模式参与把离子到达事件转为可读信号。ETD 与 ICE 可争夺同一部分 SE。较大的 Custom 偏压变化会改变局部场和束心，换设置后用固定标记复核 coincidence，再按本机流程加工。[Sequence M，4-23、4-25 至 4-26](../references.md#manual-m)

**TLD** 的低能电子先经物镜区域。正 Suction Tube 加强抽取，负值排斥低能电子；Mirror 能偏转加速后的 SE，在 BSE 模式也可参与信号转换。Charge Neutralization 使用零管偏压；Down-hole Visibility 提升抽取，用于观察深槽时仍需保留能逃逸的几何通道。长驻留可让 ICD/MD 统计更稳定。DBS 的各区权重随 WD、镜筒磁场和样品偏压变动，同一分区在不同条件下不能直接比较绝对成分。[Sequence M，4-24、4-26 至 4-30](../references.md#manual-m)

## 物镜模式和 UX 电子源 {#sem-modes}

切换 Field-Free、Immersion 或 EDX 改变样品附近的磁场与收集路径，同一物镜仍在原位。浸没场能把慢电子导向穿镜探测器；EDX 保持较弱的场以偏转部分背散射电子，X 射线本身沿直线飞行。[物镜剖面与 EBSD 几何](./03-optics.md#objective-design) · [Sequence M，4-40–41](../references.md#manual-m)

<BeamMechanism kind="lens" />

| 模式 | 好处及何时用 | 物理条件 |
| --- | --- | --- |
| Mode 1 · Field-Free | 宽视场找样、检查位置与附件 | 关闭磁浸没，样品附近物镜场较弱；ETD 或 TLD 可用于普通 SE。 |
| Mode 2 · Immersion / UHR | 在合适 WD 下拍超高分辨图，TLD 可获得更强的轴向 SE 收集 | 磁场延伸至样品面，电子螺旋运动。探针形成与信号收集一起改变；切换后复核焦点、像散与视场。 |
| Mode 3 · EDX | 测谱和元素分布 | 较弱的浸没场可把部分 BSE 从射线探测路径导走。仍需足够的激发过电压及 EDS 视线。 |
| UX · UC / UC Auto | 低柱压、低电流时减少能量展宽导致的色差 | Sequence M 给出 UC 上限 5 kV、100 pA 与小于 0.2 eV 的能量展宽。UC 属于电子源；Immersion 属于物镜。 |

**UC+ 从源端缩窄能谱。** 同一 $E$、$C_c$ 和半角下，能散缩为三分之一，色差直径也缩为三分之一。选择较窄能量带会限制可用电流，因此 UX 的 UC 与高电流 EDS 属于不同工作区。负样品偏压则让电子在柱内以较高能量传输，到试样前才减速，两种办法可分别理解。[JEOL 减速物镜](../references.md#jeol-decel)

<EnergyBand />

切换场模式后，新的最佳焦点和探测器接受角可能改变。手册与厂商的光学规格按各自版本使用。[Sequence M，4-40 至 4-41](../references.md#manual-m) · [UX Electron Optics](../references.md#tf-ux)

## 样品偏压与束流减速 {#beam-deceleration}

**Detector Bias** 改变收集极周围电场，调整信号的去向。**Stage Bias** 改变样品与柱端之间的电势差，同时改变入射和出射电子。**Beam Deceleration** 利用负样品偏压，以较高柱压保持探针性能，并降低样品那一端的入射能。

柱端作零电势参考，$V_{\rm column}$ 是正的加速电压幅值，$V_{\rm stage}$ 是带符号的样品偏压。若两项都以 V 给出，则 $E_{\rm landing}=e(V_{\rm column}+V_{\rm stage})$；若柱压用 kV，则以 eV 表示的能量是 $1000 V_{\rm column}[\mathrm{kV}]+V_{\rm stage}[\mathrm V]$。例如 5 kV 加 −2 kV 得 3 keV；离开样品的电子反向跨越这段负电势，可增加约 2 keV 的动能。低能 SE 的角度压缩更明显，部分电子经中心孔漏失。MD、ICD、TLD 和 CBS 因收集位置、孔径和分区不同，各自接受到的能谱也随之改变。[Sequence M，4-42 至 4-45](../references.md#manual-m) · [SEM 低压原理与机型规格](../references.md#tf-ux)

负偏压适于在低 landing energy 下保留探针性能，并让部分低能信号进入探测器响应范围。样品边缘、显著倾斜或粗糙面会扭曲减速场，产生位移、像散或模糊。实际工作时检查本机选件、接地、几何和互锁。Sequence M 明确限制减速与 FIB 成像、加工及 EasyLift 同时使用。[Sequence M，4-42 至 4-45](../references.md#manual-m)

<ScienceLab kind="deceleration" figure="2.6" />

[进入 SEM 和 FIB 成像操作页](../operations/imaging.md)
