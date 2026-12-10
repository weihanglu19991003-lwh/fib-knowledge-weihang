# 可编程 FIB：路径、剂量与文件

<CurrentOperation stage="可编程 FIB：路径、剂量与文件" />

## 从 Pattern 到分区扫描 {#design}

普通 Pattern 定义区域与扫描策略，Application File 提供材料和气体相关的参考属性。Bitmap 将二维像素编码为曝光，Stream File 直接描述访问顺序和驻留，GDSII 则描述版图几何，仍需转成设备支持的图形和剂量。NanoBuilder、AutoTEM 与 AutoScript 分别面向图形项目、制样序列与仪器脚本，具体可用功能取决于安装许可和版本。离线几何能验证闭合和尺寸；控制针、台、束和终点需要设备端授权与观察反馈。[原厂手册 Ch. 7](../references.md#manual-m) · [AutoTEM 案例](../references.md#tf-auto)

<PathLab />

## Bitmap：像素值决定什么 {#bitmap}

Sequence M 的 Pattern Bitmap 使用 **24-bit RGB**。红通道在此定义中未使用，绿色非零允许开束，蓝色 0 跳过、1 对应约 100 ns、255 对应该图形的驻留，中间值线性插值。若整幅图用灰阶色彩但保存成索引式 8-bit 文件，字节布局与 24-bit RGB 不同。几何尺寸由图形在设备视场内的尺寸决定；同一图片横向拉伸会改变物理像素间距。BMP 存储行序与设备 UI 中的 Y 方向需分别核验，用带方向标记的不对称试图验证镜像与长宽比。[手册 7-7 至 7-8、7-41](../references.md#manual-m)

## Stream File：先核对点数与尺度 {#stream}

Sequence M 列出 s16、s16,25ns 和带 DAC 后缀的变体。基本 ASCII s16 的前三行为类型、循环次数、点数，随后为驻留计数和 X/Y，可选第四列 0/1 控制停束/开束。基本单位为 100 ns；25 ns 变体应显式区分。手册给出的可寻址点数是 X 65536、Y 56576。本页工具假设地址从零计数。HFW、原点与轴向映射须用本机成功样例验证，不能直接把一个 DAC 单位当作纳米。手册示例正文描述 26 个访问点，而头部显示 25；离线工具检查声明数与实际行数是否一致，不从示意例猜测解析器行为。[手册 7-8 至 7-9](../references.md#manual-m)

本页检查器在本地解析未压缩 RGB24 BMP 或基础 ASCII Stream，读取逐像素开束和剂量，或校验坐标、门控和停束时钟。在[试样设计](./mechanics.md#dog-bone)中设置物理 Pitch、加工阶段与路径顺序，可导出后回读。CSV 保留物理访问顺序，Bitmap 汇总同一像素的驻留，重新排列时间顺序。暂停或逐点播放能观察 Raster 的回扫、Serpentine 的换行、多遍短驻留和分区驻留对累计电荷的影响。Contours 与 Rings 的点序应结合加工内外缘、排屑方向和材料形貌再选择。

**同一剂量的两种时序**　若两个访问点落入同一像素，Bitmap 会把两次驻留相加。即使两次积分电荷相同，逐点 Stream 的停束、散热和返回时刻仍可能不同。在试样设计中可翻转 Y、旋转 90°，观察长宽是否交换，并回读零像素与最大驻留像素。物理像素宽度等于视场宽度除以列数。设定的最大驻留应随文件一起记录，单靠 BMP 字节无法恢复绝对时间。[原厂手册 Ch. 7，Pattern Bitmap、Stream Files](../references.md#manual-m)

以 25 ns 时钟为例，0.345 µs 驻留在本站适配器中取最近的 14 个 tick，回读为 0.350 µs。停束访问占一个计时单位，开束电荷为零。方向、比例、设备扫描开销与实际停束延迟须在目标软件复核。[原厂手册 7-8 至 7-9](../references.md#manual-m)

## 反馈与自动化的边界 {#automation}

Drift Corrected Milling 定期识别特征或标记以补偿漂移，检查本身也会增加取像剂量。Selective Milling 的扫描区域取决于观测对比度，材料变化与充电可能给出相似的亮度变化。Rocking Polish 引入受控的入射方向变化且依赖相应附件。上述功能需要清晰的信号、授权配置及可复核的终点。束斑卷积、表面演化、Level Set、CCA 与 PSO 留作经标定后的研究，不作为本版设备预测。[手册 7-29 至 7-36、7-41 起](../references.md#manual-m)

<Notebook stage="可编程扫描" />
