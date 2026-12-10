# 成像与探测器

## 信号与相互作用区域 {#interaction-volume}

**先决定要看什么，再选收集信号。** 用 SE 找边缘、裂纹与表面起伏，用 BSE 在尽量平坦的截面区分成分，还可借助分区比较地形。想知道亮相究竟是什么元素，需要用 EDS 谱线核实。FIB 图像可使用离子激发的 SE 或溅射出的次级离子 SI。SE 的可逃逸部分多来自浅表；BSE 是经过散射后逸出的入射电子，其强度同时受原子序数、表面倾角、晶向与收集角影响。[Goldstein 等](../references.md#goldstein) · [NPL](../references.md#npl143)

<ScienceLab kind="interaction" figure="2.1" />

## SEM 参数选择 {#sem-settings}

**在接地良好的金属块体上找压痕或刻线，先用 Field-Free 和 ETD 看全貌。** 西湖 Helios 5 UX 用 5 kV、0.4 或 0.8 nA 找样。建议从 0.4 nA 开始，视场里同时留一个标记和目标，找到后再放大。换下一档之前，先判断想看的是哪一种细节。[西湖 UX SOP §6.6](../references.md#westlake-ux) · [找样与曝光计算](../operations/imaging.md#sem)

- **看镀层上的浅划痕。** 用 SE，在同一视场做一次 5 kV 与 3 kV 的试拍。先固定电流、探测器和像素数，每档重新调焦、消像散。低着陆能通常让表面起伏更突出。若 3 kV 下划痕两侧都清晰，优先用这一档。若反差增强却分不开两侧，回到能分开的档位。样品平整且工作距离合适时，可再试 Immersion 配 TLD-SE 收集细节。[低能 SEM](../references.md#sem-low-kv) · [电子探针与空间分辨率](./01-fundamentals.md#voltage-current)
- **看抛光合金上的两相。** 保持样品方位，用 BSE 比较颗粒中心和相邻基体。若分区探测器相对两侧得到的明暗方向互换，优先检查坡度。若平坦区域仍有稳定反差，再取 EDS 谱判断元素。[BSE 分区和信号](#detector-modes) · [Goldstein，背散射电子](../references.md#goldstein)
- **看 TEM 薄片哪里已变薄。** 装有 STEM 3+ 时，用 BF 比较同一材料在不同位置的透射亮度。结合另一面或独立厚度测量判断减薄终点。跨材料界面时，成分和衍射也会改变亮度。[薄片终点判断](../operations/tem.md#endpoint)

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

<DetectorExplorer />

ETD、ICE 和 CCD 的相对方位来自手册 Stage Location Overlay 的示例。ICE 固定在离子柱末端附近，TLD 的收集路径经过电子物镜，ICD 与 MD 属柱内功能区。图中 DBS 的 ABS、CBS 指两种分区方式。可伸缩 BSE 探测在物镜下方，STEM 3+ 则在电子透明薄片下方。EDS 从侧向接收 X 射线，CCD 以可见光观察腔体。用本机导航叠层和选件清单确认实机布局；公开 CX/UX 规格书和实验室配备存在差异。[Sequence M，3-18、3-64、3-66、4-21 至 4-36](../references.md#manual-m) · [CX 规格](../references.md#tf-cx) · [UX 规格](../references.md#tf-ux) · [西湖 UX](../references.md#westlake-ux)

### 优势和选用场景

| 探测器 | 何时优先用 | 收集模式与调节 |
| --- | --- | --- |
| ETD | 低倍导航、定位标记和找起伏 | 腔内。Grid 正偏收 SE，负偏抑制低能 SE、偏向 BSE。Custom 自调，减速选项依配置。 |
| ICE | 靠 FIB 镜筒收同一区域的离子束 SE / SI，比较相界 | 电子束可选 SE、BSE、Custom 与减速选项；离子束可选 SE、SI、Custom。Grid 筛选，Converter 转换。 |
| TLD | 磁浸没高分辨率、深槽底部观察 | 穿物镜。SE、BSE、Charge Neutralization、Down-hole Visibility、Custom，减速依配置。Suction Tube 和 Mirror 分工。 |
| MD / ICD | MD 与 TLD-SE 并采；ICD 看平截面近轴 BSE 成分衬度 | 柱内固态。减速时可混合 SE/BSE；较长驻留常有助于计数统计。 |
| DBS（ABS / CBS） | 找坡度方向用 ABS 分区相减，比较散射角用 CBS 内外环 | 可伸缩二极管。ABS 按方位、CBS 按极角分区，支持区域加减。 |
| STEM 3+ | 薄片找透明区或区分散射角 | 薄样下。BF 收直透和小角，DF 选离轴，HAADF 收高角；Custom Annular 选环带，Custom Angular 选方位。 |
| EDS / CCD | EDS 核实元素；CCD 核对附件相对位置 | 腔侧 EDS 测光子能量；CCD 读可见光图像。 |

**常用组合。** Electron Beam ＋ ETD ＋ SE ＋ Field-Free 适合从整体定位到标记。Electron Beam ＋ TLD ＋ SE ＋ Immersion 适合定位后观察细节，前提是 WD、样品和附件允许。Ion Beam ＋ ICE ＋ SI 用于检查离子产额相关的对比，易同时受到材料和取向影响。Electron Beam ＋ ICD ＋ Beam Deceleration 可保持较高柱压并降低 landing energy，但应重新判断 SE/BSE 混合及角度权重。CX 公开规格将 ICD、MD、ICE 等标为选配，UX 上也以本机安装、软件和许可为准。[Sequence M，4-23 至 4-45](../references.md#manual-m) · [ORNL 的 CX 配置示例](../references.md#ornl-cx)

## 探测器偏压 {#detector-bias}

<DetectorMechanism />

::: details 通用栅极静电算例
<ScienceLab kind="bias" figure="2.5" />
:::

**ETD** 的栅极先按能量和入射方向改变收集概率，闪烁体将入射粒子信号变成光，光电倍增管放大。正 Grid 容易吸引低能 SE；负 Grid 会反射一部分 SE，能穿过势垒的高能电子仍会被读出。SE/BSE 是偏向的信号成分，边缘产生的次级电子与散射贡献可交叠。

**ICE** 在 SE 模式典型使用正 Grid，BSE 与 SI 使用负 Grid。Grid 决定入口筛选，Converter 在 SI 模式参与把离子到达事件转为可读信号。ETD 与 ICE 可争夺同一部分 SE。较大的 Custom 偏压变化会改变局部场和束心，换设置后用固定标记复核 coincidence，再按本机流程加工。[Sequence M，4-23、4-25 至 4-26](../references.md#manual-m)

**TLD** 的低能电子先经物镜区域。正 Suction Tube 加强抽取，负值排斥低能电子；Mirror 能偏转加速后的 SE，在 BSE 模式也可参与信号转换。Charge Neutralization 使用零管偏压；Down-hole Visibility 提升抽取，用于观察深槽时仍需保留能逃逸的几何通道。长驻留可让 ICD/MD 统计更稳定。DBS 的各区权重随 WD、镜筒磁场和样品偏压变动，同一分区在不同条件下不能直接比较绝对成分。[Sequence M，4-24、4-26 至 4-30](../references.md#manual-m)

## 物镜模式和 UX 电子源 {#sem-modes}

<BeamMechanism kind="lens" />

| 模式 | 好处及何时用 | 物理条件 |
| --- | --- | --- |
| Mode 1 · Field-Free | 宽视场找样、检查位置与附件 | 关闭磁浸没，样品附近物镜场较弱；ETD 或 TLD 可用于普通 SE。 |
| Mode 2 · Immersion / UHR | 在合适 WD 下拍超高分辨图，TLD 可获得更强的轴向 SE 收集 | 磁场延伸至样品面，电子螺旋运动。探针形成与信号收集一起改变；切换后复核焦点、像散与视场。 |
| Mode 3 · EDX | 测谱和元素分布 | 较弱的浸没场可把部分 BSE 从射线探测路径导走。仍需足够的激发过电压及 EDS 视线。 |
| UX · UC / UC Auto | 低柱压、低电流时减少能量展宽导致的色差 | Sequence M 给出 UC 上限 5 kV、100 pA 与小于 0.2 eV 的能量展宽。UC 属于电子源；Immersion 属于物镜。 |

切换物镜前核对工作距离、倍率、样品条件和附件。手册与厂商的光学规格按各自版本使用。[Sequence M，4-40 至 4-41](../references.md#manual-m) · [UX Electron Optics](../references.md#tf-ux)

## 样品偏压与束流减速 {#beam-deceleration}

**Detector Bias** 改变收集极周围电场，调整信号的去向。**Stage Bias** 改变样品与柱端之间的电势差，同时改变入射和出射电子。**Beam Deceleration** 利用负样品偏压，以较高柱压保持探针性能，并降低样品那一端的入射能。

柱端作零电势参考，$V_{\rm column}$ 是正的加速电压幅值，$V_{\rm stage}$ 是带符号的样品偏压。若两项都以 V 给出，则 $E_{\rm landing}=e(V_{\rm column}+V_{\rm stage})$；若柱压用 kV，则以 eV 表示的能量是 $1000 V_{\rm column}[\mathrm{kV}]+V_{\rm stage}[\mathrm V]$。例如 5 kV 加 −2 kV 得 3 keV；离开样品的电子反向跨越这段负电势，可增加约 2 keV 的动能。低能 SE 的角度压缩更明显，部分电子经中心孔漏失。MD、ICD、TLD 和 CBS 因收集位置、孔径和分区不同，各自接受到的能谱也随之改变。[Sequence M，4-42 至 4-45](../references.md#manual-m) · [SEM 低压原理与机型规格](../references.md#tf-ux)

负偏压适于在低 landing energy 下保留探针性能，并让部分低能信号进入探测器响应范围。样品边缘、显著倾斜或粗糙面会扭曲减速场，产生位移、像散或模糊。实际工作时检查本机选件、接地、几何和互锁。Sequence M 明确限制减速与 FIB 成像、加工及 EasyLift 同时使用。[Sequence M，4-42 至 4-45](../references.md#manual-m)

<ScienceLab kind="deceleration" figure="2.6" />

[进入 SEM 和 FIB 成像操作页](../operations/imaging.md)
