# SEM / FIB 找样与成像

<CurrentOperation stage="SEM / FIB 找样与成像" />

## SEM 找样：先让目标可辨 {#sem}

先找能复认的边缘、标记和 ROI，再决定是否提高倍率。导电金属上可先用较宽视场找定位标记；金刚石等易积累电荷的表面，先看连续两帧有无亮度翻转、条纹或特征位移。束敏材料应先估算累计面剂量，并保留一块未照射区作对照。5 kV 是表面灵敏度、信号和焦斑之间的一个折中。继续降低电压会改变着陆能、产额和低能光学条件；同时降低电流，单像素能收集的电子也会减少。[Goldstein，电子散射与低能成像](../references.md#goldstein)

**5 kV、340 pA** 是本教材应用户需求保留的找样算例。西湖 UX 在 §6.6 采用 **5 kV、400 或 800 pA、ETD**，可作为独立对照。ETD 对表面起伏和遮挡较敏感；TLD 在电子柱内收集，场模式、WD 与样品偏压均可能改变收集效率。ICE 的离子/电子信号和极性要结合工作模式，CX 的配置需查实际选件。Field-Free 适合先建立视野基准，Immersion 改变近样品区磁场，使用前核实样品与模式适配性。[公开 UX SOP](../references.md#westlake-ux) · [CX](../references.md#tf-cx) · [UX](../references.md#tf-ux)

<ExposureLab />

<details><summary>展开电子计数、剂量和信噪比的推导</summary>

电流是每秒到达的电荷量。以单电荷绝对值 $e$ 除单点电荷，得 $N=I\tau/e$。一帧有 $n_xn_y$ 个点，理想帧时为 $n_xn_y\tau$。若以方形像素扫描水平视场 $W$，面积为 $A=W^2n_y/n_x$；把所有帧的电子数除以面积就得到累计剂量。探测到的独立计数为 $\epsilon N$ 时，泊松标准差是其平方根，同一像素叠加 $F$ 帧的理想 SNR 为 $\sqrt{\epsilon NF}$。340 pA、1 µs 给出约 2122 个入射电子，1024 × 768 像素单帧开束约 0.786 s。四帧使累计剂量增至四倍，理想 SNR 加倍。漂移会使平均后的边缘变宽。[SI 单位](../references.md#r1)

</details>

**分辨率与清晰度。** 慢扫、增加分辨率设置或帧积分都会改变点数或停留时间。视觉噪声下降可以令轮廓显得更清楚，但实际可分辨间距还受探针、散射区域、表面信号深度和采样步长限制。提高束流可能扩大探针；离焦和运动模糊应先用稳定的标准样或边缘对照。[电子光学与探测](../modules/02-imaging.md#interaction-volume)

<ScienceLab kind="interaction" figure="O1.1" />
<QuickReference />
<Notebook stage="SEM 找样" />

## FIB 成像：用少量离子定位 {#fib}

同一批离子产生可收集信号，也会引起溅射和注入。Snapshot 把曝光限定在一次扫描；连续刷新会累积电荷。若像素数、各点驻留及电流相同，把 HFW 减半使面积降至四分之一，平均面剂量增至四倍。高倍率找样前，可先在较宽视场保存标记，定位后再刷新小视场。西湖 UX 在转移前的观察环节使用 30 kV、41 pA，这个案例有具体步骤和设备背景。[西湖 UX §7.3](../references.md#westlake-ux) · [Si 侧壁损伤实测](../references.md#mayer)

<ExposureLab ion />
<Notebook stage="FIB 找样" />
