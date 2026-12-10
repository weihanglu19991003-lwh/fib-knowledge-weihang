export const operations = [
  {
    slug: 'imaging',
    title: 'SEM / FIB 成像',
    topics: [
      ['SEM 找样', 'sem'],
      ['离子成像剂量', 'fib'],
    ],
  },
  {
    slug: 'preparation',
    title: '设备准备与束心校准',
    topics: [
      ['共心与投影', 'geometry'],
      ['Focus 与 Alignment', 'alignment'],
    ],
  },
  {
    slug: 'milling',
    title: '基础加工与材料标定',
    topics: [
      ['扫描与图形', 'pattern'],
      ['Pitch、Overlap、RID', 'pitch'],
      ['Z Size 与 K', 'z-size'],
      ['个人标定', 'calibration'],
    ],
  },
  {
    slug: 'tem',
    title: 'TEM 薄片制备',
    topics: [
      ['ROI 至上网', 'transfer'],
      ['粗减薄', 'rough'],
      ['中间减薄', 'middle'],
      ['精减薄', 'fine'],
      ['分段加工', 'interval'],
      ['补偿角', 'compensation'],
      ['低电压清理', 'polish'],
      ['厚度与损伤', 'endpoint'],
    ],
  },
  {
    slug: 'mechanics',
    title: '微纳力学样品制备',
    topics: [
      ['Micropillar', 'pillar'],
      ['Dog-bone', 'dog-bone'],
      ['Monolithic PTP', 'ptp'],
    ],
  },
  {
    slug: 'interfaces',
    title: '异质材料与特殊材料',
    topics: [
      ['异质材料剂量补偿', 'compensation'],
      ['低温加工', 'cryo'],
    ],
  },
  {
    slug: 'programming',
    title: '可编程加工与自动化',
    topics: [
      ['路径与剂量', 'design'],
      ['Bitmap', 'bitmap'],
      ['Stream File', 'stream'],
      ['漂移校正与自动化', 'automation'],
    ],
  },
  { slug: 'records', title: '资料与个人经验', topics: [] },
]
