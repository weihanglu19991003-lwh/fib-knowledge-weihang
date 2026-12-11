# 空间几何与样品台

## 工作距离和 Z 关联 {#working-distance}

倾转后的像移可以用来寻找共心高度。在同一倾转剖面，初始 ROI 仅沿高度偏离转轴 $h$，倾转 $\theta$ 后有横向位移 $|h\sin\theta|$。例如高差 10 µm、倾转 30°，理想侧移 5 µm。WD 控制成像几何，ROI 距倾轴的高度决定这种侧移。[几何推导](../references.md#m1)

**WD（Working distance）** 是聚焦的物面到电子柱参考位置之间的工作距离。**Stage Z** 是台坐标读数，受夹具、装样高度和参考零点影响。移动样品与改变电子柱焦距可以分别改变图像清晰度和读数，因此不可把 Stage Z 当成实测 WD。**Link Z to FWD** 关联已聚焦表面和软件的工作距离参考，具体执行步骤及坐标语义依据仪器版本。西湖 SOP 的速查表把 Link to FWD 和确认共心分别记为不同步骤。[西湖 UX，§6–7 与附表](../references.md#westlake-ux)

## 共心、同位点与 52° {#coincidence}

**Eucentric height（共心高度）** 把 ROI 调到台倾转轴附近，使小幅倾转时视野漂移减小。**Coincidence（束重合）** 是同一个空间位置落在 SEM 和 FIB 设计束轴的交点。两者在设备参考几何中关联，但实验上需分别核验。规格书把两束 coincidence 点列在 4 mm 的分析工作距离，ORNL 的 CX 设备页面给出 52° 束轴夹角。52° 是此模型约定，当前夹具安装和安全空间由本机检查决定。[CX、UX，Chamber](../references.md#tf-cx) · [ORNL 的 CX](../references.md#ornl-cx) · [西湖 UX 的共心步骤](../references.md#westlake-ux)

<SciencePlate kind="eucentric" number="4.1" />

将样品外法线从 SEM 方向向 FIB 转过 $\theta$，在同一个剖面内，对应入射角幅值为 $\theta_{\rm SEM}=\theta$、$\theta_{\rm FIB}=|52^\circ-\theta|$。例如，$\theta=0^\circ$ 时 SEM 沿法线，$\theta=52^\circ$ 时 FIB 沿法线。图中的蓝、橙弧线共用真实绘图角和同一交点。[二维推导条件](../references.md#m1)

<ScienceLab kind="geometry" figure="4.2" />

## 旋转的坐标系 {#rotations}

**Stage tilt** 改变样品相对束轴的三维方向。**Stage rotation** 转动承样台，改变样品轴及两面与束轴的关系。**Scan rotation** 旋转偏转光栅或视图的采样方向，实体样品仍在原来的位置。截面有斜装或经历旋转时，台面读数与局部薄片法线夹角未必相同。记录台的绝对角、转向、视图坐标、正在加工的面和图形扫描方向，换另一面前重新用可见特征确认。[西湖 UX，§7.3](../references.md#westlake-ux) · [两面清理示意](./07-tem.md#two-faces)

**投影、动态聚焦与倾斜校正。** 若试样平面相对成像面倾斜 $\theta$，沿最大斜率的长度投影为 $L\cos\theta$，沿倾轴方向的长度不变。Dynamic Focus 随行调节焦平面，让斜面两端更容易同时清晰；Tilt Correction 修正画面缩短，仍应核对真实倾轴和局部法线。手册在自动模式中要求倾轴与扫描 X 一致，且非零 Scan Rotation 会限制自动使用。若厚度沿薄片法向定义，先确认测量所在平面，再用投影比例换算。[Sequence M，3-67](../references.md#manual-m) · [投影算例](../operations/preparation.md#geometry)

[进入对应操作流程并使用本页所学](../operations/preparation.md)
