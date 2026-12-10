# TEM 薄片：从 ROI 到精减薄

<CurrentOperation stage="TEM 薄片：从 ROI 到精减薄" />

## 从定位到上网 {#transfer}

先判断哪一面容许牺牲、哪一层必须保留，再决定保护层、挖沟方向和装网姿态。以下八步可切换查看目标、案例条件与进入下一步的判据。沉积、观察与切割承担不同任务，即使在同一次转移中也可能需要三个电流档。培训资料中的 G3 CX 和 460F1 提供了另外两种流程背景；八步流程的数值案例逐项取自西湖 **Helios 5 UX**。[西湖 §7.3](../references.md#westlake-ux) · [G3 CX 培训教材](../references.md#training-g3) · [AggieFab 460F1](../references.md#aggie-460)

**Helios 5 CX · 钝化铜截面**　She 等在沉积 TEOS 保护层时使用 2 kV、6.4 nA，随后以 30 kV、90 pA 粗减薄，再以 5 kV、21 pA 清理。最终薄片约 80 nm。两个去除步骤报告的 volume per dose 分别为 0.1 和 0.5 µm³/nC。输入个人材料库前应保留“工艺设定”标签。[实验方法](../references.md#case-5cx)

**Helios 5 UX · 金属玻璃剪切带**　Pham 等先用 2 kV、13 nA 的电子束沉积约 1 µm 的碳层，在剪切带两侧约 600 nm 处用 30 kV、7 pA 的离子束制作定位标记，再加约 1 µm 的 Pt 层。7 pA 对应标记步骤。页首可并排核对这两个案例和西湖 SOP 的独立步骤。[实验方法](../references.md#case-5ux)

<SciencePlate kind="tem" number="O4.1" />
<TemSteps />

## 粗减薄：先留出加工余量 {#rough}

<QuickReference />

较大电流缩短远离目标的大体积去除时间，也可能扩大束斑和束尾的作用范围。先用目标截面和槽壁确定两侧可去除的余量；需要保留保护层边缘与目标层之间的距离。西湖案例为 30 kV、1.2–0.75 nA、Si-CCS，台倾角正文给 52.7° / 51.3°。切换侧面后检查图形箭头和有效表面。该 SOP 粗减薄观察目标约 300–500 nm，中间阶段约 100–150 nm，90 pA 精减薄约 50 nm；这些终点随 ROI 与分析需求而变。若保护层边缘已经后退，即使预计加工时间未到也应先判断实际厚度。[西湖 §7.3(11)](../references.md#westlake-ux)

<MaterialLab />
<Notebook stage="粗减薄" />

## 中间减薄：重新分配两侧余量 {#middle}

<QuickReference />

西湖案例过渡到 **30 kV、260 pA**。换档后在邻近稳定边缘检查束心和焦点，再识别新截面。假设当前 300 nm、目标 100 nm，另留 40 nm 用于后续两面清理，本阶段共可去除 160 nm；只有几何和 ROI 对称时才各分 80 nm。楔形薄片要分别在顶、底或目标高度测量。以两侧可去除厚度乘截面积，用下方计算器分别估计各面时间。若其中一面的衬度主要来自界面材料，更换观察方向复核。[西湖 §7.3(11)](../references.md#westlake-ux) · [楔形预加工研究](../references.md#schaffer)

<StageBudget stage="中间减薄" />
<MaterialLab />
<Notebook stage="中间减薄" />

## 精减薄与参数选择 {#fine}

<QuickReference />

Lift-out 后逐渐接近电子透明区。此时最大的代价是损失目标层；先选一个可以中断、观察和重定位的加工量。**西湖 UX** 给出 30 kV、90 pA、CCS。下方 **30 kV、80 pA、20 s** 用于计算一次加工的代价，属于待验证的工艺起点。切勿把两套参数或不同来源的倾角拼为同一配方。[西湖 §7.3(11)](../references.md#westlake-ux)

| 当前决定 | 怎样判断 |
| --- | --- |
| 电流与焦点 | 小电流有利于控制单遍去除量。先在邻近已知特征复核束心与焦点，再看 ROI；离焦会摊开剂量，也会伤及更宽区域。 |
| CCS 与扫描方向 | 由保护层、已暴露面和排屑空间决定推进方向。两面交替检查，避免一面过切后才发现另一面仍厚。 |
| Dwell、Overlap、Blur | 过长单点驻留可能改变局部形貌。加大重叠同时保留驻留会增加剂量；额外 Blur 改变作用宽度。记录当前应用文件与每项读数。 |
| Taper 与 Curtaining | 顶底厚度的系统差异支持锥度判断。跨不同相延伸的纵纹更可能来自差异溅射和再沉积；仅增大倾角未必能消除。 |

<SciencePlate kind="oppositeCcs" number="O4.2" />
<CrossSectionLab />

### 单次开束、停顿与热扩散 {#interval}

**Dwell Time** 是单点驻留，**Pattern Milling Time** 是图形从开始到结束的预计时间，**连续开束段** 是两次检查之间的照射窗口。20 s 是第三个量。几十纳米薄片还要看热漂移、台漂、保护层、弯曲、再沉积和局部穿孔；只要目标位置变化超过剩余余量，即便样品温升很小，也值得缩短一次开束。20 s 或 1 min 均无跨设备、跨材料的统一热阈值。Ishitani 与 Kaga 的热传导计算比较了 Si、GaAs 与 SiO₂，指出试样形状和热传导路径都会改变局部温升；柱状几何的散热尤其受限。此项论文摘要支持考虑材料和支撑，未提供本机薄片的热参数。[Ishitani 与 Kaga，1995](../references.md#fib-heat)

<HeatLab />

<details><summary>推导与独立算例：80 pA、20 s 加入了多少能量？</summary>

$P=IV,\ Q=It,\ E_{\rm in}=IVt$。30 kV、80 pA 得 2.40 µW；20 s 积累 1.60 nC、48.0 µJ，相当于约 $9.99\times10^9$ 个单电荷离子。只有比例 $\eta$ 成为局部热输入。若薄片可近似为一个热容 $C$（J/K），经热阻 $R$（K/W）向固定温度支撑散热，则 $C\,d\Delta T/dt=\eta IV-\Delta T/R$。每段以指数时间常数 $RC$ 接近该段稳态，停束后衰减。导热率、接触截面和焊点决定散热路径，真实热参数须测量。若要判断薄片内部能否近似等温，尺度 $L$ 上的扩散时间量级为 $L^2/\alpha$，$\alpha$ 的单位是 m²/s。模型未计入束斑内的空间温度峰值。比较相同总开束时间，可把热曲线和可用检查机会分开看。[SI 单位](../references.md#r1) · [本站模型](../references.md#m1)

</details>

### 由测量判断单侧与双侧补偿 {#compensation}

高度 $H$、顶部厚 $t_t$、底部厚 $t_b$ 统一量纲后，对称假设给出 $\alpha=\arctan[(t_b-t_t)/(2H)]$。高 5 µm、两壁各向外倾 0.5° 时底部约多 87.3 nm。只调 A 面时令 $\beta_B=0$；独立调两面时，预测厚差为 $H[\tan(\alpha-\beta_A)+\tan(\alpha-\beta_B)]$。底厚、两端等厚、顶厚分别对应正、零、负厚差。两处厚度不足以识别哪一壁倾斜，应用第二视角复核。束尾、再沉积、离焦和局部材料差异均可能改变等效角；没有按电流唯一指定角度的依据。[几何模型](../references.md#m1) · [公开 UX 案例](../references.md#westlake-ux)

<WallLab />

### 估算这一面的加工深度 {#fine-z}

选择材料、当前 Application File 和实测 K。两面损伤层预留量要从可去除厚度中先扣除。软件预计 Z 同时受所选参考材料影响；即使其读数达到目标，仍须检查真实侧壁和 ROI。

<MaterialLab />
<details><summary>在此比较驻留、重叠和离焦</summary>
<ScienceLab kind="dwell" figure="O4.3" />
<ScienceLab kind="overlap" figure="O4.4" />
<ScienceLab kind="defocus" figure="O4.5" />
</details>
<Notebook stage="精减薄" />

## 5 kV 与 2 kV 清理 {#polish}

<QuickReference />

低能离子可缩短后续注入和新损伤的尺度，但低能仍需足够剂量去除上一阶段损伤，焦斑和产额也会变化。西湖 UX 从 **5 kV、21 pA、55° / 49°** 转到 **2 kV、44 pA、57° / 47°**，两阶段均为 Rectangle、100 ns，案例加工窗口 30–50 s。较大补偿角能改变掠入射几何；该 SOP 没有证明角度或电流变化能推广到其他夹具或材料。查看下面两个阶段各自的参数与记录。[西湖 §7.3(12–13)](../references.md#westlake-ux)

<StageBudget stage="5 kV 清理" />
<Notebook stage="5 kV 清理" />
<Notebook stage="2 kV 清理" />

## 最终检查：厚度、损伤与 ROI {#endpoint}

靠近目标时，先在可复现条件下比较两侧、上部和下部。突然出现局部透明孔或边缘塌缩提示剩余余量可能已耗尽；调整亮度后“更透”仍不能单独给出厚度。Mayer 等汇总的 Si 侧壁案例中，降低能量后残留非晶层明显变薄。材料、入射角和测量方法应与数值一起记录。对关键界面，结合校正投影的几何测量或独立 TEM 厚度测量，并标注不确定度。[Mayer 图 4](../references.md#mayer)

<ProjectionLab />
<Notebook stage="最终厚度与损伤检查" />
