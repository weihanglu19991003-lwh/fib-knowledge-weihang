type Path = [shape: string, ink: string, directed?: true]
type Label = [x: number, y: number, text: string]
type Panel = { title: string; paths: Path[]; labels: Label[] }
type Plate = { title: string; description: string; panels: Panel[] }

const panel = (title: string, paths: Path[], labels: Label[]): Panel => ({ title, paths, labels })
const slab: Path = ['M28 115H332V173H28Z', 'material']
const cap: Path = ['M106 83H234V96H106Z', 'cap-material']
const surface: Path = ['M28 115H332', 'surface']
const sem: Path = ['M170 39V114', 'sem', true]
const ion: Path = ['M170 39V114', 'ion', true]

function interaction(title: string, kind: 'sem' | 'ion', span: number, depth: number) {
  return panel(title, [slab, surface, kind==='sem'?sem:ion,
    [`M170 116C${170-span/2} 122 ${170-span} ${116+depth/2} ${170-span} ${116+depth*.7}
      Q170 ${116+depth*1.4} ${170+span} ${116+depth*.7} Q${170+span} 124 170 116Z`, kind==='sem'?'electron-cloud':'ion-cloud'],
    ['M170 115l-34 -24m34 24l30 -28','guide-line']
  ], [[22,61,'入射能改变碰撞范围'],[23,194,'轮廓是定性示意，无深度标尺']])
}

function beamShape(title: string, a: number, b: number, offset: number, note: string) {
  return panel(title, [
    ['M42 113H318M180 49V166','guide-line'],
    [`M${180+offset-a} 113a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`,'electron-cloud'],
    [`M${180+offset-7} 113h14m-7 -7v14`,'ion']
  ], [[18,197,note]])
}

function lamella(title: string, side: string, extra: Path[], note: string) {
  return panel(title, [cap,[`M106 96H234${side}Z`,'material'],
    ['M106 104V170M234 104V170','guide-line'],...extra
  ], [[243,93,'保护层'],[18,195,note]])
}

function scan(title: string, arrows: string[], note: string, boundary: string) {
  return panel(title, [
    ['M38 64H321V164H38Z','material'],...arrows.map((arrow): Path => [arrow,'ion',true]),[boundary,'normal-line'],
  ], [[19,193,note]])
}

function doseBoundary(title: string, width: number, peak: number) {
  const center = 175
  const threshold = 35
  const crossing = width * Math.sqrt(2 * Math.log(peak / threshold))
  const points = Array.from({length:136}, (_, index) => {
    const x = 51 + index * 2
    const offset = (x - center) / width
    return (index ? 'L' : 'M') + x + ',' + (147 - peak * Math.exp(-offset * offset / 2))
  }).join(' ')
  const left = center - crossing, right = center + crossing
  return panel(title, [
    ['M50 54V147H325','instrument'], ['M50 112H325','guide-line'], [points,'ion'],
    ['M'+left+' 112V172M'+right+' 112V172','guide-line'],
    ['M'+left+' 164H'+right+'V172H'+left+'Z','dose-zone']
  ], [[62,53,'相对剂量'],[251,104,'假设阈值'],[245,178,'加工边界'],[20,196,'过阈值范围用橙色横线标记']])
}

export const plates: Record<string, Plate> = {
  columns: { title:'双束系统剖视', description:'原创截面示意。两根束轴在设计位置相交，腔体侧面的硬件只标通用功能。', panels:[
    panel('镜筒、真空腔与双束交会区', [
      ['M26 122H331V184H26Z','column-body'], ['M155 41H205V95L193 113H167L155 95Z','column-body'],
      ['M50 56L81 39 127 91 122 111 101 123Z','column-body'],
      ['M180 49V153l-4 -7m4 7l4 -7','sem'], ['M76 55L180 153l-9 -2m9 2l-3 -9','ion'],
      ['M140 154H222V164H140Z','material'],['M129 166H233V175H129Z','column-body'],
      ['M274 126H310V144H274Z','column-body'],['M191 151L274 135l-7 -2m7 2l-5 6','se']
    ], [[214,58,'SEM 电子柱'],[21,76,'FIB 离子柱'],[259,163,'腔内探测'],[137,199,'承样台与真空腔']])
  ]},
  mechanisms: {title:'电子与离子作用机制', description:'电子束用于激发成像和分析信号。Ga⁺ 向靶原子转移能量，可同时发生溅射、注入与次级信号发射。', panels:[
    panel('A · 电子束 SEM', [slab,surface,sem,
      ['M170 116l-2 11-10 11 7 11-7 12 2 11','bse fine'],
      ['M170 116l2 14 10 10 12 3 11-8 7-11 15-8 25-25','bse',true],
      ['M169 121l-8-5-13-6-18-19','se',true],
      ['M115 116H166','se fine'],
    ], [[23,76,'入射电子'],[254,85,'BSE 返回'],[98,84,'浅表 SE'],[20,194,'每个折点示意一次改向，BSE 返回自由表面']]),
    panel('B · Ga⁺ 离子束 FIB', [slab,surface,ion,
      ['M170 116l2 14-7 11 3 12-9 12','ion'],
      ['M172 130l9 9 17-7 13-16 22-24','instrument',true],
      ['M181 139l9 15-5 15m13-37l14 6 10 13m-57-10l-22 9-14-5m14 5-9 14','instrument fine'],
      ['M157 163h4v4h-4Z','ion-dot']
    ], [[22,76,'入射 Ga⁺'],[237,85,'靶原子逸出'],[95,169,'Ga 终止'],[20,194,'橙线 · 入射离子　细线 · 靶原子反冲级联']])
  ]},
  energy: {title:'入射能量与作用区域', description:'同一假想材料中的趋势。电子和 Ga⁺ 具有不同的相互作用机制，四幅图不能用来读取定量深度或横向比值。', panels:[
    interaction('A · SEM 较低入射能','sem',22,24), interaction('B · SEM 较高入射能','sem',63,45),
    interaction('C · Ga⁺ 较低入射能','ion',17,12), interaction('D · Ga⁺ 较高入射能','ion',33,26)
  ]},
  current: {title:'束流档与加工边界', description:'两个假设束流档的相对剂量剖面。灰线标同一假设加工阈值，橙色横条连接左右交点。示意不赋予电流与宽度固定对应关系。', panels:[
    doseBoundary('A · 低电流档 · 窄束示例', 23, 74),
    doseBoundary('B · 高电流档 · 宽束示例', 47, 85)
  ]},
  signals: {title:'SE、BSE 和 SI 的来源', description:'SE 和 BSE 都是电子，来源不同。SI 是离子轰击后被溅射且带电的粒子。颜色与轨迹和标注同时编码。', panels:[
    panel('三类信号的生成位置', [slab,surface,
      ['M118 37V115l-4 -7m4 7l4 -7','sem'], ['M244 37V115l-4 -7m4 7l4 -7','ion'],
      ['M118 117l9 22 27 -10 25 -47','bse'], ['M118 114L85 85l3 8m-3 -8l8 2','se'],
      ['M244 114l33 -28l-3 8m3 -8l-8 2','ion'],
    ], [[53,75,'SE'],[151,76,'BSE'],[278,81,'SI'],[21,194,'两处束斑仅为比较，未表示同步采集']])
  ]},
  detectors: {title:'探测器位置与信号收集路径', description:'按 CX/UX 规格书分类与西湖 UX 配置读图。位置只分柱内、镜筒内和样品腔等层级。ABS/CBS 仅标西湖 UX 的可伸缩探测器，未推定安装角或本机位置。', panels:[
    panel('探测区域 · 非工程装配图', [
      ['M121 36H214V134H121Z','column-body'],
      ['M27 141H330V184H27Z','column-body'], ['M136 172H198V179H136Z','material'],
      ['M143 54H159M177 54H193M143 77H159M177 77H193','bse'],
      ['M143 116H159M177 116H193','se'], ['M167 41V170','sem'],
      ['M42 152H72V165H42Z M253 151H285V165H253Z','column-body'],
      ['M201 162H232','bse'], ['M72 158H102M193 54H220M193 77H220M193 116H220','guide-line']
    ], [[223,59,'MD · 柱内'],[223,82,'ICD · 柱内'],[223,121,'TLD · 镜筒内'],
      [18,199,'ETD / ICE：腔内'],[180,199,'ABS/CBS：西湖 UX 实机']])
  ]},
  lensModes: {title:'Field-Free 与 Immersion', description:'两图比较物镜场是否有意延伸进入样品空间。本图省略磁路和线圈，不能用于判断某个 SEM 模式能否结合特定夹具或探测器。', panels:[
    panel('A · Field-Free 概念', [slab,['M93 44H157V75H93Z M203 44H267V75H203Z','column-body'],
      ['M180 45V113','sem'],['M150 65q30 28 60 0M150 57q30 27 60 0','bse fine']
    ], [[20,195,'样品附近物镜场相对较弱']]),
    panel('B · Immersion 概念', [slab,['M93 44H157V75H93Z M203 44H267V75H203Z','column-body'],
      ['M180 45V113','sem'],['M150 65q30 61 60 0M144 68q36 83 72 0M134 70q46 114 92 0','bse fine']
    ], [[20,195,'物镜磁场延伸至样品附近']])
  ]},
  aperture: {title:'光阑、透镜与样品面束斑', description:'光阑限制通过束流的角分布，透镜改变会聚。真实束斑还受源尺寸、像差、散焦与选档校正影响。', panels:[
    panel('离子光学柱的简化纵截面', [slab,
      ['M156 45H184L170 58Z','source-tip'], ['M97 73H153M187 73H243','instrument'],
      ['M104 92Q136 104 153 92M187 92Q218 104 236 92','instrument'],
      ['M170 58L153 74 149 91 170 115M170 58L187 74 191 91 170 115','ion'],
      ['M136 111H164M176 111H210','guide-line']
    ], [[23,49,'源尺寸'],[249,77,'光阑 Aperture'],[247,97,'透镜 Lens'],[22,195,'样品面探针尺寸由多种贡献共同决定']])
  ]},
  spots: {title:'四种束斑状态', description:'同一参考坐标的横截面。失焦、像散和中心偏移需要分别诊断，真实探针可同时存在多种误差。', panels:[
    beamShape('A · Ideal focus',16,16,0,'圆对称、居中的参考轮廓'),
    beamShape('B · Defocus',36,36,0,'示意截面扩大'),
    beamShape('C · Astigmatism',42,17,0,'在所选焦面两个方向宽度不同'),
    beamShape('D · Beam offset',17,17,44,'中心离开原坐标，形状可不变')
  ]},
  eucentric: {title:'共心与离共心倾斜', description:'同一个倾转轴，两种样品高度。离轴 ROI 在倾斜前后发生位移。图示忽略成像透视及复合台补偿。', panels:[
    panel('A · ROI 在倾转轴', [
      ['M72 112H288M77 160L283 65','instrument'], ['M177 47V174','sem'],
      ['M171 106H183V118H171Z','coincidence']
    ], [[215,68,'倾斜后表面'],[201,131,'ROI 与旋转轴'],[21,194,'两条表面交于同一 ROI']]),
    panel('B · ROI 高于倾转轴', [
      ['M72 81H288M65 130L261 39','instrument'], ['M177 47V174','sem'],
      ['M171 106H183V118H171Z','coincidence'], ['M177 81Q169 80 164 84','ion'],
      ['M173 77H181V85H173Z M160 80H168V88H160Z','ion-dot']
    ], [[205,105,'倾转轴'],[20,194,'橙色：倾转前后 ROI 位置']])
  ]},
  defects: {title:'四种薄片状态', description:'帘幕表示局部表面条纹，锥度是整体厚度梯度，再沉积是去除材料回到侧壁。它们可以同时出现。', panels:[
    lamella('A · 理想平行壁','V166H106',[],'同深度范围内厚度近似一致'),
    lamella('B · Curtaining','V166H106', [['M123 97V166M147 97V166M169 97V166M191 97V166M212 97V166','bse']],'沿加工方向形成条纹'),
    lamella('C · Taper','L255 166H84',[['M259 140l-10 20','ion']],'上下厚度系统性不同'),
    lamella('D · Redeposition','V166H106',[['M235 114Q251 124 245 147Q250 158 234 166Z','damage-fill']],'溅射物在邻近侧壁重新沉积')
  ]},
  curtains: {title:'异质材料的帘幕形成', description:'相界、结构或地形造成局部去除速率差。长条起伏在束流扫描方向后方延伸，保护层和策略调整只在特定条件下减弱差异。', panels:[
    panel('同等曝光下的差异去除', [
      ['M35 96H324V171H35Z','material'],['M35 84H324V95H35Z','cap-material'],
      ['M108 97H154V171H108Z M223 97H257V171H223Z','damage-fill'],
      ['M43 147H102L117 132H144L157 147H218L230 134H250L267 147H318','surface'],
      ['M132 41V82l-4 -7m4 7l4 -7M239 41V82l-4 -7m4 7l4 -7','ion']
    ], [[20,61,'Ga⁺ 入射'],[21,195,'橙色相：此例设定去除较慢']])
  ]},
  patterns: {title:'Rectangle、RCS 与 CCS', description:'概念图抽离了厂商软件的精确实现。箭头和平台表示访问顺序与深度分布差异，具体模式依据 Application File 和软件版本。', panels:[
    scan('A · Rectangle',['M48 88H304', 'M304 112H48', 'M48 136H304'],'目标矩形内部进行重复去除','M38 154H321'),
    scan('B · RCS',['M55 87H118V106H180V126H246V147H300'],'示意开槽，形成可观察的新截面','M304 65V164'),
    scan('C · CCS',['M61 88H281', 'M102 112H281', 'M145 137H281'],'示意逐行靠近待清理边界','M300 65V164')
  ]},
  oppositeCcs: {title:'薄片两侧的 CCS 扫描方向', description:'图纸只规定相对方向。将保护层和待清理边界映射到当前视图，再依据当地 SOP 对照 UI。西湖附表列出同一案例两面的相反方向。', panels:[
    panel('保留薄片，分别从两侧开槽', [
      ['M27 105l77-42h227l-76 42Z','thermal-top'],
      ['M27 105h228v53H27Z','thermal-front'], ['M255 105l76-42v51l-76 44Z','thermal-side'],
      ['M49 103l63-34h55l-63 34Z M174 103l63-34h70l-63 34Z','tem-trench'],
      ['M112 104l63-35h58l-64 35Z','thermal-top'],
      ['M111 99l65-36h52l-63 36Z M111 99h54v5h-54Z','cap-material'],
      ['M145 85l39-21h14l-39 20Z','electron-cloud'],
      ['M74 102l44-19','ion',true], ['M228 101l-30-16','ion',true],
      ['M167 104v54m60-87v33','guide-line'],
    ], [[16,181,'A 面向保留面推进'],[195,181,'B 面使用反向前沿'],[20,200,'青蓝区域 · ROI　浅棕 · 保护层　深灰 · 两侧槽底']])
  ]},
  tem: {title:'从定位、转移到两面减薄与清理', description:'阶段间逐次复核 ROI、截面厚度和两面损伤。尺寸为工艺示意，不表示设备接受范围。', panels:[
    lamella('A · 粗减薄','L246 166H94',[['M42 107H93l-7 -4m7 4l-7 4','ion']],'保留足够几何余量与机械支撑'),
    panel('B · 中间与精减薄', [
      ['M143 83H218V96H143Z','cap-material'],['M143 96H218L224 168H137Z','material'],
      ['M133 102V168M228 102V168','guide-line'],['M85 122H128l-7 -4m7 4l-7 4M275 122H233l7 -4m-7 4l7 4','ion']
    ], [[20,195,'交替复核两面、ROI 和厚度']]),
    panel('C · 低能表面清理', [
      ['M154 83H205V96H154Z','cap-material'],['M154 96H205V169H154Z','material'],
      ['M145 96H154V169H145Z M205 96H214V169H205Z','damage-fill'],
      ['M93 110L142 127l-6 -6m6 6l-8 1M267 108L218 127l6 -6m-6 6l8 1','ion']
    ], [[19,195,'减轻表面损伤，持续关注几何变化']])
  ]}
}
