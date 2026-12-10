# TEM 薄片制备

## Lift-out 后的减薄路线 {#thinning}

Lift-out 把含 ROI 的厚片从母样移到支撑网格。随后要同时满足电子透射、两面几何、面积和损伤要求。**粗减薄** 快速去除离 ROI 较远的余量，优先保证支撑和目标完整。**中间减薄** 降低束流并从两面推进，开始通过已露出的界面和边缘复核厚度。**精减薄** 减少每遍的去除量，保留低能清理余量。**低电压抛光** 降低表层残留损伤，同时改变束光学和去除率，需要重新检查几何。电子束沉积保护层可降低初始离子轰击，离子束沉积可能更快，但自身能引起材料损伤，选择取决于材料和 ROI。[Thermo Fisher，Workflow 与 low-kV polishing](../references.md#tf-tem) · [Mayer 等，制样与损伤](../references.md#mayer)

<SciencePlate kind="tem" number="7.1" />

## 参数如何随阶段变化 {#stage-table}

下表的数值记录来自**西湖大学 Helios 5 UX SOP 案例**，用途是分析参数之间的关系。30 kV 部分按正文 §7.3 (11) 的 52.7°/51.3°，速查附表简写为 53°/51°。中间与精减薄是教材对同一 SOP 精细减薄段的分组。实际夹具、材料、版本、授课流程与安全倾角由本机平台决定。[西湖 UX，§7.3 (11)–(13) 与附表步骤 18–22](../references.md#westlake-ux)

| 阶段 | SOP 离子束与台倾角案例 | Pattern、驻留、曝光 | 工艺关系 |
| --- | --- | --- | --- |
| 粗减薄 | 30 kV，1.2–0.75 nA，52.7° / 51.3° | CCS / Si-ccs，正文深度设定 3–6 µm | 大余量可容忍较宽束斑；几何和 ROI 要留余度 |
| 中间减薄 | 30 kV，0.26 nA，同上倾角 | CCS，同一深度设定范围 | 更小探针可控制截面，但应复核束心与两面状态 |
| 精减薄 | 30 kV，90 pA，同上倾角 | CCS，同一深度设定范围 | 正文约 50 nm 为该案例观察目标，非深度字段 |
| 5 kV 清理 | 5 kV，21 pA，55° / 49° | Rectangle / Si milling intent，100 ns，30–50 s | 去除高能照射产生的表层，需给清理预留厚度 |
| 2 kV 清理 | 2 kV，44 pA，57° / 47° | Rectangle / Si milling intent，100 ns，30–50 s | 案例电流和倾角偏移较 5 kV 增大。实际束斑、产额与损伤仍需独立评估 |

案例这些行没有给出可移植的实际束斑、X/Y overlap、离焦值或面剂量。应结合 $I\tau/(e p_xp_y)$、有效扫描遍数与清除的实测体积推断何者在控制过程。软件预计时间包含回扫与开销，不能直接与整个薄片上的局部驻留相乘。低电压下有时选择较高档电流以提供足够的去除速率，或较大倾角以针对面上的残余层。这些是解释候选，SOP 未为 44 pA 和对应角度提供因果实验证明。[西湖 UX](../references.md#westlake-ux) · [束流耦合](./05-milling.md#overlap) · [Thermo Fisher 低 kV 文章](../references.md#tf-tem)

**换档依据。** 远离 ROI 优先去除效率，中间减薄用更窄束斑控制两侧余量，精减薄优先保护目标层并提高检查频率。5 kV 和 2 kV 改变的是离子射程及受损表层；可用电流、束斑和尾部要按新能量复核，所以 2 kV 档的电流未必低于 5 kV。补偿角按两侧面的法线、楔角与清理目标决定，不能套用上一档电流的角度。把 20 s 或 1 min 当作检查窗口，结合剩余厚度、漂移、导热和过切风险缩短或延长。[西湖 UX §7.3](../references.md#westlake-ux) · [分段对照](../operations/tem.md#interval)

## 两面清理与锥度判断 {#two-faces}

CCS 的方向属于当前扫描或图形坐标。切换到另一面后，保护层和待清理边界在屏幕中的关系可能翻转。读出实际扫描箭头，确认显露面及后续加工空间，再解释相反方向的记录。西湖案例附表对同一薄片两面分别列出 bottom to top 与 top to bottom。[西湖 UX，附表步骤 18–19](../references.md#westlake-ux)

<SciencePlate kind="oppositeCcs" number="7.2" />

用两个有可比较标尺的截面位置估计上下厚度。对于同一高度范围，底厚意味着 $t_{\rm bottom}-t_{\rm top}>0$。倾斜图像中投影要按取景几何校正。薄片弯曲、局部帘幕和材料衬度都可能导致边缘看起来更厚，最好用第二视角或厚度测量交叉确认。下图在同一薄片复用双侧理想补偿模型，可比较“底较厚”“平行”和“顶部较厚”。[几何假设](../references.md#m1) · [缺陷识别](./06-artifacts.md#defect-signatures)

<ScienceLab kind="overtilt" figure="7.3" />

## 低能清理与厚度确认 {#polishing}

低入射能通常减少新引入的近表面损伤尺度。清理有帮助的前提是能去除足够的上一轮损伤，同时保留合适厚度。电子透明变化受厚度、材料组成和成像条件共同影响。西湖 SOP 说明 SEM 初步测厚只作参考；研究需要定量时可按样品和可用手段选择经标定的几何测量，或 TEM 中的厚度估计。可进一步读楔形预加工与低压 STEM 制样的公开研究，区分 sample preparation 的离子能量和 STEM acquisition 的电子电压。[Thermo Fisher，Low-kV polishing](../references.md#tf-tem) · [西湖 UX，§7.3 (13)](../references.md#westlake-ux) · [Schaffer 等](../references.md#schaffer)

开放作者稿图 4 提供了一个可对照的材料实验。Mayer 等汇总的 Si 侧壁在约 88° 入射下，30、5、2 keV Ga⁺ 对应的非晶层约为 22、2.5、0.5–1.5 nm。条件包含特定材料、角度和所用方法，数值不用于本机厚度预算。Schaffer 等的机构摘要则说明楔形预加工用于在整个减薄过程中保留保护层。这两个来源分别回答受损层与保护层完整性的问题。[Mayer 作者稿，图 4](../references.md#mayer) · [Schaffer 机构摘要](../references.md#schaffer)

## 自动化与人工核对 {#automation}

厂商 AutoTEM 5 案例展示了多样品自动转移、升网及后续减薄的工作链。批量序列依赖可复现的样品方位、ROI 和支撑。初次处理新材料时仍需确认双束对位、厚度判据和伪影，再比较同类样品的完成率。可用功能取决于设备选配和本机软件许可。[AutoTEM 5 厂商应用案例](../references.md#tf-auto)

[进入对应操作流程并使用本页所学](../operations/tem.md#fine)
