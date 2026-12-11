export type Beam = 'SEM' | 'FIB'
type Option = { label: string; signal: string; path: string }
type Detector = {
  id: string
  group: string
  at: [number, number]
  labelAt: [number, number]
  advantage: string
  use: string
  limitation: string
  hardware: string
  SEM?: Option[]
  FIB?: Option[]
  optional?: boolean
}
const se = { label: 'SE', signal: 'SE · 低能电子', path: 'se' }
const bse = { label: 'BSE', signal: 'BSE · 背散射电子', path: 'bse' }
const custom = { label: 'Custom', signal: '电极设定决定收集', path: 'custom' }
const si = { label: 'SI', signal: 'SI · 次级离子', path: 'si' }
export const detectors: Detector[] = [
  {
    id: 'ETD',
    group: '腔内 · 侧向',
    at: [519, 326],
    labelAt: [531, 309],
    SEM: [se, bse, custom],
    FIB: [se, custom],
    hardware: 'Grid → 闪烁体 → 导光 → 光电倍增',
    advantage: '宽视场下容易获得明亮的表面与边缘衬度。',
    use: 'Field-Free 找样、找标记、观察起伏。离子束激发的 SE 可用于离子图像。',
    limitation: '侧向收集容易受遮挡影响。负栅压抑制低能 SE，图像可偏向 BSE。',
  },
  {
    id: 'ICE',
    group: '腔内 · FIB 末端旁',
    at: [229, 327],
    labelAt: [190, 361],
    SEM: [se, bse, custom],
    FIB: [se, si, custom],
    optional: true,
    hardware: 'Grid 筛选入射粒子；Converter 在 SI 模式负责转换',
    advantage: '同一硬件能在离子图像中比较 SE 和 SI 对比。',
    use: 'Ga⁺ 下辨认界面、标记和槽壁；需要比较离子产额相关衬度时切到 SI。',
    limitation:
      'SI 对材料、表面化学和入射方向都敏感。较大的偏压改动会影响束心。',
  },
  {
    id: 'TLD',
    group: '穿过 SEM 物镜',
    at: [350, 187],
    labelAt: [430, 192],
    SEM: [
      se,
      bse,
      {
        label: 'Charge Neutralization',
        signal: 'Suction Tube 零偏压',
        path: 'custom',
      },
      {
        label: 'Down-hole Visibility',
        signal: '强化低能电子的抽取',
        path: 'se',
      },
      custom,
    ],
    hardware: 'Suction Tube 抽取 / 排斥；Mirror 偏转或转换',
    advantage: '沿物镜方向回收信号，磁浸没时低能电子的轴向引导更强。',
    use: 'Immersion 高分辨表面观察，或比较深槽底部的可见性。',
    limitation: '收集随物镜、WD 和吸引管设定变动；深槽仍可能遮挡。',
  },
  {
    id: 'ICD',
    group: '柱内 · 功能区',
    at: [350, 116],
    labelAt: [430, 121],
    SEM: [bse],
    optional: true,
    hardware: '柱内固态敏感区',
    advantage: '偏重近轴 BSE，有利于压低方向性地形干扰。',
    use: '抛光平面上的成分相对照，特别是希望强化 Z 衬度时。',
    limitation: '样品负偏压会同时重分配 SE 与 BSE；短驻留计数噪声可能占主导。',
  },
  {
    id: 'MD',
    group: '柱内 · 功能区',
    at: [350, 141],
    labelAt: [430, 146],
    SEM: [bse],
    optional: true,
    hardware: '柱内固态敏感区',
    advantage: '能获得与 TLD-BSE 不同的能量分布，并独立于 TLD 采集。',
    use: '与 TLD-SE 配对，分别跟踪成分和表面特征。',
    limitation: '长驻留有利于计数统计，也会增加曝光和漂移代价。',
  },
  {
    id: 'DBS',
    group: '物镜下 · 可伸缩',
    at: [352, 271],
    labelAt: [480, 278],
    SEM: [bse],
    optional: true,
    hardware: '分段 BSE 二极管，ABS / CBS 为分区方式',
    advantage: '选择或组合接收区，可改变地形和成分信号的权重。',
    use: '总和用于比较整体 BSE；需要方向差或散射角选择时使用分区。',
    limitation: '插入时台运动受本机互锁和附件配置限制。',
  },
  {
    id: 'STEM 3+',
    group: '薄样下 · 透射',
    at: [350, 412],
    labelAt: [443, 418],
    SEM: [
      { label: 'BF', signal: '小角透射', path: 'bf' },
      { label: 'DF', signal: '离轴透射', path: 'df' },
      { label: 'HAADF', signal: '高角散射', path: 'haadf' },
      { label: 'Custom Annular', signal: '选择角度区间', path: 'haadf' },
      { label: 'Custom Angular', signal: '选择方位', path: 'df' },
    ],
    optional: true,
    hardware: '中心区和环形 / 角向固态分区',
    advantage: '用不同散射角读出电子透明薄样的质量厚度、晶体散射或成分差异。',
    use: 'BF 找薄区；DF 找衍射对比；HAADF 比较高角强度。',
    limitation: '厚样无法提供实用的透射信号；强度也随厚度和取向变化。',
  },
  {
    id: 'EDS',
    group: '腔内 · 侧向视线',
    at: [500, 222],
    labelAt: [558, 205],
    SEM: [{ label: 'X-rays', signal: '特征 X 射线', path: 'xray' }],
    optional: true,
    hardware: '硅漂移探测器等能量分辨硬件，按本机配置',
    advantage: '测量光子能谱，可识别元素并作分布图。',
    use: '用 EDX 柱模式配合合适的谱线过电压做成分鉴别。',
    limitation: '阴影、吸收和 X 射线生成体积决定谱图的可解释性。',
  },
  {
    id: 'CCD',
    group: '腔内 · 光学观察',
    at: [105, 264],
    labelAt: [71, 300],
    SEM: [{ label: 'Chamber view', signal: '腔内光学像（红外照明）', path: 'optical' }],
    FIB: [{ label: 'Chamber view', signal: '腔内光学像（红外照明）', path: 'optical' }],
    hardware: '光学镜头与相机',
    advantage: '直接看装样、附件与腔内相对位置。',
    use: '核对样品装载和附件姿态。',
    limitation: '透视图无法给出准确间隙，仍需遵守本机互锁和 SOP。',
  },
]
