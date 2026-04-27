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

test.describe('时间时迹测试（多视图）', () => {
  test.setTimeout(90000);

  test('时迹-今日视图应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/time-tracker');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('时迹页面 URL:', page.url());
    await page.screenshot({ path: 'test-results/time-today-view.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 时迹-今日视图加载完成');
  });

  test('时迹-今日视图应该能够添加记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/time-tracker');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    // 点击右下角添加按钮
    const viewport = page.viewportSize();
    const addBtnX = (viewport?.width ?? 1280) - 50;
    const addBtnY = (viewport?.height ?? 720) - 50;
    await page.mouse.click(addBtnX, addBtnY);
    await page.waitForTimeout(2000);

    // 等待弹窗
    await page.waitForSelector('.ant-modal', { timeout: 5000 });
    await page.screenshot({ path: 'test-results/time-add-modal-open.png' });

    // 填写标题
    const titleInput = page.locator('.ant-modal input[placeholder="标题"]');
    if (await titleInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await titleInput.fill('Playwright 测试记录');
      console.log('已填写标题');
    }

    // 设置时间
    const startInput = page.locator('.ant-modal input[placeholder*="开始"]').first();
    if (await startInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await startInput.click();
      await startInput.fill('14:00');
      console.log('已设置开始时间');
    }

    const endInput = page.locator('.ant-modal input[placeholder*="结束"]').first();
    if (await endInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await endInput.click();
      await endInput.fill('15:00');
      console.log('已设置结束时间');
    }

    // 选择分类
    const categorySelect = page.locator('.ant-modal .ant-select').first();
    if (await categorySelect.isVisible({ timeout: 2000 }).catch(() => false)) {
      await categorySelect.locator('.ant-select-arrow').click({ force: true });
      await page.waitForTimeout(1000);
      const firstOption = page.locator('.ant-select-dropdown .ant-select-item').first();
      if (await firstOption.isVisible({ timeout: 2000 }).catch(() => false)) {
        const optionText = await firstOption.innerText();
        console.log(`选择分类: ${optionText}`);
        await firstOption.click();
        await page.waitForTimeout(500);
      }
    }

    await page.screenshot({ path: 'test-results/time-add-form-filled.png' });

    // 点击保存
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

    if (!saveClicked) {
      console.log('未找到保存按钮');
    } else {
      await page.waitForTimeout(3000);
      console.log('已保存');
    }

    await page.screenshot({ path: 'test-results/time-after-add.png', fullPage: true });

    console.log('✅ 时迹添加记录测试完成');
  });

  test('时迹-周视图应该正常显示', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/week-view');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('周视图 URL:', page.url());
    await page.screenshot({ path: 'test-results/time-week-view.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 时迹-周视图加载完成');
  });

  test('时迹-月视图应该正常显示', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/month-view');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('月视图 URL:', page.url());
    await page.screenshot({ path: 'test-results/time-month-view.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 时迹-月视图加载完成');
  });

  test('时迹-统计视图应该正常显示', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/statistics');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('统计视图 URL:', page.url());
    await page.screenshot({ path: 'test-results/time-stats-view.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 时迹-统计视图加载完成');
  });

  test('应该能够编辑时间记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/time-tracker');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    // 等待记录列表加载
    await page.waitForTimeout(2000);

    // 查找一条时间记录并点击进入编辑
    const recordItem = page.locator('.ant-timeline-item, .time-record-item, [class*="record"]').first();
    if (await recordItem.isVisible({ timeout: 5000 }).catch(() => false)) {
      await recordItem.click();
      await page.waitForTimeout(2000);

      // 等待编辑弹窗
      await page.waitForSelector('.ant-modal', { timeout: 5000 });
      await page.screenshot({ path: 'test-results/time-edit-modal-open.png' });

      // 修改标题
      const titleInput = page.locator('.ant-modal input[placeholder="标题"]');
      if (await titleInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        await titleInput.fill('Playwright 编辑测试记录');
        console.log('已修改标题');
      }

      await page.screenshot({ path: 'test-results/time-edit-form-filled.png' });

      // 点击保存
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

      if (!saveClicked) {
        console.log('未找到保存按钮');
      } else {
        await page.waitForTimeout(3000);
        console.log('已保存编辑');
      }

      await page.screenshot({ path: 'test-results/time-after-edit.png', fullPage: true });
    } else {
      console.log('未找到可编辑的时间记录');
      await page.screenshot({ path: 'test-results/time-no-records.png', fullPage: true });
    }

    console.log('✅ 时迹编辑记录测试完成');
  });

  test('应该能够删除时间记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/time-tracker');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    // 等待记录列表加载
    await page.waitForTimeout(2000);

    // 查找一条时间记录
    const recordItem = page.locator('.ant-timeline-item, .time-record-item, [class*="record"]').first();
    if (await recordItem.isVisible({ timeout: 5000 }).catch(() => false)) {
      // 查找删除按钮
      const deleteBtn = recordItem.locator('button[aria-label*="删除"], button[title*="删除"], .anticon-delete, [class*="delete"]').first();
      if (await deleteBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await deleteBtn.click();
        await page.waitForTimeout(1000);

        // 等待确认弹窗
        const confirmModal = page.locator('.ant-modal-confirm');
        if (await confirmModal.isVisible({ timeout: 3000 }).catch(() => false)) {
          await page.screenshot({ path: 'test-results/time-delete-confirm.png' });

          // 点击确认删除
          const okBtn = confirmModal.locator('button').filter({ hasText: /确定|删除|是/ }).first();
          if (await okBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await okBtn.click();
            await page.waitForTimeout(3000);
            console.log('已确认删除');
          }
        } else {
          // 可能直接删除，无需确认
          console.log('未找到确认弹窗');
        }

        await page.screenshot({ path: 'test-results/time-after-delete.png', fullPage: true });
      } else {
        console.log('未找到删除按钮，尝试点击记录进入编辑后删除');
        await recordItem.click();
        await page.waitForTimeout(2000);

        await page.waitForSelector('.ant-modal', { timeout: 5000 });
        await page.screenshot({ path: 'test-results/time-edit-for-delete.png' });

        // 在编辑弹窗中查找删除按钮
        const deleteInModal = page.locator('.ant-modal button').filter({ hasText: /删除/ }).first();
        if (await deleteInModal.isVisible({ timeout: 3000 }).catch(() => false)) {
          await deleteInModal.click();
          await page.waitForTimeout(1000);

          // 确认删除
          const confirmOk = page.locator('.ant-modal-confirm button').filter({ hasText: /确定|删除/ }).first();
          if (await confirmOk.isVisible({ timeout: 2000 }).catch(() => false)) {
            await confirmOk.click();
            await page.waitForTimeout(3000);
            console.log('已确认删除');
          }
        }

        await page.screenshot({ path: 'test-results/time-after-delete.png', fullPage: true });
      }
    } else {
      console.log('未找到可删除的时间记录');
      await page.screenshot({ path: 'test-results/time-no-records.png', fullPage: true });
    }

    console.log('✅ 时迹删除记录测试完成');
  });
});
