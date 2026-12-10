import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('current, quick table, detached comparison and reset', async ({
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
  await expect(heat.getByLabel('单段开束 (s)')).toHaveValue('12')
  await current.getByRole('button', { name: '恢复教学起点' }).click()
  await expect(heat.getByLabel('单段开束 (s)')).toHaveValue('20')
  await expect(page.locator('.notebook')).toHaveCount(0)
})
test('physical calibration updates the temporary K with no saved data', async ({
  page,
}) => {
  await page.goto('./operations/milling')
  const pit = page.getByRole('region', { name: '测试坑标定' })
  await pit.getByLabel('电流 (pA)').fill('500')
  await pit.getByLabel('实际开束 (s)').fill('100')
  await pit.getByLabel('坑底面积 (µm²)').fill('10')
  await pit.getByLabel('平均深度 (µm)').fill('1.5')
  await pit.getByRole('button', { name: '将 K 用于本次计算' }).click()
  const table = page.getByRole('region', { name: '材料倍率' })
  await expect(
    table.getByLabel('材料 K (µm³/nC)', { exact: true }),
  ).toHaveValue('0.3')
  await expect(table.locator('dl')).toContainText('4.5 µm')
  expect(
    await page.evaluate(() =>
      localStorage.getItem('fib-operation-notebook-v1'),
    ),
  ).toBeNull()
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

test('detector selection changes paths while retaining a common hardware map', async ({
  page,
}) => {
  await page.goto('./modules/02-imaging#detector-modes')
  const lab = page.getByRole('region', { name: '双束探测器互动总览' })
  await expect(lab.locator('[data-detector]')).toHaveCount(9)
  const path = lab.locator('[data-signal-path]').first()
  const et = await path.getAttribute('d')
  await lab.getByLabel('入射束').selectOption('FIB')
  await lab
    .getByRole('combobox', { name: '探测器', exact: true })
    .selectOption('ICE')
  const se = await path.getAttribute('d')
  expect(et).not.toEqual(se)
  await lab.getByLabel('Detector Mode', { exact: true }).selectOption('SI')
  await expect(lab).toContainText('Converter 在 SI 模式负责转换')
  await expect(path).toHaveClass(/ion/)
  await expect(lab.getByLabel('Beam Deceleration')).toBeDisabled()
  await lab.getByLabel('入射束').selectOption('SEM')
  await lab
    .getByRole('combobox', { name: '探测器', exact: true })
    .selectOption('STEM 3+')
  const bf = await path.getAttribute('d')
  await lab.getByLabel('Detector Mode', { exact: true }).selectOption('HAADF')
  await expect(path).not.toHaveAttribute('d', bf!)
  const local = page.locator('.detector-mechanism')
  await local.getByRole('button', { name: 'TLD', exact: true }).click()
  await local.getByRole('button', { name: 'BSE', exact: true }).click()
  await expect(local).toContainText('Suction Tube −')
  await expect(local).toContainText('低能 SE 折返')
})
