import { test, expect } from '@playwright/test'
test('home, module navigation, mobile sidebar, theme and search', async ({page}, info) => {
  const errors: string[]=[]; page.on('pageerror',e=>errors.push(e.message))
  await page.goto('./'); await expect(page.locator('h1')).toContainText('理解微纳加工')
  if(info.project.name==='mobile') await page.getByRole('button',{name:'章节导航'}).click()
  await page.locator('.VPSidebar').getByRole('link',{name:'02 · 成像与探测器',exact:true}).click()
  await expect(page.locator('h1')).toHaveText('成像与探测器')
  await page.goto('./labs', {waitUntil:'networkidle'});
  await page.getByRole('button',{name:'搜索知识库'}).click();
  await expect(page.locator('.VPLocalSearchBox')).toBeVisible()
  await page.locator('#localsearch-input').fill('驻留')
  await expect(page.locator('.VPLocalSearchBox .result').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await page.evaluate(()=>{localStorage.setItem('vitepress-theme-appearance','dark')}); await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  expect(errors).toEqual([])
})
test('all eleven controls update results and SVG, known numerical values and no overflow', async ({page}) => {
  await page.goto('./labs', {waitUntil:'networkidle'})
  await expect(page.locator('[data-lab]')).toHaveCount(11)
  await expect(page.locator('[data-lab="voltage"] output')).toContainText('30,000 eV')
  await expect(page.locator('[data-lab="deceleration"] output')).toContainText('3,000 eV')
  await expect(page.locator('[data-lab="damage"] output')).toContainText('36%')
  for(const lab of await page.locator('[data-lab]').all()) {
    const output=lab.locator('output'); const before=await output.innerText()
    const input=lab.locator('input').first(); const current=Number(await input.inputValue()); const step=Number(await input.getAttribute('step'))
    await input.fill(String(current >= Number(await input.getAttribute('max')) ? current-step : current+step)); await input.dispatchEvent('input')
    await expect(output).not.toHaveText(before)
    expect(await lab.locator('svg').getAttribute('aria-label')).toContain(await output.innerText())
  }
  await expect(page.locator('mjx-container').first()).toBeVisible()
  const overflow = await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1)
  expect(overflow).toBe(false)
})
test('signed cutoff and overcompensation render as warnings, not plausible operating outputs', async ({page}) => {
  await page.goto('./labs', {waitUntil:'networkidle'})
  const dec=page.locator('[data-lab="deceleration"]'); await dec.locator('input').nth(1).fill('-6000')
  await expect(dec.locator('output')).toContainText('不能按此模型到达样品')
  const over=page.locator('[data-lab="overtilt"]'); await over.locator('input').nth(2).fill('3')
  await expect(over.locator('output')).toContainText('过度补偿')
  await over.locator('input').nth(2).fill('2'); await expect(over.locator('output')).toContainText('理想补偿')
})
