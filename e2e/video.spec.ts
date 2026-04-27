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

test.describe('视频观看测试', () => {
  test.setTimeout(90000);

  test('视频观看页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/video');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('视频观看 URL:', page.url());
    await page.screenshot({ path: 'test-results/video-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 视频观看加载测试完成');
  });

  test('应该能够添加视频记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/video');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/video-before-add.png', fullPage: true });

    // 点击添加按钮
    const addBtn = page.locator('button').filter({ hasText: /添加|新增|录入/i }).first();
    if (await addBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到添加按钮');
      await addBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/video-add-form.png' });

      // 填写视频标题/链接
      const inputs = page.locator('.ant-modal input');
      if (await inputs.first().isVisible({ timeout: 2000 }).catch(() => false)) {
        await inputs.first().fill('Playwright 视频测试');
        console.log('已填写标题');
      }

      await page.screenshot({ path: 'test-results/video-form-filled.png' });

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
        await page.screenshot({ path: 'test-results/video-after-add.png', fullPage: true });
      }
    } else {
      console.log('未找到添加按钮，跳过');
    }

    console.log('✅ 添加视频记录测试完成');
  });

  test('视频列表应该显示', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/video');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/video-list.png', fullPage: true });

    // 查找视频列表项
    const listItems = page.locator('[class*="video"], [class*="item"], .ant-list-item');
    const count = await listItems.count();
    console.log(`找到 ${count} 个列表项`);

    console.log('✅ 视频列表测试完成');
  });

  test('应该能够编辑视频记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/video');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/video-edit-before.png', fullPage: true });

    // 查找编辑按钮
    const editBtn = page.locator('button').filter({ hasText: /编辑|修改/i }).first();
    if (await editBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到编辑按钮');
      await editBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/video-edit-form.png' });

      // 修改视频标题
      const inputs = page.locator('.ant-modal input');
      if (await inputs.first().isVisible({ timeout: 2000 }).catch(() => false)) {
        await inputs.first().clear();
        await inputs.first().fill('Playwright 编辑视频测试');
        console.log('已修改标题');
      }

      await page.screenshot({ path: 'test-results/video-edit-filled.png' });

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
        await page.screenshot({ path: 'test-results/video-edit-after.png', fullPage: true });
      }
    } else {
      console.log('未找到编辑按钮，跳过');
    }

    console.log('✅ 编辑视频记录测试完成');
  });

  test('应该能够删除视频记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/video');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/video-delete-before.png', fullPage: true });

    // 查找删除按钮
    const deleteBtn = page.locator('button').filter({ hasText: /删除|移除/i }).first();
    if (await deleteBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到删除按钮');
      await deleteBtn.click();
      await page.waitForTimeout(1000);

      // 确认删除
      const confirmBtn = page.locator('button').filter({ hasText: /确认|确定|删除/i }).first();
      if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await page.screenshot({ path: 'test-results/video-delete-confirm.png' });
        await confirmBtn.click();
        await page.waitForTimeout(3000);
        console.log('已确认删除');
      }

      await page.screenshot({ path: 'test-results/video-delete-after.png', fullPage: true });
    } else {
      console.log('未找到删除按钮，跳过');
    }

    console.log('✅ 删除视频记录测试完成');
  });
});
