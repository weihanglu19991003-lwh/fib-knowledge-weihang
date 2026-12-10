# 特殊材料加工

## 工艺条件如何随材料改变

**多相材料和异质界面** 先区分要观察的真实界面与帘幕或再沉积。相邻区域去除速率不同，可在截面上留下纵向条纹。均匀的保护层、角度对照与局部曝光测试有助判断伪影。记录目标界面在实际两面中的位置，便于 TEM 透射后解释投影重叠。[厂商帘幕与 NMC 案例](../references.md#tf-artifacts) · [TEM 保存表面结构](../references.md#schaffer)

**束流敏感材料与 Cryo-FIB** 需要把热效应、充电、离子植入和厚度变化分开观察。低温有望降低部分热相关效应，但保护层沉积、转移结霜和样品导电条件也会改变。应确保适用的低温设施，并按实际材料、束源和温度验证。[Thermo Fisher，Cryo-FIB 简介](../references.md#tf-principles) · [Beam damage 与 Charging 章节](../references.md#tf-artifacts)

**Ga-FIB、Xe-PFIB 和激光辅助** 面向不同的去除体积、定位精度及下游分析任务。担心 Ga 在材料中的引入影响分析时，应独立考虑束源和检测对象，其他束源仍可能有损伤及加工伪影。机型之间相同的电流或能量数字不能直接预测等效剂量分布。[Ga/PFIB/Laser 对照](../references.md#tf-ion-sources) · [Helios 家族用途指南](../references.md#tf-workflows)

**SiC–AlN 与 SiC–Diamond。** 两相在同一面用相同剂量时，若有效 K 不同，会形成台阶。已知相区时可分区给剂量，目标深度为 $z$，每区理想面电荷 $q_A=z/K_A$、$q_B=z/K_B$；较慢相给更高电荷。若界面沿深度出现，应先识别界面深度再逐层加工。Diamond 的 5× 是待验证经验；晶向、入射角、设备和应用文件变化后，应用对应的试坑 K。实际边缘还受束尾重叠和再沉积影响。[异质加工算例](../operations/interfaces.md#compensation) · [NPL](../references.md#npl143)

## 待补的材料案例

| 材料 | 下一步优先核验 |
| --- | --- |
| Diamond、AlN、SiC | 材料导电、有效去除率与成像条件，记录晶向、离子能量及原始测量 |
| CsPbBr₃ 与其他束敏半导体 | 对照温度、衬度、累计剂量和制样后组成，筛选具体的公开研究 |
| 半导体异质界面、多相金属 | 对比减薄方法、界面投影与离子层深度，与独立厚度或结构检测相互校验 |

[进入对应操作流程并使用本页所学](../operations/interfaces.md)
