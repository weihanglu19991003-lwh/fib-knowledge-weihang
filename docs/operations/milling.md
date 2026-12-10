# 基础加工与材料标定

<CurrentOperation stage="基础加工与材料标定" />

## 从任务选择图形 {#pattern}

大余量可先用 Rectangle 或 RCS 打开空间；接近待观察截面时，CCS 的推进方向和新表面的暴露顺序尤其重要。每换电流，重新检查束心、余量与对侧边界。Raster 回到下一行起点时停束；Serpentine 往复扫描，换向边缘的访问时序不同。相同总电荷也可能得到不同槽形。NPL 的 TiN 实验在固定累计驻留下改变单次驻留和遍数，观察到了这种差异。[NPL 图 26](../references.md#npl143) · [原厂手册 Ch. 7](../references.md#manual-m)

<ScienceLab kind="dwell" figure="O3.1" />

## Pitch、Overlap、RID 与 Blur {#pitch}

把相邻中心间距定义为 $p$，当两个有效直径为 $D$ 的圆斑沿一轴重叠 $O$（用小数表示）时，几何关系为 $p=D(1-O)$。10 nm 与 50% 重叠给 5 nm。对矩形内部均匀点阵，每点占 $p_xp_y$；固定驻留时缩小步长会增大面剂量。要保持面剂量，驻留须随点阵面积一起变。两种比较应分别进行。[扫描模型与实验](../modules/05-milling.md#overlap)

Sequence M 将 **Interaction Diameter** 定义为理想点束下的相互作用尺度；**Total Diameter** 结合束直径与相互作用尺度，影响 X/Y 步长和重叠。Defocus 通过焦平面的轴向位置改变光学条件，手册用负值表示焦点在表面上方，正值在下方。Blur 直接指定附加模糊直径。气助沉积还会涉及吸附、刷新间隔与相互作用范围。由一个离焦距离不能推算真实光斑。下方使用界面实际读数和手册给出的两个零重叠特例，复杂组合须用本机核对。[手册 7-10 至 7-12、7-19 至 7-20](../references.md#manual-m)

<PitchLab />
<ScienceLab kind="overlap" figure="O3.2" />

## Z Size 与材料去除效率 {#z-size}

用已知面积 $A$ 的测试坑记录实测深度，得到体积 $\Delta V$；若坑底不平，应积分真实轮廓。$K=\Delta V/(It)$，单位 µm³/nC，1 nA 恰为 1 nC/s。应用文件预计按 $AZ_{\rm set}/K_{\rm ref}$ 分配电荷；令该电荷等于实际材料所需 $AZ_{\rm target}/K_m$ 即得 $Z_{\rm set}=Z_{\rm target}K_{\rm ref}/K_m$。理想开束时间 $t=AZ_{\rm target}/(IK_m)$。软件的 Z 表示名义去除深度，最终薄片厚度还取决于两侧起始位置、入射方向、再沉积和加工余量。

**核对手册中的 Si 算例。** Sequence M 的 Si 条目给出 0.27 µm³/nC，相邻时间算例却代入 0.15。对 50 µm³、0.5 nA 两种输入分别给出约 370 s 和 667 s。保留两种出处，计算前读出当前 Application File。Diamond 的 5× 为个人待标定假设，以 0.27 反算得到 0.054 µm³/nC；手册未标形态的 C 不能代替金刚石。[手册 7-18 至 7-20](../references.md#manual-m)

<MaterialLab />

## 材料速查与多次标定 {#calibration}

| 材料 | 30 kV 参考信息 | 使用条件与可信度 |
| --- | --- | --- |
| Si | 手册表值与算例输入见上文 | 厂商参考；若材料与应用文件相同，倍率为 1 |
| SiO₂、Si₃N₄、Al₂O₃、Au、Pt、Cu、Al、Fe、Ni、W、Ti | Table 7-6 有条目；可将经授权查到的值填入本站并保存 | 厂商参考；改变入射角、晶向、深宽比后应重测 |
| Diamond | 可载入 5× 假设或填写实测 K | 个人经验起点；需标明单晶、多晶和晶向 |
| SiC、AlN、GaN | 本次未建立可移植系数 | 建议记录多剂量试坑和残余台阶 |

NPL 图 21 比较了同直径坑在不同剂量下的深度：TiN 有散点，Si₃N₄ 的有效速率随深度出现变化。从图中 4 nC/µm² 处读数，Si₃N₄、TiN 和 BMG 的深度约 1.2、0.65 和 2.44 µm。深度除以面电荷约得 0.30、0.16、0.61 µm³/nC。它们是这一剂量点的图读估计，材质与图形条件有别于原厂参考；图注未注明加速电压。速查器可载入这些示例，不把它们指定为 30 kV 本机参数。用均值描述重复性前，先检查散点有无曲率；跨材料、角度、能量或形貌的数据应另立分组。下方标定工具将测量值和厂商参考值分字段保存。[NPL 指南，页 39–40](../references.md#npl143)

<CalibrationLab />
<QuickReference />
<Notebook stage="材料标定" />
