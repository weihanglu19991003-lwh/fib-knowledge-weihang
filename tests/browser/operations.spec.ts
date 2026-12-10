import { test, expect } from '@playwright/test'

test('fine thinning compares equal charge and flags invalid thickness', async ({
  page,
}) => {
  await page.goto('./operations/tem#interval')
  const heat = page.getByRole('region', { name: '分段加工', exact: true })
  await expect(heat).toContainText('48 µJ')
  const curve = heat.locator('polyline').last()
  const before = await curve.getAttribute('points')
  await heat.getByRole('button', { name: '10 s / 段', exact: true }).click()
  await expect(curve).not.toHaveAttribute('points', before!)
  await expect(heat).toContainText('110 s')
  const wall = page.getByRole('region', { name: '补偿角反算' })
  await wall.getByLabel('A 面补偿').fill('10')
  await expect(wall.getByRole('status')).toContainText('不可行')
  await expect(wall.locator('svg')).toHaveCount(0)
})
test('same-page personal recipe survives reload, export and atomic restore', async ({
  page,
}) => {
  await page.goto('./operations/imaging')
  let note = page.locator('.notebook').first()
  await note.locator('summary').click()
  await note.getByLabel('配方名称', { exact: true }).fill('个人 ROI')
  await note.getByLabel('电流 (pA)', { exact: true }).fill('340')
  await note.getByRole('button', { name: '保存个人配方' }).click()
  await expect(note.getByRole('status')).toContainText('已保存')
  await page.reload()
  await note.locator('summary').click()
  await note.getByRole('button', { name: '个人 ROI' }).click()
  await expect(note.getByLabel('电流 (pA)', { exact: true })).toHaveValue('340')
  const download = page.waitForEvent('download')
  await note.getByRole('button', { name: '导出全部 CSV' }).click()
  const path = await (await download).path()
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await note.locator('summary').click()
  await note.locator('input[type=file]').setInputFiles({
    name: '恢复.csv',
    mimeType: 'text/csv',
    buffer: await (await import('node:fs/promises')).readFile(path!),
  })
  await note.getByRole('button', { name: '确认合并 1 条' }).click()
  await expect(note.getByRole('button', { name: '个人 ROI' })).toBeVisible()
  await note.locator('input[type=file]').setInputFiles({
    name: '坏.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(note.getByRole('status')).toContainText('版本')
  await expect(note.getByRole('button', { name: '个人 ROI' })).toBeVisible()
})
test('material multiplier can be revised and reused in a different chapter', async ({
  page,
}) => {
  await page.goto('./operations/milling#z-size')
  let lab = page.getByRole('region', { name: '材料倍率' }).first()
  await lab.getByLabel('实际材料').selectOption('Diamond')
  await lab.getByRole('button', { name: '载入个人 5× 假设' }).click()
  await lab.getByLabel('或输入个人 Z 倍率').fill('6')
  await lab.getByLabel('来源与条件').fill('晶片 A 的测试坑')
  await lab.getByRole('button', { name: '保存本材料参数' }).click()
  await page.goto('./operations/tem#fine-z')
  lab = page.getByRole('region', { name: '材料倍率' }).last()
  await lab.getByLabel('实际材料').selectOption('Diamond')
  await expect(lab.getByLabel('材料 K (µm³/nC)', { exact: true })).toHaveValue(
    '',
  )
  const mine = lab
    .getByRole('row')
    .filter({ hasText: '个人记录' })
    .filter({ hasText: 'Diamond' })
  await mine.getByRole('button', { name: '选用' }).click()
  await lab.getByRole('button', { name: '确认采用此 K' }).click()
  await expect(lab.locator('dl')).toContainText('30 µm')
  await expect(lab.getByLabel('来源与条件')).toHaveValue('晶片 A 的测试坑')
})
test('geometry, paths, local files and two-phase dose stay interactive', async ({
  page,
}) => {
  await page.goto('./operations/mechanics#ptp')
  const ptp = page
    .locator('.op-box')
    .filter({ hasText: '一体式杯形 PTP · 参数化设计' })
    .first()
  const path = ptp
    .getByRole('img', { name: '正视几何' })
    .locator('path')
    .first()
  const d = await path.getAttribute('d')
  await ptp.getByLabel('臂宽 (µm)').fill('2')
  await expect(path).not.toHaveAttribute('d', d!)
  await page.goto('./operations/programming#design')
  const active = page.locator('circle.scan-next')
  const cx = await active.getAttribute('cx')
  await page.getByRole('button', { name: '下一点' }).click()
  await expect(active).not.toHaveAttribute('cx', cx!)
  await page.getByText('Bitmap 通道与离线文件检查', { exact: true }).click()
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'test.str',
      mimeType: 'text/plain',
      buffer: Buffer.from('s16\n2\n1\n4 0 0'),
    })
  await expect(page.getByText('1 点 × 2 遍', { exact: false })).toBeVisible()
  await page.goto('./operations/interfaces')
  await page
    .getByLabel('束流与界面')
    .selectOption({ label: '垂直 · 沿深度分层' })
  await expect(
    page.getByText('沿深度先遇到上层', { exact: false }).first(),
  ).toBeVisible()
})
