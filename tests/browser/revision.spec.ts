import { test, expect } from '@playwright/test'
import { blank, encodeCsv } from '../../docs/.vitepress/theme/lib/notebook'
import { readFile } from 'node:fs/promises'

test('current, quick table, detached comparison and whole recipe', async ({
  page,
}) => {
  await page.goto('./operations/tem')
  const current = page.getByRole('region', { name: '当前操作参数' })
  const heat = page.getByRole('region', { name: '分段加工' }),
    quick = page
      .locator('details')
      .filter({ has: page.locator('summary', { hasText: /^当前条件速查$/ }) })
      .first()
  await current.getByLabel('电流 (pA)', { exact: true }).fill('210')
  await expect(heat.getByLabel('电流 (pA)', { exact: true })).toHaveValue('210')
  await expect(quick.locator('tr.selected')).toContainText('2.1')
  await heat.getByRole('button', { name: '共享操作参数 · 解除联动' }).click()
  await current.getByLabel('电流 (pA)', { exact: true }).fill('120')
  await expect(heat.getByLabel('电流 (pA)', { exact: true })).toHaveValue('210')
  await heat.getByRole('button', { name: '独立算例 · 恢复联动' }).click()
  await current.getByLabel('单次加工 (s)').fill('12')
  await current.getByLabel('新配方名称').fill('片 A 的精减薄')
  await current.getByRole('button', { name: '保存当前整套参数' }).click()
  await current.getByRole('button', { name: '恢复教学起点' }).click()
  await current
    .getByRole('combobox', { name: '个人配方', exact: true })
    .selectOption({ label: '片 A 的精减薄' })
  await current.getByRole('button', { name: '应用整套配方' }).click()
  for (const [name, value] of [
    ['电压 (kV)', '30'],
    ['电流 (pA)', '120'],
    ['材料', 'Si'],
    ['单次加工 (s)', '12'],
  ])
    await expect(current.getByLabel(name, { exact: true })).toHaveValue(value)
  await expect(heat.getByLabel('单段开束 (s)')).toHaveValue('12')
})
test('personal calibration and bulk import feed the Z table', async ({
  page,
}) => {
  await page.goto('./operations/milling')
  await page.getByRole('button', { name: '确认将实测 K 加入材料库' }).click()
  await expect(page.getByText('标定 K 已加入个人材料数据库')).toBeVisible()
  const db = page
    .locator('details')
    .filter({ has: page.locator('summary', { hasText: /^材料去除率数据库$/ }) })
    .first()
  const rows = ['晶片甲', '晶片乙'].map((material, i) => ({
    ...blank('材料倍率'),
    material,
    id: 'pit-' + i,
    name: material,
    source: '个人试坑',
    k: i ? '0.2' : '0.1',
    kRef: '0.3',
    status: '实测',
  }))
  await db.locator('input[type=file]').setInputFiles({
    name: 'pits.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(encodeCsv(rows)),
  })
  await db.getByRole('button', { name: '确认批量导入' }).click()
  await db.getByLabel('搜索材料 / 晶向 / 设备').fill('晶片')
  await db.getByLabel('统一参考 K').fill('0.3')
  await expect(
    db.getByRole('row').filter({ hasText: '晶片甲' }).locator('td').nth(2),
  ).toHaveText('15')
  await expect(
    db.getByRole('row').filter({ hasText: '晶片乙' }).locator('td').nth(2),
  ).toHaveText('7.5')
})
test('physical design exports round trip in the browser', async ({ page }) => {
  await page.goto('./operations/mechanics#ptp')
  const work = page.getByRole('region', { name: '物理路径设计' }).last()
  for (const format of ['csv', 'json', 'svg', 'mask', 'bmp', 'str']) {
    await work.getByLabel('文件格式').selectOption(format)
    const next = page.waitForEvent('download')
    await work.getByRole('button', { name: '校验并导出文件' }).click()
    const file = await next
    await work.locator('input[type=file]').setInputFiles({
      name: file.suggestedFilename(),
      mimeType: 'application/octet-stream',
      buffer: await readFile((await file.path())!),
    })
    await expect(work.getByRole('status').last()).toContainText('回读')
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBeTruthy()
})

test('changing a material calibration condition invalidates the adopted K', async ({
  page,
}) => {
  await page.goto('./operations/milling')
  const head = page.getByRole('region', { name: '当前操作参数' })
  const lab = page.getByRole('region', { name: '材料倍率' }).first()
  const input = lab.getByLabel('材料 K (µm³/nC)', { exact: true })
  await head.getByText('样品条件、几何与扫描参数').click()
  for (const [label, value] of [
    ['设备', 'Helios 5 CX'],
    ['电压 (kV)', '5'],
    ['晶向', '111'],
  ]) {
    await lab
      .getByRole('row')
      .filter({ hasText: 'Diamond' })
      .getByRole('button', { name: '选用' })
      .click()
    await lab.getByRole('button', { name: '确认采用此 K' }).click()
    await expect(input).toHaveValue('0.054')
    await head.getByLabel(label, { exact: true }).fill(value)
    await expect(input).toHaveValue('')
  }
})
