---
title: 交互实验室
---
<span class="kicker">INTERACTIVE LAB / 11 MODELS</span>

# 交互实验室

从参数到物理量：拖动滑块，观察数值和可编辑 SVG 示意的变化。键盘方向键可微调选中的滑块。

::: warning 证据等级：理想模型 / 定性示意
本页不含真实设备标定或操作处方。电子减速、探测器偏压与倾角的输入范围只是教学范围，不代表 Helios 的允许设置。任何设备操作须遵循本机授权培训、碰撞限制与实验室 SOP。
:::

## 电压与电流 {#voltage-current}

<ScienceLab kind="voltage" />

## 电子相互作用区域 {#interaction-volume}

<ScienceLab kind="interaction" />

## 探测器偏压 {#detector-bias}

<ScienceLab kind="bias" />

## 电子减速 {#beam-deceleration}

<ScienceLab kind="deceleration" />

## 双束几何 {#dualbeam-geometry}

<ScienceLab kind="geometry" />

## 束斑与剂量 {#beam-profile}

<ScienceLab kind="profile" />

## 锥度补偿 {#overtilt}

<ScienceLab kind="overtilt" />

## 驻留时间 {#dwell-time}

<ScienceLab kind="dwell" />

## 扫描重叠 {#overlap}

<ScienceLab kind="overlap" />

## 离焦与电流密度 {#defocus}

<ScienceLab kind="defocus" />

## 损伤截面积比例 {#damage-fraction}

<ScienceLab kind="damage" />

## 公式与单位约定

- 单电荷粒子：$E=eV$，$\dot{N}=I/e$，$P=IV$，$N=I\tau/e$。
- 电流以 pA 输入，时间以 µs 输入；计算核心统一换算到 SI。
- 总离子剂量 $Q=It$（C）；粒子面密度为 $It/(eA)$（m⁻²），二者不能混用。
- 电子入射能量以 eV 表示时，$E_{landing}=1000V_{column}[\mathrm{kV}]+V_{sample}[\mathrm{V}]$。
- 假设侧壁损伤比例 $f=1-[\max(0,D-2\delta)/D]^2$。

电荷常数来源与证据分类见[资料与边界](./references.md)。公式实现位于 `theme/lib/models.ts`，由独立数值测试与浏览器交互测试验证。
