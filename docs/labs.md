---
title: 科研加工工具
---
# 科研加工工具

这里可快速复习和查询 11 个模型。每项都链接到教材中的原理、公式与来源。展开工具即可调节参数，键盘方向键可微调滑块。

::: warning 证据等级：理想模型 / 定性示意
本页不含真实设备标定或操作处方。电子减速、探测器偏压与倾角的输入范围只是教学范围，不代表 Helios 的允许设置。任何设备操作须遵循本机授权培训、碰撞限制与实验室 SOP。
:::

| 科研任务 | 直接打开 |
| --- | --- |
| 找到电子束的最优会聚半角 | [四项探针模型与直径曲线](./modules/03-optics.md#probe-model) |
| 从物理几何设计试样路径 | [微柱、狗骨和杯形 PTP](./operations/mechanics.md) |
| 预览驻留、阅读或回读加工文件 | [Bitmap 与 Stream File](./operations/programming.md) |
| 估算材料去除量、Z Size 和时间 | [材料与去除效率](./operations/milling.md#z-size) |

## 电压与电流 {#voltage-current}

[阅读教材原理](./modules/01-fundamentals.md#voltage-current)

::: details 展开复习工具
<ScienceLab kind="voltage" />
:::

## 电子相互作用区域 {#interaction-volume}

[阅读教材原理](./modules/02-imaging.md#interaction-volume)

::: details 展开复习工具
<ScienceLab kind="interaction" />
:::

## 探测器偏压 {#detector-bias}

[阅读教材原理](./modules/02-imaging.md#detector-bias)

::: details 展开复习工具
<ScienceLab kind="bias" />
:::

## 电子减速 {#beam-deceleration}

[阅读教材原理](./modules/02-imaging.md#beam-deceleration)

::: details 展开复习工具
<ScienceLab kind="deceleration" />
:::

## 双束几何 {#dualbeam-geometry}

[阅读教材原理](./modules/04-geometry.md#coincidence)

::: details 展开复习工具
<ScienceLab kind="geometry" />
:::

## 束斑与剂量 {#beam-profile}

[阅读教材原理](./modules/03-optics.md#beam-profile)

::: details 展开复习工具
<ScienceLab kind="profile" />
:::

## 锥度补偿 {#overtilt}

[阅读教材原理](./modules/06-artifacts.md#overtilt)

::: details 展开复习工具
<ScienceLab kind="overtilt" />
:::

## 驻留时间 {#dwell-time}

[阅读教材原理](./modules/05-milling.md#dwell-time)

::: details 展开复习工具
<ScienceLab kind="dwell" />
:::

## 扫描重叠 {#overlap}

[阅读教材原理](./modules/05-milling.md#overlap)

::: details 展开复习工具
<ScienceLab kind="overlap" />
:::

## 离焦与电流密度 {#defocus}

[阅读教材原理](./modules/03-optics.md#defocus)

::: details 展开复习工具
<ScienceLab kind="defocus" />
:::

## 损伤截面积比例 {#damage-fraction}

[阅读教材原理](./modules/08-mechanics.md#damage-fraction)

::: details 展开复习工具
<ScienceLab kind="damage" />
:::

## 公式与单位约定

- 单电荷粒子：$E=eV$，$\dot{N}=I/e$，$P=IV$，$N=I\tau/e$。
- 电流以 pA 输入，时间以 µs 输入；计算核心统一换算到 SI。
- 总离子剂量 $Q=It$（C）；粒子面密度为 $It/(eA)$（m⁻²），二者不能混用。
- 电子入射能量以 eV 表示时，$E_{landing}=1000V_{column}[\mathrm{kV}]+V_{sample}[\mathrm{V}]$。
- 假设侧壁损伤比例 $f=1-[\max(0,D-2\delta)/D]^2$。

电荷常数来源与证据分类见[资料与边界](./references.md)。公式实现位于 `theme/lib/models.ts`，由独立数值测试与浏览器交互测试验证。

## 在操作流程中计算

[剂量与帧时](./operations/imaging.md#sem) · [分段热模型](./operations/tem.md#interval) · [材料标定](./operations/milling.md#calibration) · [反算补偿角](./operations/tem.md#compensation) · [几何与路径](./operations/mechanics.md) · [扫描顺序](./operations/programming.md) · [界面补偿](./operations/interfaces.md)
