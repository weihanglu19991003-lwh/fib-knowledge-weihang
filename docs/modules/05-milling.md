# FIB 加工参数

## 驻留时间与多遍扫描 {#dwell-time}

**Dwell time（驻留时间）** $\tau$ 指每遍在单个像素的束流开启时长。单电荷离子数的期望为 $N=I\tau/e$，遍数 $m$ 使累计量乘以 $m$。回扫、blanking 和停顿会增加机器用时，在理想模型中不增加曝光。蛇形只是定位教学用的一种访问顺序，具体图形也可逐行回扫。[NPL，扫描栅格与 blanking](../references.md#npl143)

| 调整 | 直接作用 | 什么时候有利 |
| --- | --- | --- |
| 驻留 ↑，遍数不变 | 单点与平均剂量增加 | 先在试坑检查最低有用去除量。深槽中过长驻留易改变瞬时槽形和回填。 |
| 驻留 ↓，遍数相应 ↑ | 总点剂量近似不变，照射分散 | 可在局部去除与排屑间获得更多访问机会。止束和回扫开销、漂移机会增加。 |
| 固定机器总时间 $T$，缩短驻留并增加遍数 | 设 $n$ 点/遍、每遍额外停束 $t_b$，则 $T=m(n\tau+t_b)$，实际开束为 $mn\tau$ | $t_b>0$ 时，多遍可降低占空比。相同机器时间下，总剂量也会随之下降。 |
| Overlap ↑，驻留不变 | 步长缩小，面剂量上升 | 处理条纹或剂量波纹时须同步检查过切。 |
| Overlap ↑，保持面剂量 | 缩短驻留或按比例改遍数 | 适合隔离步长对均匀性的影响。 |
| Defocus / Blur ↑ | 剂量峰值或相邻点覆盖条件改变 | 需要平滑大面积处理时先试坑，精边优先保持小尾部。 |
| RID ↑ | 软件 Total Diameter 和计划步长可变化 | 查看界面实际报告的步长，再检查重叠和剂量。 |
| 改 Scan Direction | 点的访问先后和前沿形貌改变 | 优先让靠近 ROI 的最后阶段通向开阔区域，记录另一面是否须镜像。 |

<ScienceLab kind="dwell" figure="5.1" />

NPL 图 26 比较 TiN 平行槽。100 pA、12 nm 步长下，$1\,\mathrm{µs}\times1200$、$120\,\mathrm{µs}\times10$ 和 $1.2\,\mathrm{ms}\times1$ 有相同的每点总驻留，却得到不同槽深与再沉积，单遍长驻留最明显。分散去除量能改变后续离子遇到的形貌与飞出固体的路径。多遍也会增加回扫开销和漂移机会。图 26 是给定材料和槽几何的实验，不能推广为所有材料的最佳遍数。[NPL，图 26a–d](../references.md#npl143) · [纳米结构扫描研究书目](../references.md#kolomiytsev)

## X/Y 重叠与局部剂量 {#overlap}

**Pitch（扫描步长）** 定义在相邻中心之间。采用直径 $d$ 的线性重叠定义时，$p_x=d(1-O_x)$、$p_y=d(1-O_y)$。重叠百分比按长度计算，和圆形共用面积不同。忽略图形边缘，在均匀点阵内部：

$$\Phi_{\text{pass}}\approx\frac{I\tau}{e p_xp_y}.$$

固定每点 $\tau$ 时，增加任一轴重叠会增加平均面剂量。如果目的是只比较局部均匀性，改用固定参考面剂量，并把 $\tau$ 按 $p_xp_y$ 成比例调整。图 A 固定画圆大小以突出归一化间距。图 B 用 FWHM 等于 $d$ 的二维高斯，把网格贡献叠加到穿过中心的一条线上。高重叠时波纹减小，但高斯假设与真实束尾、空白时间和边缘需要单独核对。[NPL，栅格几何](../references.md#npl143) · [几何与剂量推导](../references.md#m1)

<ScienceLab kind="overlap" figure="5.2" />

在同一 $\tau$ 下，两个方向都由 0% 改为 50% 会把单个像素占据的面积变为四分之一，离子面剂量变为四倍。若保持剂量，驻留应降为四分之一。若可设的最短驻留无法达到该值，需联合考虑电流、遍数、图形尺寸和软件限制。**Interaction Diameter** 描述理想点束在材料上的相互作用直径。软件将其与束径结合得到 **Total Diameter**，用于求步长和重叠。**Relative Interaction Diameter（RID）** 用相对尺度描述相互作用贡献。在 Sequence M 的零重叠案例中，从 0% 改到 100% 会让步长由一倍束径变为两倍；一般条件使用界面报告的 Total Diameter 对照，而非把它当作实测 FWHM。[手册核读与算例](../operations/milling.md#pitch)

## 离焦、Blur 与有效面积 {#defocus}

Defocus 使束腰离开样品面，近轴几何中的附加弥散直径约为 $2\alpha|\Delta z|$，其中 $\Delta z$ 是轴向离焦距离。Blur 在图形设置中直接指定附加模糊直径。固定总电流、径向 Gaussian 时，样品面束宽 $\sigma$ 增大使峰值按 $1/\sigma^2$ 下降，并把更多剂量分配到边缘。这个变化可能减弱高峰带来的不均，也可能扩大加工边界。Sequence M 的 **Blur** 指定附加模糊直径，**Defocus** 指定焦平面轴向偏移，两者与实测束斑之间的关系需本机校准。改变模型束宽并不自动改变重叠工具里输入的 $d$，因为这两个模型分别用 $\sigma$ 与线性直径描述分布。[手册 Ch. 7](../references.md#manual-m) · [束流剖面与单位](./03-optics.md#defocus) · [模型说明](../references.md#m1)

<ScienceLab kind="defocus" figure="5.3" />

## Pattern 与扫描方向 {#patterns}

**Rectangle** 表示给定矩形中的去除或沉积图形。**RCS（Regular Cross Section）** 在西湖案例中用于开槽形成截面。**CCS（Cleaning Cross Section）** 用于薄片边界清理，方向影响哪些面最晚暴露、溅射物去向及边界保持。此处图解区分目标几何和访问顺序，准确的访问算法、深度权重和参数名单需相应软件手册。[西湖 UX，§7.3 与附表](../references.md#westlake-ux) · [NPL，双槽方向和再沉积](../references.md#npl143)

<MillingMechanism kind="patterns" />

## 深度和去除率标定 {#dose-depth}

**Depth/Z size** 表示计划去除的几何深度。**Application File** 将材料模型及扫描设定关联到过程计划。使用单位电荷去除体积 $S_{\mathcal V}$（例如 µm³/nC）的线性近似，$\mathcal V\approx S_{\mathcal V}It$。实验中可以对同电压、角度、电流档与扫描策略做一组测试槽，测量去除体积，拟合 $\mathcal V$ 对 $Q$ 的局部斜率，再检查不同深度是否保有这个斜率。

深槽的再沉积、材料分层、入射角变化和束斑边缘使实际去除率偏离体材料标定。计划深度也不是最终薄片厚度。薄片厚度是两面之间的剩余距离，需要分别观察两面的去除及 ROI 位置。[NPL，图 26d 的深度偏差](../references.md#npl143) · [薄片厚度与清理](./07-tem.md#polishing)

[进入对应操作流程并使用本页所学](../operations/milling.md)
