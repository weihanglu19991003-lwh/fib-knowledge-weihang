import { test, expect } from '@playwright/test'

test('probe optimum, five curves and valid recovery follow optical inputs', async ({
  page,
}) => {
  await page.goto('./modules/03-optics#probe-model')
  const lab = page.locator('.probe-lab')
  await expect(lab).toContainText('7.34 mrad')
  await expect(lab.locator('[data-contribution]')).toHaveCount(5)
  const total = lab.locator('[data-contribution=total]')
  const path = await total.getAttribute('d')
  await lab.getByText('单独比较电流、亮度与会聚角').click()
  const source = lab.locator('.source-row output')
  await expect(source).toHaveText([
    '0.900 nm',
    '1.80 nm',
    '0.450 nm',
    '0.450 nm',
  ])
  await lab.getByLabel('探针电流').fill('80')
  await expect(source.first()).toHaveText('1.80 nm')
  await expect(total).not.toHaveAttribute('d', path!)
  await lab.getByLabel('柱电压').fill('')
  await expect(lab.getByRole('status')).toBeVisible()
  await expect(total).toHaveCount(0)
  await lab.getByLabel('柱电压').fill('5')
  await expect(total).toHaveCount(1)
})
test('equal-charge changes the cumulative plot while preserving the current density', async ({
  page,
}) => {
  await page.goto('./modules/01-fundamentals#voltage-current')
  const lab = page.locator('[data-beam=current]')
  const charge = lab.locator('[data-profile=cumulative]').last()
  const current = lab.locator('svg').last().locator('.ion.curve').first()
  const [before, instant] = await Promise.all([
    charge.getAttribute('d'),
    current.getAttribute('d'),
  ])
  await lab.getByRole('button', { name: '同总电荷' }).click()
  await expect(charge).not.toHaveAttribute('d', before!)
  await expect(current).toHaveAttribute('d', instant!)
  await expect(lab.getByText('总电荷 0.20 nC')).toHaveCount(2)
})
test('instrument option, unknown local configuration and incompatible lens have distinct readings', async ({
  page,
}) => {
  await page.goto('./modules/02-imaging#detector-modes')
  const lab = page.locator('.detector-explorer')
  await lab.getByLabel('探测器', { exact: true }).selectOption('ICE')
  await expect(lab).toContainText('UX 规格 · 标准配置')
  await lab.getByLabel('设备', { exact: true }).selectOption('CX')
  await expect(lab).toContainText('CX 规格 · 选配')
  await lab.getByLabel('SEM Mode', { exact: true }).selectOption('Immersion')
  await expect(lab).toContainText('切到 Field-Free')
  await expect(lab.locator('[data-signal-path]')).toHaveCount(0)
  await lab.getByLabel('探测器', { exact: true }).selectOption('EDS')
  await expect(lab.locator('[data-signal-path]')).toHaveClass(/xray-ray/)
  await lab.getByLabel('探测器', { exact: true }).selectOption('MD')
  await lab.getByRole('checkbox').first().check()
  await expect(lab.locator('[data-signal-path].se')).toHaveCount(1)
  await expect(lab.locator('[data-signal-path].bse')).toHaveCount(1)
  await expect(lab).toContainText('SE 与 BSE 混合收集')
})
