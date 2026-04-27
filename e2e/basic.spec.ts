import { test, expect } from '@playwright/test';

// 基础测试 - 验证页面能打开
test('页面应该能正常打开', async ({ page }) => {
  // 直接访问 aiolife.top
  await page.goto('https://aiolife.top');
  
  // 等待页面加载
  await page.waitForLoadState('networkidle');
  
  // 截图
  await page.screenshot({ path: 'homepage.png' });
  
  // 验证页面标题或内容
  const title = await page.title();
  console.log('页面标题:', title);
  
  expect(title.length).toBeGreaterThan(0);
});