# 加工缺陷与机制

## 区分帘幕、锥度和再沉积 {#defect-signatures}

**Curtaining（帘幕）** 是沿加工方向延伸的条纹或沟脊，可能由初始表面起伏、孔隙或异质材料的差异去除引发。**Taper（锥度）** 是上下之间的系统厚度梯度。**Redeposition（再沉积）** 是已被溅射的物质回到清理面或邻近侧壁。看到条纹时，先比较保护层、原材料相界与其他视角，再判断是地形、遮挡还是回沉积。均匀保护层可减小起始地形差，扫描方向与短驻留多遍有时能减轻再沉积。[Thermo Fisher，Common artifacts](../references.md#tf-tem) · [NPL，图 26](../references.md#npl143)

<SciencePlate kind="defects" number="6.1" />

<SciencePlate kind="curtains" number="6.2" />

### Curtaining：沿深度追踪纵纹 {#curtaining}

若起伏从某个硬质颗粒或保护层缺口向下延伸，应在换入射方向后检查条纹是否改变；若整面同时改变宽度，量化顶底厚差更能识别锥度。[离子入射方向研究](../references.md#ishitani)

## 锥度补偿 {#overtilt}

**Overtilt（补偿倾转）** 让离子束相对目标侧壁改变一个小角，以抵消与理想平行壁之间的斜率。在图示的双侧对称平面模型中，初始每侧角为 $\alpha$，每侧施加相同补偿 $\beta$，剩余角是 $\alpha-\beta$。以顶到底高度 $H$ 计：

$$t_{\rm bottom}-t_{\rm top}=2H\tan(\alpha-\beta).$$

用 µm 输入 $H$ 并想得到 nm，需乘以 1000。单侧斜壁对应 $H\tan(\alpha-\beta)$。正值表底厚，零值表模型中上下等厚，负值表过补后顶厚。模型未包含顶部实际厚度，截面示意也不参与真实几何量的反算。[理想几何推导](../references.md#m1)

<ScienceLab kind="overtilt" figure="6.3" />

补偿角是薄片面方向与束轴的几何关系。束尾、材料、覆盖范围、薄片弯曲和先前加工都能改变该关系，不能用当前电流唯一决定补偿角。西湖 UX 案例在 30 kV 分段减薄采用近于两面平行的较小倾转偏移，在 5 kV 和 2 kV 清理采用更大的偏移。这个变化对应不同加工目标和该案例的几何，不证明任何能量下降必然要求角度增加。[西湖 UX，§7.3 (11)–(12)](../references.md#westlake-ux) · [Lift-out 后工艺](./07-tem.md)

## 受损层、晶向与弯曲 {#damage-mechanisms}

**Ion channeling（离子沟道效应）** 描述晶向对离子轨迹和碰撞概率的影响。入射方向变了，离子可到达的深度和能量沉积轮廓也可能变化。**Ga implantation** 是入射 Ga 留在材料近表面。**Amorphization** 是晶格有序性被碰撞破坏，两者可以共存。**Range** 描述投影射程，**straggle** 描述分布宽度，它们与实测结构受损层厚度的定义不同。[NPL，图 23–25](../references.md#npl143) · [Mayer 等，Ga 污染与损伤](../references.md#mayer)

逐步去除支撑会释放原有残余应力，可能使薄片弯曲。弯曲后各局部的入射条件和透射路径发生变化。区分原始应力、夹具松动、薄片厚度梯度和制样损伤，需要对照两面和未加工区，不能凭弯曲方向反推出唯一的工艺原因。[NPL，FIB-DIC 对约束释放的测量](../references.md#npl143)

## Rocking polishing 的作用 {#rocking}

若帘幕来自相邻区域的去除差，可在受控几何下改变入射方向，让不同角度的条纹位置错开。Thermo Fisher 的 NMC 颗粒例图展示了 rocking polishing 前后的截面。交替方向也会改变局部溅射、遮挡、薄片楔角与 ROI 对准。先用同材料对照片确认收益，再决定是否适合目标几何。[厂商 NMC 案例，图 1](../references.md#tf-artifacts)

[进入对应操作流程并使用本页所学](../operations/tem.md#compensation)
