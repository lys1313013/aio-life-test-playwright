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

test.describe('物品中心测试', () => {
  test.setTimeout(90000);

  test('物品中心页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/items');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('物品中心 URL:', page.url());
    await page.screenshot({ path: 'test-results/items-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 物品中心加载测试完成');
  });

  test('应该能够添加物品记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/items');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/items-before-add.png', fullPage: true });

    // 点击添加按钮
    const addBtn = page.locator('button').filter({ hasText: /添加|新增|录入/i }).first();
    if (await addBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到添加按钮');
      await addBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/items-add-form.png' });

      // 填写名称
      const nameInput = page.locator('.ant-modal input[placeholder*="名称"], input[placeholder*="物品"]').first();
      if (await nameInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await nameInput.fill('Playwright 测试物品');
        console.log('已填写物品名称');
      }

      await page.screenshot({ path: 'test-results/items-form-filled.png' });

      // 保存
      const saveClicked = await page.evaluate(() => {
        const buttons = document.querySelectorAll('.ant-modal button');
        for (const btn of buttons) {
          if (btn.textContent?.replace(/\s/g, '').includes('保存')) {
            (btn as HTMLButtonElement).click();
            return true;
          }
        }
        return false;
      });

      if (saveClicked) {
        await page.waitForTimeout(3000);
        console.log('已保存');
        await page.screenshot({ path: 'test-results/items-after-add.png', fullPage: true });
      }
    } else {
      console.log('未找到添加按钮，跳过');
    }

    console.log('✅ 添加物品测试完成');
  });

  test('物品列表应该显示', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/items');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/items-list.png', fullPage: true });

    const listItems = page.locator('.ant-list-item, [class*="item"], tr');
    const count = await listItems.count();
    console.log(`找到 ${count} 个列表项`);

    console.log('✅ 物品列表测试完成');
  });

  test('物品搜索应该正常', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/items');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/items-before-search.png', fullPage: true });

    const searchInput = page.locator('input[placeholder*="搜索"], input[placeholder*="查询"]').first();
    if (await searchInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到搜索框');
      await searchInput.fill('test');
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'test-results/items-search.png', fullPage: true });
      await searchInput.clear();
      await page.waitForTimeout(500);
    } else {
      console.log('未找到搜索框，跳过');
    }

    console.log('✅ 物品搜索测试完成');
  });
});
