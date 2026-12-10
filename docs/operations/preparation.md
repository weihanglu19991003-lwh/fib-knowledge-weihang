# 设备准备、共心与束心检查

<CurrentOperation stage="设备准备、共心与束心检查" />

## 同一目标在两个视角中的位置 {#geometry}

WD 描述电子光学的聚焦工作距离，Stage Z 是台面轴位置。表面装载高度未知时，两者没有固定的一一对应。Sequence M 的 Stage menu 用 Link Z to FWD 把正确聚焦的表面与台坐标关联。倾转中目标保持在附近，是共心高度的检验；两个束在选定位置命中同一点，是 coincidence 的检验。样品安装歪斜时，两项误差会同时出现。先以可复认特征区分偏离方向，再依授权流程处理。下图为教学几何，实际可达倾角还取决于样品、夹具、针与极靴间隙。[Helios 手册，Stage menu](../references.md#manual-m) · [西湖 UX](../references.md#westlake-ux)

<ScienceLab kind="geometry" figure="O2.1" />
<ProjectionLab />

Stage Rotation 旋转实物；Scan Rotation 重新定义屏幕上的扫描轴；Beam Shift 在有限视场内改变束的位置。分别记录台角和扫描方向，下一次装样才有机会复现保护层和扫描前沿的相对位置。[坐标系](../modules/04-geometry.md#rotations)

## 清晰度下降时如何区分误差 {#alignment}

在 ROI 邻近的稳定边缘比较欠焦、最佳焦点、过焦三幅图。如果全方向同样变虚，先检查焦平面。若沿一个方向拉长、越过焦点后长轴换向，应检查像散；若调焦时整幅图横移，检查光阑对准和束心。微调时连同 WD、档位和参考图一起记录，避免把漂移误判为像散。对准前后的差别应在相同成像条件下比较。[电子光学](../modules/03-optics.md#alignment) · [AggieFab，E-beam alignment](../references.md#aggie-460)

<FocusLab />
<ScienceLab kind="defocus" figure="O2.2" />

切换电流档可能切换孔径及光学条件，应先核查束心与焦斑。完整镜筒校准会影响后续用户的基准，只有参考特征重复显示对准误差并符合本机 SOP 时才进入授权调整。手册 Table 3-25 将离子束 Quad 2D 与调焦时的图像移动关联，L2 Modulator 可用于观察欠焦与过焦之间的位移。培训中所称 Quad Steering 在当前软件中的菜单与权限仍需本机核对。[手册 Table 3-25](../references.md#manual-m)

<Notebook stage="设备准备与对准" />
