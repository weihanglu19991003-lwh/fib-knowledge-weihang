type Lesson = { text: string; anchor: string }
export const lessons: Record<string, Lesson[]> = {
  '01': [{text:'双束与信号',anchor:'dualbeam'},{text:'CX 与 UX 设计',anchor:'cx-ux'},{text:'电压、电流和剂量',anchor:'voltage-current'},{text:'溅射与材料去除',anchor:'energy-and-sputtering'}],
  '02': [{text:'相互作用体积',anchor:'interaction-volume'},{text:'SEM 取像',anchor:'sem-settings'},{text:'探测器类型与模式',anchor:'detector-modes'},{text:'探测器偏压',anchor:'detector-bias'},{text:'物镜模式和 UX 电子源',anchor:'sem-modes'},{text:'样品偏压与减速',anchor:'beam-deceleration'}],
  '03': [{text:'光阑及透镜',anchor:'aperture-lens'},{text:'四项探针模型',anchor:'probe-model'},{text:'电子柱与离子柱',anchor:'columns'},{text:'物镜设计',anchor:'objective-design'},{text:'束流剖面和尾部',anchor:'beam-profile'},{text:'聚焦、离焦和像散',anchor:'defocus'},{text:'束心对准',anchor:'alignment'}],
  '04': [{text:'工作距离',anchor:'working-distance'},{text:'双束共心几何',anchor:'coincidence'},{text:'旋转坐标',anchor:'rotations'}],
  '05': [{text:'驻留和多遍扫描',anchor:'dwell-time'},{text:'重叠和局部剂量',anchor:'overlap'},{text:'离焦和有效面积',anchor:'defocus'},{text:'图形与扫描方向',anchor:'patterns'},{text:'标定深度',anchor:'dose-depth'}],
  '06': [{text:'帘幕、锥度和再沉积',anchor:'defect-signatures'},{text:'Curtaining · 帘幕',anchor:'curtaining'},{text:'Taper · 锥度与补偿角',anchor:'overtilt'},{text:'受损层与弯曲',anchor:'damage-mechanisms'}],
  '07': [{text:'减薄流程',anchor:'thinning'},{text:'SOP 案例参数',anchor:'stage-table'},{text:'两面扫描方向',anchor:'two-faces'},{text:'低能清理',anchor:'polishing'}],
  '08': [{text:'微柱几何与加工边界',anchor:'pillar-geometry'},{text:'侧壁损伤比例',anchor:'damage-fraction'}]
}
