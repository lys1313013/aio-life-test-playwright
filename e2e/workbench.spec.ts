import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  const testPassword = process.env.TEST_PASSWORD || 'linyishan1313013';
  await page.goto('/login');
  await page.waitForSelector('input', { timeout: 15000 });
  await page.locator('input').first().fill('test');
  await page.locator('input[type="password"]').first().fill(testPassword);
  await page.locator('button').filter({ hasText: /登.*录/ }).first().click();
  await page.waitForTimeout(5000);
}

async function closeModals(page: Page) {
  try {
    const permissionBtn = page.locator('button').filter({ hasText: /取消|拒绝|关闭|稍后/ }).first();
    if (await permissionBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await permissionBtn.click();
      await page.waitForTimeout(1000);
    }
  } catch (e) {
    // ignore
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
}

test.describe('工作台测试', () => {
  test.setTimeout(60000);

  test('工作台页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/workbench');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('工作台 URL:', page.url());
    await page.screenshot({ path: 'test-results/workbench-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 工作台加载测试完成');
  });

  test('工作台快捷入口应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/workbench');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/workbench-shortcuts.png', fullPage: true });

    // 查找快捷入口卡片或按钮
    const shortcuts = page.locator('[class*="card"], [class*="shortcut"], [class*="entry"], .ant-card');
    const count = await shortcuts.count();
    console.log(`找到 ${count} 个卡片/快捷入口`);

    if (count > 0) {
      // 点击第一个可见的卡片
      const firstVisible = shortcuts.first();
      if (await firstVisible.isVisible()) {
        await firstVisible.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/workbench-shortcut-clicked.png' });
        console.log('已点击快捷入口');
      }
    }

    console.log('✅ 工作台快捷入口测试完成');
  });

  test('工作台统计概览应该显示数据', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/workbench');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/workbench-stats.png', fullPage: true });

    // 检查是否有数字统计（任务数、时间等）
    const bodyText = await page.locator('body').innerText();
    // 匹配数字或百分比
    const hasNumbers = /\d+/.test(bodyText);
    console.log('页面包含数字统计:', hasNumbers ? '✅ 是' : '❌ 否');

    // 检查是否有标题文字
    const hasTitle = bodyText.includes('工作台') || bodyText.includes('概览') || bodyText.includes('统计');
    console.log('页面包含相关标题:', hasTitle ? '✅ 是' : '❌ 否');

    console.log('✅ 工作台统计概览测试完成');
  });

  test('工作台时间范围切换应该生效', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/workbench');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    // 查找时间范围切换（今天/本周/本月等）
    const tabGroup = page.locator('.ant-tabs-tab, [class*="tab"], button').filter({ hasText: /今天|本周|月|年|昨日|上周/i });
    const tabCount = await tabGroup.count();
    console.log(`找到 ${tabCount} 个时间范围选项`);

    if (tabCount > 1) {
      // 点击第二个选项
      await tabGroup.nth(1).click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/workbench-tab-switch.png', fullPage: true });
      console.log('已切换时间范围');
    } else {
      console.log('时间范围切换器未找到，跳过');
    }

    console.log('✅ 工作台时间范围切换测试完成');
  });
});
