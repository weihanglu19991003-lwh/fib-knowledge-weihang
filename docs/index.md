---
layout: doc
title: 学习路线
---

# 从束流参数，理解微纳加工。

面向 **Helios 5 CX / UX** 的 FIB 交互教材。章节中可以直接操作科学图解，用定性机制或明确假设的数值模型理解一次调参会改变什么。

## 按上机流程查阅

| 操作阶段 | 在本页可以做什么 |
| --- | --- |
| [SEM / FIB 成像](./operations/imaging.md) | 比较找样条件、驻留、视场与累计剂量 |
| [设备准备与对准](./operations/preparation.md) | 判断离共心、焦点、像散与投影长度 |
| [基础加工与标定](./operations/milling.md) | 核对 RID、步长、材料 K 和 Z Size |
| [TEM 薄片制备](./operations/tem.md#fine) | 从定位到低压清理，在精减薄时计算电荷、热曲线与补偿角 |
| [微纳力学样品](./operations/mechanics.md) | 设计柱、狗骨或一体式 PTP，比较加工余量 |
| [异质材料](./operations/interfaces.md) | 比较两相界面的台阶与局部驻留 |
| [可编程加工](./operations/programming.md) | 逐点播放扫描路径，检查离线文件 |
| [资料与个人经验](./operations/records.md) | 保存、比较与备份本机配方 |

## 从你手头的问题出发

| 我想理解 | 建议阅读顺序 |
| --- | --- |
| 电压和电流应分别看什么？ | [双束与基本量](./modules/01-fundamentals.md#voltage-current) → [SEM 取像](./modules/02-imaging.md#sem-settings) |
| 为什么换档后图像变了？ | [光阑与束斑](./modules/03-optics.md#aperture-lens) → [探测器与模式](./modules/02-imaging.md#detector-modes) |
| 如何判断倾转后打到哪里？ | [共心与 52° 几何](./modules/04-geometry.md#coincidence) → [两面清理](./modules/07-tem.md#two-faces) |
| 为什么同剂量加工结果不同？ | [驻留与重叠](./modules/05-milling.md#dwell-time) → [帘幕、锥度和再沉积](./modules/06-artifacts.md#defect-signatures) |
| Lift-out 后怎样安排减薄？ | [分阶段案例](./modules/07-tem.md#stage-table) → [几何补偿](./modules/06-artifacts.md#overtilt) |
| 束流损伤对微柱意味着什么？ | [侧壁与截面](./modules/08-mechanics.md#damage-fraction) → [材料方向与限制](./modules/09-materials.md) |

## 复习与查证

- [快速工具索引](./labs.md) 汇总 11 个模型及对应教材段落，原有工具链接可继续使用。
- [资料与证据等级](./references.md) 收录设备规格、公开 SOP、实践指南和研究资料，给出每条来源能支持的结论。
- [使用约定](./guide.md) 说明坐标、单位与本机操作边界。
