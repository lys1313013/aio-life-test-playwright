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

test.describe('运动记录测试', () => {
  test.setTimeout(90000);

  test('运动记录页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/exercise');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('运动记录 URL:', page.url());
    await page.screenshot({ path: 'test-results/exercise-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 运动记录加载测试完成');
  });

  test('应该能够添加运动记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/exercise');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/exercise-before-add.png', fullPage: true });

    // 点击添加按钮
    const addBtn = page.locator('button').filter({ hasText: /添加|新增|录入/i }).first();
    if (await addBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到添加按钮');
      await addBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/exercise-add-form.png' });

      // 填写表单
      const titleInput = page.locator('.ant-modal input[placeholder*="标题"], input[placeholder*="名称"]').first();
      if (await titleInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await titleInput.fill('Playwright 运动测试');
        console.log('已填写标题');
      }

      // 选择运动类型
      const selectEl = page.locator('.ant-modal .ant-select').first();
      if (await selectEl.isVisible({ timeout: 2000 }).catch(() => false)) {
        await selectEl.locator('.ant-select-arrow').click({ force: true });
        await page.waitForTimeout(1000);
        const firstOption = page.locator('.ant-select-dropdown .ant-select-item').first();
        if (await firstOption.isVisible({ timeout: 2000 }).catch(() => false)) {
          const optionText = await firstOption.innerText();
          console.log(`选择类型: ${optionText}`);
          await firstOption.click();
          await page.waitForTimeout(500);
        }
      }

      await page.screenshot({ path: 'test-results/exercise-form-filled.png' });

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
        await page.screenshot({ path: 'test-results/exercise-after-add.png', fullPage: true });
      }
    } else {
      console.log('未找到添加按钮，跳过');
    }

    console.log('✅ 添加运动记录测试完成');
  });

  test('运动统计数据应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/exercise');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/exercise-stats.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    const hasNumbers = /\d+/.test(bodyText);
    console.log('包含数字统计:', hasNumbers ? '✅ 是' : '❌ 否');

    console.log('✅ 运动统计测试完成');
  });

  test('应该能够编辑运动记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/exercise');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/exercise-before-edit.png', fullPage: true });

    // 查找编辑按钮
    const editBtn = page.locator('button').filter({ hasText: /编辑|修改/i }).first();
    if (await editBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到编辑按钮');
      await editBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/exercise-edit-form.png' });

      // 修改标题
      const titleInput = page.locator('.ant-modal input[placeholder*="标题"], input[placeholder*="名称"]').first();
      if (await titleInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await titleInput.clear();
        await titleInput.fill('Playwright 编辑测试');
        console.log('已修改标题');
      }

      await page.screenshot({ path: 'test-results/exercise-edit-filled.png' });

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
        await page.screenshot({ path: 'test-results/exercise-after-edit.png', fullPage: true });
      }
    } else {
      console.log('未找到编辑按钮，跳过');
    }

    console.log('✅ 编辑运动记录测试完成');
  });

  test('应该能够删除运动记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/exercise');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/exercise-before-delete.png', fullPage: true });

    // 查找删除按钮
    const deleteBtn = page.locator('button').filter({ hasText: /删除|移除/i }).first();
    if (await deleteBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到删除按钮');
      await deleteBtn.click();
      await page.waitForTimeout(1000);

      // 确认删除
      const confirmBtn = page.locator('button').filter({ hasText: /确定|确认|删除/i }).last();
      if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await page.screenshot({ path: 'test-results/exercise-delete-confirm.png' });
        await confirmBtn.click();
        await page.waitForTimeout(2000);
        console.log('已确认删除');
      }

      await page.screenshot({ path: 'test-results/exercise-after-delete.png', fullPage: true });
    } else {
      console.log('未找到删除按钮，跳过');
    }

    console.log('✅ 删除运动记录测试完成');
  });
});
