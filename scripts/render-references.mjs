import { readFile, writeFile } from 'node:fs/promises'
const source = new URL('../references/sources.json', import.meta.url)
const output = new URL('../docs/references.md', import.meta.url)
const entries = JSON.parse(await readFile(source, 'utf8'))
const ids = new Set()
const normalizedDois = new Set()
for (const entry of entries) {
  if (!/^[a-z][a-z0-9-]*$/.test(entry.id) || ids.has(entry.id)) throw Error('Invalid or duplicate source ID ' + entry.id)
  ids.add(entry.id)
  if (!(entry.privateSource ? entry.url === null : entry.url.startsWith('https://')) || !entry.scope || !entry.locator || !entry.state) throw Error('Incomplete evidence entry ' + entry.id)
  if (entry.doi) {
    const doi = entry.doi.toLowerCase()
    if (normalizedDois.has(doi)) throw Error('Duplicate DOI ' + doi)
    normalizedDois.add(doi)
  }
}

const groups = Map.groupBy(entries, entry => entry.category)
let page = '# 资料与证据等级\n\n每条记录指向原始机构或 DOI，并标明核验的是正文、摘要或书目。实验室 SOP 只描述当地条件。\n\n'
page += '## M1 · 本站模型与推导 {#m1}\n\n静电守恒、圆环面积、双束平面几何和 Gaussian 归一化均为教学模型。剂量网格忽略图形边缘，补偿图假定双侧对称，电子散射和收集路径为定性示意。图旁给出各自假设。\n'
for (const [heading, sources] of groups) {
  page += '\n## ' + heading + '\n'
  for (const entry of sources) {
    page += '\n### ' + entry.title.replace(/[{}\[\]]/g, '') + ' {#' + entry.id + '}\n\n'
    page += entry.author + ' · ' + (entry.year ?? '未标年份') + ' · ' + entry.version + ' · **' + entry.state + '**\n\n'
    page += '- **读到的位置**　' + entry.locator + '。查阅于 ' + entry.accessed + '。\n'
    page += '- **支持范围**　' + entry.supports + ' ' + entry.scope + '\n'
    page += '- **阅读指导**　' + entry.reading + '\n'
    if (entry.privateSource) page += '- 授权资料。公开目录仅列书目与核读位置。\n'
    else page += '- [原始资源](<' + entry.url + '>)' + (entry.doi ? ' · DOI ' + entry.doi : '') + '\n'
  }
}
page += '\n## 特殊材料与未读资料\n\n特殊材料先读厂商应用资料中的材料权衡，再按材料、离子种类和温度寻找原始案例。目标机的软件版本、绝对探测器位置、部分论文正文与独立实验标定仍待补齐。访问失败和仅核对书目的资料保留在研究队列。\n'

if (process.argv.includes('--check')) {
  if (await readFile(output, 'utf8') !== page) throw Error('Run node scripts/render-references.mjs to update the public catalogue.')
} else {
  await writeFile(output, page)
}
