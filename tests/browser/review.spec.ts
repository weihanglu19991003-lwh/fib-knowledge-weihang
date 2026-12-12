import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'

test('SEM, ion snapshots and fine thinning keep distinct settings on client navigation', async ({
  page,
}) => {
  await page.goto('./operations/imaging')
  const beams = page.getByRole('region', { name: '成像剂量计算' })
  await expect(beams.last()).toContainText('待标定 K')
  await beams.first().getByLabel('束流 (pA)').fill('650')
  await beams
    .last()
    .getByRole('button', { name: /载入西湖/ })
    .click()
  await expect(beams.first().getByLabel('束流 (pA)')).toHaveValue('650')
  await expect(beams.last().getByLabel('束流 (pA)')).toHaveValue('41')
  await page.evaluate(() => {
    Object.assign(window, { duringNavigation: true })
    document
      .querySelector<HTMLAnchorElement>(
        '.VPNavBarMenu a[href*="operations/tem"]',
      )!
      .click()
  })
  const current = page.locator('.compact-operation')
  await expect(current).toContainText('当前减薄参数')
  expect(
    await page.evaluate(() => Reflect.get(window, 'duringNavigation')),
  ).toBe(true)
  await expect(current.getByLabel('电流 (pA)')).toHaveValue('80')
  await expect(current.getByLabel('电压 (kV)')).toHaveValue('30')
})

test('manual K preserves four quick tables, low energy presets reject 30 kV references', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./operations/tem#fine')
  const lab = page.getByRole('region', { name: '材料倍率' }).last()
  const current = page.locator('.compact-operation')
  await lab.getByLabel('材料 K (µm³/nC)').fill('0.15')
  await expect(page.locator('.quick')).toHaveCount(4)
  for (const q of await page.locator('.quick').all()) {
    await expect(q).toContainText('1.8×')
    await expect(q.locator('tr.selected')).toContainText('0.12')
  }
  await current.getByRole('button', { name: /2 kV/ }).click()
  await expect(current).toContainText('0.1 µs')
  await expect(current.getByLabel('电流 (pA)')).toHaveValue('44')
  await lab.getByLabel('参考材料案例').selectOption('ref-Si')
  await expect(lab.getByRole('button', { name: '用于本次计算' })).toBeDisabled()
  await expect(lab.getByLabel('材料 K (µm³/nC)')).toHaveValue('')
  await current.getByLabel('电压 (kV)').fill('-5')
  await expect(
    page.locator('.quick').first().locator('tr.selected td').first(),
  ).toHaveText('—')
  expect(errors).toEqual([])
})

test('detached trench edits and paired material examples stay local', async ({
  page,
}) => {
  await page.goto('./operations/tem#transfer')
  const steps = page
    .locator('section.op-box')
    .filter({ hasText: '选择制样阶段' })
    .first()
  await steps.getByLabel('选择制样阶段').selectOption({ index: 3 })
  await steps
    .getByRole('button', { name: /解除联动/ })
    .first()
    .click()
  await steps.getByRole('button', { name: /按案例计算/ }).click()
  await steps.getByLabel('束流 (pA)').fill('125')
  await expect(steps).toContainText('125 pA')
  await expect(
    page.locator('.compact-operation').getByLabel('电流 (pA)'),
  ).toHaveValue('80')
  await page.goto('./operations/interfaces')
  const wall = page.getByRole('img', { name: '统一剂量' })
  await expect(wall).toContainText('0.5 µm')
  await page.getByLabel('观察加工进度').fill('.5')
  await expect(wall).toContainText('0.25 µm')
  await page.getByLabel('目标去除深度').fill('5')
  await expect(wall).toHaveCount(0)
  await expect(page.getByText(/至少一相/)).toBeVisible()
})

test('task shortcuts, Chinese local search and detector modes reach the right lessons', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: '做薄片' }).click()
  await expect(page.locator('.intro a')).toHaveAttribute(
    'href',
    /operations\/tem#fine$/,
  )
  await page.getByRole('button', { name: '搜索知识库' }).click()
  for (const [term, anchor] of [
    ['去除率', '#calibration'],
    ['精减薄电流', '#fine'],
    ['过倾角', '#overtilt'],
    ['电流和分辨率', '#voltage-current'],
  ]) {
    await page.locator('#localsearch-input').fill(term)
    await expect(
      page.locator('.VPLocalSearchBox a[href$="' + anchor + '"]').first(),
    ).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await page.goto('./modules/02-imaging#detector-modes')
  const lab = page.locator('.detector-explorer')
  await lab.getByRole('button', { name: '看深槽底' }).click()
  await expect(lab.getByLabel('Detector Mode', { exact: true })).toHaveValue(
    'Down-hole Visibility',
  )
  await lab.locator('[data-detector=ETD]').press('Enter')
  await expect(lab.getByLabel('探测器', { exact: true })).toHaveValue('ETD')
  await expect(lab.locator('.task-hint')).toContainText('Field-Free')
})

test('resolution figures separate current, response width and brightness assumptions', async ({
  page,
}) => {
  await page.goto('./modules/01-fundamentals')
  const pair = page.locator('.pair-plate')
  await expect(pair).toContainText('A 双峰 · B 单峰')
  await pair.getByLabel('探针电流').fill('80')
  await expect(pair).toContainText('14.2%')
  await pair.getByLabel('细线中心距').fill('5')
  await expect(pair).toContainText('B 双峰')
  await page.goto('./modules/03-optics')
  const probe = page.locator('.probe-lab')
  await probe.getByRole('button', { name: /固定约化/ }).click()
  await probe.getByRole('button', { name: /15 kV/ }).click()
  await expect(probe).toContainText('1.29 nm')
  if ((page.viewportSize()?.width ?? 0) < 450) {
    await probe.getByRole('button', { name: '放大细节' }).click()
    expect(
      await probe
        .locator('.viewport')
        .evaluate((e) => e.scrollWidth > e.clientWidth),
    ).toBe(true)
    expect(
      await page
        .locator('main mjx-container[display=true]')
        .evaluateAll((nodes) =>
          nodes.every((e) => e.scrollWidth <= e.clientWidth + 1),
        ),
    ).toBe(true)
  }
})

test('pillar phase radius and exported dwell follow the physical design', async ({
  page,
}) => {
  await page.goto('./operations/mechanics#pillar')
  const band = page.locator('[data-band=phase]')
  const radius = await band.getAttribute('r')
  await page
    .getByRole('button', { name: '粗加工', exact: true })
    .first()
    .click()
  await expect(band).not.toHaveAttribute('r', radius!)
  await page
    .getByRole('button', { name: '精加工', exact: true })
    .first()
    .click()
  const w = page.locator('.design-work').first()
  await w.getByLabel('物理 Pitch').fill('60')
  await w.getByLabel('文件格式').selectOption('bmp')
  await expect(w).toContainText('5.675 nm')
  await w.getByLabel('路径驻留').fill('0.01')
  await expect(w).toContainText('低于 100 ns')
  await expect(w.getByRole('button', { name: '校验并导出文件' })).toBeDisabled()
  await w.getByLabel('文件格式').selectOption('str')
  await expect(w).toContainText('25 ns 时钟')
})

test('plot origin leaves space between the zero and first x tick', async ({
  page,
}) => {
  await page.goto('./labs')
  const panel = page
    .locator('details')
    .filter({ has: page.locator('[data-lab="profile"]') })
    .first()
  await panel.locator('summary').first().click()
  const plot = panel
    .locator('svg')
    .filter({ has: page.locator('text.tick') })
    .first()
  await expect(plot).toBeVisible()
  const [yZero, xFirst] = await plot
    .locator('text.tick')
    .evaluateAll((list) =>
      list.slice(0, 2).map((t) => t.getBoundingClientRect().toJSON()),
    )
  expect(xFirst.top).toBeGreaterThanOrEqual(yZero.bottom)
})

test('unlabelled bitmaps need the external dwell before reporting charge', async ({
  page,
}) => {
  await page.goto('./operations/mechanics#pillar')
  const box = page.locator('.design-work').first()
  await box.getByLabel('文件格式').selectOption('bmp')
  const next = page.waitForEvent('download')
  await box.getByRole('button', { name: '校验并导出文件' }).click()
  const download = await next
  expect(download.suggestedFilename()).toContain('max3000ns-80pA')
  await box.getByLabel('物理 Pitch').fill('60')
  await expect(box.locator('[role=status]').last()).not.toContainText(
    '回读 25600',
  )
  const file = await download.path()
  await page.goto('./operations/programming#design')
  await page.getByText('Bitmap 通道与离线文件检查', { exact: true }).click()
  const details = page
    .locator('details')
    .filter({ hasText: 'Bitmap 通道与离线文件检查' })
    .last()
  const status = details.getByRole('status')
  await details
    .locator('input[type=file]')
    .setInputFiles({
      name: 'unknown.bmp',
      mimeType: 'image/bmp',
      buffer: await readFile(file!),
    })
  await expect(status).toContainText('开束像素 224')
  await expect(status).not.toContainText('nC')
  await details.getByLabel('图形最大驻留').fill('3000')
  await expect(status).toContainText('累计 291 µs')
})
