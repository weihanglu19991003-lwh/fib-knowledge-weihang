import { blank, type Entry } from './notebook'
import { conditionKeys, type Param } from './context'
export const materialStage = '材料倍率'
export const materialColumns = [
  'material',
  'state',
  'orientation',
  'incidence',
  'device',
  'voltage',
  'current',
  'pattern',
  'direction',
  'app',
  'k',
  'kRef',
  'multiplier',
  'source',
  'measuredOn',
  'updated',
  'status',
  'note',
] as const
function reference(
  name: string,
  k: string,
  source: string,
  extra: Partial<Entry> = {},
): Entry {
  return {
    ...blank(materialStage),
    id: 'ref-' + name,
    name,
    material: name,
    k,
    kRef: '0.27',
    multiplier: String(0.27 / Number(k)),
    source,
    updated: '2026-12-10',
    status: '公开文献图读估算',
    ...extra,
  }
}
export const referenceMaterials = [
  reference('Si', '0.27', 'Helios 5 手册 Ch.7，Table 7-6', {
    voltage: '30',
    status: '厂商参考',
  }),
  reference('Diamond', '0.054', '基于参考 K=0.27 的 5× 反算', {
    status: '个人待验证经验',
  }),
  ...[
    ['Si₃N₄', '0.24'],
    ['TiN', '0.15'],
    ['BMG', '0.60'],
  ].map(([m, k]) =>
    reference(
      m,
      k,
      'NPL 图 21，2 nC/µm²，直径 3 µm 圆坑；深度图读约 ' +
        (2 * Number(k)).toFixed(2) +
        ' µm。电压、晶向未报告。',
      { id: 'ref-npl2-' + m, pattern: '圆坑' },
    ),
  ),
  ...[
    ['30', '90', '0.1'],
    ['5', '21', '0.5'],
  ].map(([voltage, current, k]) =>
    reference(
      '钝化铜截面',
      k,
      'She 等实验方法，DOI 10.1038/s41467-026-72231-z。作者报告的 volume per dose 软件设定，未独立标定。',
      {
        id: 'ref-cu-' + voltage,
        device: 'Helios 5 CX',
        voltage,
        current,
        status: '论文工艺设定',
      },
    ),
  ),
  ...[
    ['Si₃N₄', '0.30'],
    ['TiN', '0.16'],
    ['BMG', '0.61'],
  ].map(([m, k]) =>
    reference(m, k, 'NPL 图 21，4 nC/µm²，3 µm 圆坑；图注未给电压', {
      pattern: '圆坑',
    }),
  ),
]
export function differences(row: Entry, p: Record<Param, string>) {
  return conditionKeys.filter(
    (k) =>
      !row[k]?.trim() ||
      !p[k]?.trim() ||
      (['voltage', 'current', 'incidence'].includes(k)
        ? Number(row[k]) !== Number(p[k])
        : row[k].trim() !== p[k].trim()),
  )
}
export function materialRow(row: Entry) {
  if (
    !row.material.trim() ||
    !row.source.trim() ||
    !(Number(row.k) > 0 && Number.isFinite(Number(row.k))) ||
    !(Number(row.kRef) > 0 && Number.isFinite(Number(row.kRef)))
  )
    throw Error('请填写材料、正的 K / 参考 K 及来源')
  return {
    ...row,
    name: row.name || row.material,
    stage: materialStage,
    multiplier: String(Number(row.kRef) / Number(row.k)),
    updated: row.updated || new Date().toISOString(),
  }
}
export function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
