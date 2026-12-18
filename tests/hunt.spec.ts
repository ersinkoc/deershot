import {test,expect} from '@playwright/test'

test('range, hit, reload, switch and pause',async({page})=>{
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.text().includes('Shader Error')) errors.push(m.text())})
  await page.goto('/')
  for(const [width,height] of [[1366,768],[640,480],[960,540]]) {
    await page.setViewportSize({width,height})
    const button=page.getByRole('button',{name:'Begin hunt'})
    await expect(button).toBeInViewport()
    const bounds=await button.boundingBox()
    const guide=await page.locator('footer').boundingBox()
    if(!guide||!bounds) throw Error('Missing controls')
    expect(bounds.y+bounds.height).toBeLessThan(guide.y)
  }
  await page.getByRole('button').click()
  await expect(page.locator('#clock')).toBeVisible()
  await page.mouse.down({button:'right'})
  await expect(page.locator('#range')).toHaveText('4× / 9 m')
  await page.mouse.down()
  await page.mouse.up()
  await page.mouse.up({button:'right'})
  await expect(page.locator('#score')).toContainText('1 / 3')
  await expect(page.locator('#gear')).toContainText('4 / 5')
  await page.keyboard.press('r')
  await expect(page.locator('#gear')).toContainText('Reloading')
  await expect(page.locator('#gear')).toContainText('5 / 5')
  await page.keyboard.press('2')
  await expect(page.locator('#gear')).toContainText('Twin')
  for(const left of [1,0]) {
    await expect(page.locator('#gear')).not.toContainText('Cycling')
    await page.mouse.click(480,270)
    await expect(page.locator('#gear')).toContainText(left?'1 / 2':'R · Reload')
    if(left) await expect(page.locator('#message')).toHaveText('Miss')
  }
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button')).toHaveText('Resume hunt')
  expect(errors).toEqual([])
})
