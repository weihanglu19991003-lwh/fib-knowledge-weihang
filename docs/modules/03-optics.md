# 束流光学

## 光阑、透镜与源亮度 {#aperture-lens}

**Aperture（光阑）** 选择可通过束流的空间和角度范围。**Lens（透镜）** 使束流会聚，探针是有限尺寸源的像与像差共同形成的分布。**Brightness（亮度）** 衡量单位源面积和立体角的电流，说明电流和探针尺寸存在约束。提高电流通常涉及变更光阑或透镜条件，可能增加会聚角和像差。小光阑可控制像差，代价是通量、分析信噪比或去除速度。色差使不同能量的粒子焦点不同；球差体现边缘与近轴轨迹的聚焦差。[Goldstein 等，Electron Optics](../references.md#goldstein) · [CX/UX，电子与离子光学规格](../references.md#tf-ux)

| 要改善什么 | 调哪一项更有效 | 原因和代价 |
| --- | --- | --- |
| 拉出窄边缘 | 用小孔径或低流档，重新对准束心 | 会聚角变小通常抑制球差，通量随之降低，过小孔径会使衍射占优。 |
| 弱信号或大面积快速加工 | 提升电流并重新检查光学档 | 探针接受更大相空间；边缘轨迹增多，收集速度改善，最终边界可能变宽。 |
| 低电压细节受色差限制 | 在 CX/UX 支持时评估减速；UX 低流条件可用 UC | 色差项随 $C_c\alpha\Delta E/E$ 增大；球差项近似随 $C_s\alpha^3$ 增大。相对能量展宽和会聚角不能只靠提亮图像来补偿。 |

<MillingMechanism kind="aperture" />

**Spot size（束斑尺寸）** 必须附定义，如 FWHM、包围规定电流的直径，或指定边缘统计方法。相同 FWHM 的两种分布可以有很不一样的尾部。比较加工边界时，还要报告剂量和材料响应。[NPL，束流尾部与形貌](../references.md#npl143) · [CX，Ion beam resolution](../references.md#tf-cx)

## 束流剖面与尾部 {#beam-profile}

**Beam profile（束流剖面）** 描述探针横向分布。此处用一维高斯核心与标准差 $4\sigma$ 的宽尾叠加，总积分归一为 1。尾部份额是模型参数，未由仪器拟合。累计曲线为 $D(x)=Tf(x)$，阴影是超过假设阈值 0.2 的区域。即使核心尺寸不变，尾部随曝光累计也可扩大超阈值区域。图的一维线分布与二维轴对称面密度具有不同归一化和单位。[教学模型与假设](../references.md#m1) · [NPL，束尾与加工边缘](../references.md#npl143)

<ScienceLab kind="profile" figure="3.2" />

## 聚焦、离焦与像散 {#defocus}

**Focus（聚焦）** 调整束腰相对样品的位置。**Defocus（离焦）** 描述样品离开选定的最佳焦面。**Astigmatism（像散）** 使不同方向对应不同最佳焦面，穿焦时拉伸方向可能互换。**Stigmation（消像散）** 校正这种方向性失配。单纯移动束流中心属于 **Beam offset**，无需出现拉伸。**Depth of field（物方景深）** 指样品沿轴向仍能获得可接受清晰度的范围。**Depth of focus（像方焦深）** 描述像侧的容许焦面变化，具体判据需要说明采用的成像模型。[Goldstein 等，探针形成](../references.md#goldstein) · [西湖 UX，聚焦与消像散](../references.md#westlake-ux)

在稳定边缘上缓慢穿过焦点。**全方向一起变虚**，优先改 Focus。**一点焦前呈横向拉长、焦后呈纵向拉长**，优先消像散。**边缘在调焦时整体移动**，检查 Lens Alignment 或离子 Quad Steering；先用固定标记排除台漂。Beam Shift 用于平移视野内靶点，调整后仍需核对束心与像差。可在操作章的[穿焦图](../operations/preparation.md#alignment)直接比较这三种表现。[Sequence M，Table 3-25](../references.md#manual-m)

<SciencePlate kind="spots" number="3.3" />

二维轴对称展宽模型保持积分电流 $I$，假设样品面束宽为 $\sigma$：

$$j(r)=\frac{I}{2\pi\sigma^2}\exp\!\left(-\frac{r^2}{2\sigma^2}\right).$$

$\sigma$ 加倍时峰值变为四分之一。离焦位置、样品面 $\sigma$ 和软件 **Blur** 属于不同层面的量。组件独立输入焦点示意与 $\sigma$，以避免把无标定的轴向离焦量换算成真实束径。[模型推导](../references.md#m1)

<ScienceLab kind="defocus" figure="3.4" />

## 束心与选档变动 {#alignment}

**Aperture alignment** 调整光阑与束轴的对中，**Beam shift** 用偏转改变样品面靶点。**Quad steering** 是指通过多极偏转控制束路的校正类操作，具体 UI 行为须与本机软件文档相对照。**Lens alignment** 与焦点、轴对中相关，不能用任意 beam shift 抵消所有离轴像差。改变电流若涉及另一光阑或光学条件，先在可牺牲区域检查焦点、像散、实际束心与成像/加工边界，之后再回 ROI。[NPL，Setup 与初步聚焦](../references.md#npl143) · [西湖 UX，§6.6](../references.md#westlake-ux)

[进入对应操作流程并使用本页所学](../operations/preparation.md)
