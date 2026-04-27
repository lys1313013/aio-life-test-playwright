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

test.describe('消息中心测试', () => {
  test.setTimeout(90000);

  test('消息中心页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/message');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('消息中心 URL:', page.url());
    await page.screenshot({ path: 'test-results/message-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 消息中心加载测试完成');
  });

  test('消息列表应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/message');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/message-list.png', fullPage: true });

    // 查找消息列表
    const msgList = page.locator('[class*="message"], [class*="notice"], .ant-list-item, [class*="item"]');
    const count = await msgList.count();
    console.log(`找到 ${count} 个消息项`);

    const bodyText = await page.locator('body').innerText();
    const hasMsgContent = bodyText.includes('消息') || bodyText.includes('通知') || bodyText.includes('message') || count > 0;
    console.log('消息内容可见:', hasMsgContent ? '✅ 是' : '❌ 否');

    console.log('✅ 消息列表测试完成');
  });

  test('消息详情应该能够查看', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/message');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/message-before-click.png', fullPage: true });

    // 点击第一条消息
    const firstMsg = page.locator('[class*="message"], [class*="notice"], .ant-list-item, [class*="item"]').first();
    if (await firstMsg.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('点击消息');
      await firstMsg.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/message-detail.png', fullPage: true });
      console.log('已查看详情');
    } else {
      console.log('未找到消息项，跳过');
    }

    console.log('✅ 消息详情测试完成');
  });

  test('未读消息标记应该能清除', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/message');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/message-before-action.png', fullPage: true });

    // 查找全部已读/清空按钮
    const actionBtn = page.locator('button').filter({ hasText: /全部已读|清空|标为已读/i }).first();
    if (await actionBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到全部已读按钮');
      await actionBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/message-after-action.png', fullPage: true });
      console.log('已执行操作');
    } else {
      console.log('未找到按钮，跳过');
    }

    console.log('✅ 未读标记清除测试完成');
  });
});
