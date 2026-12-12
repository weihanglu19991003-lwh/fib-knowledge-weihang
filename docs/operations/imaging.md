# SEM / FIB 找样与成像

## SEM 找样，先让目标可辨 {#sem}

**在导电、接地良好的块体上找划痕或标记，推荐从宽视场、ETD、5 kV、0.4 nA（400 pA）起步。** 这是西湖 Helios 5 UX 找样 SOP 两个电流档中较小的一档。找到目标后，记住附近一个容易复认的转角，再缩小视场。未镀膜的绝缘区或束敏表面先用较低着陆能和短曝光，在目标旁试拍；连续两帧中亮斑拖尾或边缘跳动时，先减小曝光并检查接地。[西湖 UX SOP §6.6](../references.md#westlake-ux)

**找到以后，看图决定下一步。**

- **整幅有雪花，两条边仍分得开。** 固定电压和焦点，试两帧或四帧快扫平均。目标稳定、又需要更快找样时，可比较 SOP 的 0.8 nA 档。若边缘随帧移动，先处理漂移。
- **想看薄膜表面的一条窄缝。** 用 SE，固定同一条缝、视场和像素数。降低着陆能试拍，每次换档重新调焦、消像散。两边衬度增强且缝仍可分开，就保留这一档。若小缝被抹平，在当前电压对照较小电流，同时给足计数。[电压、电流与空间分辨率](../modules/01-fundamentals.md#voltage-current) · [定量比较孔角和束宽](../modules/03-optics.md#probe-model)
- **抛光截面上出现亮颗粒。** 先在平坦处换 BSE 看该颗粒与基体的反差，再用 EDS 分别取谱。若只有朝向探测器的一侧亮，先检查坡度造成的对比。[探测器选用](../modules/02-imaging.md#detector-modes) · [EDS 该用多少电压](../modules/02-imaging.md#eds-voltage)

<OperationScope kind="SEM">

<CurrentOperation stage="imaging" />

用 **5 kV、340 pA、1 µs** 可以练习估算单个像素有多少入射电子。想比较找样的两个实用档位，把电流改成 **400 pA**，点“记住这组条件”，再输入 **800 pA**。固定像素、驻留和帧数，观察计数、信噪比和累计面剂量各增加多少。

<ExposureLab />

</OperationScope>

<details><summary>展开电子计数、剂量和信噪比的推导</summary>

电流是每秒到达的电荷量。以单电荷绝对值 $e$ 除单点电荷，得 $N=I\tau/e$。一帧有 $n_xn_y$ 个点，理想帧时为 $n_xn_y\tau$。若以方形像素扫描水平视场 $W$，面积为 $A=W^2n_y/n_x$；把所有帧的电子数除以面积就得到累计剂量。探测到的独立计数为 $\epsilon N$ 时，泊松标准差是其平方根，同一像素叠加 $F$ 帧的理想 SNR 为 $\sqrt{\epsilon NF}$。340 pA、1 µs 给出约 2122 个入射电子，1024 × 768 像素单帧开束约 0.786 s。四帧使累计剂量增至四倍，理想 SNR 加倍。漂移会使平均后的边缘变宽。[SI 单位](../references.md#r1)

</details>

缩小视场会同时改变像素在样品上对应的长度。比较两档电流时，先保持同一视场和像素数，看一条窄缝能否分开。只提高图像的像素数，得到的是更密的采样。探针覆盖范围内已经混合的信号仍会落在一起。[束流光学](../modules/03-optics.md#aperture-lens)

<ScienceLab kind="interaction" figure="O1.1" />


## FIB 成像：用少量离子定位 {#fib}

**只有需要从离子柱方向确认切割位置时，再切到 FIB 取像。** 西湖 UX 转移前用 **30 kV、41 pA** 观察。在目标附近找一个稳定标记，先用宽视场拍一张 Snapshot，确认标记、保护层和预切线的位置关系。定位完成后，日常观察可切回 SEM。离子成像的每一帧都会额外溅射和注入。[西湖 UX SOP §7.3](../references.md#westlake-ux) · [Mayer，侧壁损伤](../references.md#mayer)

如果保留相同像素数、驻留和电流，把水平视场减半，一帧的平均面剂量会变为四倍。在下方载入西湖的转移前取像档，再改变视场，就能估算为了看清一个标记付出了多少额外剂量。

<OperationScope kind="FIB">

<ExposureLab ion />

</OperationScope>
