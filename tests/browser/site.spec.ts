import { test, expect, type Locator } from '@playwright/test'

const roots = {
  voltage: './modules/01-fundamentals#voltage-current',
  interaction: './modules/02-imaging#interaction-volume',
  bias: './modules/02-imaging#detector-bias',
  deceleration: './modules/02-imaging#beam-deceleration',
  profile: './modules/03-optics#beam-profile',
  defocus: './modules/03-optics#defocus',
  geometry: './modules/04-geometry#coincidence',
  dwell: './modules/05-milling#dwell-time',
  overlap: './modules/05-milling#overlap',
  overtilt: './modules/06-artifacts#overtilt',
  damage: './modules/08-mechanics#damage-fraction',
} as const

type GraphicAttribute =
  | 'r'
  | 'd'
  | 'width'
  | 'cx'
  | 'cy'
  | 'transform'
  | 'points'
async function changeGraphic(
  lab: Locator,
  input: number,
  value: string,
  selector: string,
  attribute: GraphicAttribute,
) {
  const geometry = lab.locator(selector).first()
  const initial = await geometry.getAttribute(attribute)
  expect(initial).not.toBeNull()
  await lab.locator('input[type=range]').nth(input).fill(value)
  await expect(geometry).not.toHaveAttribute(attribute, initial!)
}

test('learning route, navigation, local search and tools compatibility', async ({
  page,
}, info) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('./')
  await expect(page.locator('h1')).toContainText('理解微纳加工')
  if (info.project.name === 'mobile')
    await page.getByRole('button', { name: '章节导航' }).click()
  await page
    .locator('.VPSidebar')
    .getByRole('link', { name: '02 · 成像与探测器', exact: true })
    .click()
  await expect(page.locator('h1')).toHaveText('成像与探测器')
  await expect(
    page.getByText('探测器所在的位置决定它接收哪些方向、能量和种类的信号。', { exact: true }),
  ).toBeVisible()
  await expect(page.locator('[data-lab]')).toHaveCount(3)
  await page.getByRole('button', { name: '搜索知识库' }).click()
  await page.locator('#localsearch-input').fill('驻留')
  await expect(page.locator('.VPLocalSearchBox .result').first()).toBeVisible()
  await page.goto('./labs#dualbeam-geometry')
  await expect(page.locator('#dualbeam-geometry')).toBeVisible()
  await expect(page.locator('[data-lab]')).toHaveCount(11)
  await expect(page.locator('[data-lab="geometry"]')).toBeHidden()
  await page
    .locator('details')
    .filter({ has: page.locator('[data-lab="geometry"]') })
    .locator('summary')
    .click()
  await expect(page.locator('[data-lab="geometry"] svg').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('beam and signal SVGs change the physical encodings', async ({ page }) => {
  await page.goto(roots.voltage)
  let lab = page.locator('[data-lab="voltage"]')
  await expect(lab.locator('output')).toContainText('30,000 eV')
  await changeGraphic(lab, 0, '5', '[data-graphic="energy"]', 'width')
  const energy = await lab
    .locator('[data-graphic="energy"]')
    .getAttribute('width')
  const flux = await lab.locator('[data-graphic="flux"]').getAttribute('width')
  await lab.getByRole('button', { name: '10 nA', exact: true }).click()
  await expect(lab.locator('[data-graphic="flux"]')).not.toHaveAttribute(
    'width',
    flux!,
  )
  await expect(lab.locator('[data-graphic="energy"]')).toHaveAttribute(
    'width',
    energy!,
  )
  await page.goto(roots.interaction)
  lab = page.locator('[data-lab="interaction"]')
  await changeGraphic(lab, 0, '30', '[data-graphic="interaction"]', 'transform')

  await page.getByText('通用栅极静电算例', { exact: true }).click()
  lab = page.locator('[data-lab="bias"]')
  await changeGraphic(lab, 0, '-100', '[data-graphic="se-path"]', 'd')
  await expect(lab.locator('output')).toContainText('抑制部分低能 SE')
  await changeGraphic(lab, 0, '0', '[data-graphic="se-path"]', 'd')

  lab = page.locator('[data-lab="deceleration"]')
  await expect(lab.locator('output')).toContainText('3,000 eV')
  await changeGraphic(
    lab,
    1,
    '-6000',
    'svg:last-child [data-graphic="landing"]',
    'd',
  )
  await expect(lab.locator('output')).toContainText('不能按此模型到达样品')
})

test('beam plots respond to shape, time, current and width', async ({
  page,
}) => {
  await page.goto(roots.profile)
  let lab = page.locator('[data-lab="profile"]')
  await changeGraphic(lab, 0, '0.4', '[data-curve="总分布"]', 'd')
  await changeGraphic(lab, 1, '40', '[data-curve="宽尾"]', 'd')
  await changeGraphic(lab, 2, '10', '[data-graphic="dose-boundary"]', 'width')
  const minCurveY = await lab
    .locator('[data-curve="累计剂量"]')
    .evaluate((el: SVGPathElement) => el.getBBox().y)
  expect(minCurveY).toBeGreaterThanOrEqual(49.9)

  lab = page.locator('[data-lab="defocus"]')
  await changeGraphic(lab, 0, '220', '[data-curve="当前样品面"]', 'd')
  await changeGraphic(lab, 1, '20', '[data-curve="当前样品面"]', 'd')
  await expect(lab.locator('output')).toContainText('0.087535 pA/nm²')
  await changeGraphic(lab, 1, '40', '[data-graphic="sample-width"]', 'd')
  await lab.locator('input').nth(2).fill('-1')
  await expect(
    lab.locator('[data-graphic="focus-state"]').locator('..'),
  ).toContainText('焦点在上')
})

test('stage angles, height and damage saturation are depicted in SVG', async ({
  page,
}) => {
  await page.goto(roots.geometry)
  let lab = page.locator('[data-lab="geometry"]')
  await lab.getByRole('button', { name: '52° 几何' }).click()
  await expect(lab.locator('[data-graphic="stage"]')).toHaveAttribute(
    'transform',
    'rotate(-52,177,215)',
  )
  await expect(lab.locator('[data-graphic="fib-angle"]')).toHaveCount(0)
  await expect(lab.locator('output')).toContainText('FIB 入射角 0°')
  await lab.locator('input').fill('90')
  await expect(lab.locator('output')).toContainText('FIB 入射角 38°')

  await page.goto(roots.overtilt)
  lab = page.locator('[data-lab="overtilt"]')
  await changeGraphic(lab, 0, '20', '[data-graphic="initial-wall"]', 'points')
  await changeGraphic(lab, 1, '5', '[data-graphic="initial-wall"]', 'points')
  await changeGraphic(
    lab,
    2,
    '5',
    '[data-graphic="compensated-wall"]',
    'points',
  )
  await expect(lab.locator('output')).toContainText('理想补偿')
  await lab.locator('input').nth(2).fill('10')
  await expect(lab.locator('output')).toContainText('过度补偿')
  const points = (await lab
    .locator('[data-graphic="compensated-wall"]')
    .getAttribute('points'))!
    .split(' ')
    .map((pair) => Number(pair.split(',')[0]))
  expect(points[2]).toBeGreaterThan(points[3])

  await page.goto(roots.damage)
  lab = page.locator('[data-lab="damage"]')
  await expect(lab.locator('output')).toContainText('损伤面积 36%')
  await changeGraphic(lab, 0, '100', '[data-graphic="damage-core"]', 'r')
  await lab.locator('input').nth(1).fill('50')
  await expect(lab.locator('[data-graphic="damage-core"]')).toHaveAttribute(
    'r',
    '0',
  )
  await expect(lab.locator('output')).toContainText('损伤面积 100%')
})

test('dwell sequence and independent overlap axes remain legible at boundary values', async ({
  page,
}) => {
  await page.goto(roots.dwell)
  let lab = page.locator('[data-lab="dwell"]')
  await changeGraphic(lab, 1, '8', '[data-graphic="dwell-time"]', 'r')
  await expect(lab.locator('[data-graphic="dwell-flux"]')).toHaveCount(5)
  await lab.locator('input').nth(0).fill('100')
  await expect(lab.locator('[data-graphic="dwell-flux"]')).toHaveCount(8)
  await lab.locator('input').nth(2).fill('20')
  await expect(lab.locator('[data-graphic="dwell-pass"]')).toHaveCount(20)
  await changeGraphic(lab, 3, '32', '[data-graphic="dwell-point"]', 'cy')

  lab = page.locator('[data-lab="overlap"]')
  await changeGraphic(lab, 1, '0', '[data-graphic="overlap-spot"]', 'cx')
  await changeGraphic(lab, 2, '0', '[data-graphic="overlap-spot"]', 'cy')
  await expect(lab.locator('output')).toContainText('pₓ 20 nm · pᵧ 20 nm')
  for (const circle of await lab
    .locator('[data-graphic="overlap-spot"]')
    .all()) {
    const extents = await circle.evaluate((el: SVGCircleElement) => {
      const { x, y, width, height } = el.getBBox()
      return x >= 0 && y >= 0 && x + width <= 360 && y + height <= 268
    })
    expect(extents).toBe(true)
  }
  await lab.getByRole('checkbox').check()
  await expect(lab.locator('output')).toContainText('4 µs / 点')
})

test('all chapter figures, MathJax, CSS dark theme and viewport bounds', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  )
  const routes = [
    ...new Set(Object.values(roots).map((uri) => uri.split('#')[0])),
    './modules/07-tem',
  ]
  let figures = 0
  const seen = new Set()
  for (const uri of routes) {
    await page.goto(uri)
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.locator('mjx-container').first()).toBeVisible()
    const bounds = await page
      .locator('.scientific-svg')
      .evaluateAll((elements) =>
        elements.every((element) => {
          const { left, right, width } = element.getBoundingClientRect()
          return (
            width === 0 ||
            (left >= 0 &&
              right <= innerWidth &&
              width >= (element.closest('.lens-panels,.technical-panels') ? 175 : 215))
          )
        }),
      )
    expect(bounds).toBe(true)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true)
    figures += await page.locator('[data-plate],.knowledge-plate').count()
    for (const lab of await page.locator('[data-lab]').all())
      seen.add(await lab.getAttribute('data-lab'))
  }
  expect(figures).toBeGreaterThanOrEqual(15)
  expect(seen.size).toBe(11)
})
