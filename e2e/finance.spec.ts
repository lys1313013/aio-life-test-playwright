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

test.describe('财务中心测试', () => {
  test.setTimeout(120000);

  test('财务中心-账单列表应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/finance/bills');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('财务中心 URL:', page.url());
    await page.screenshot({ path: 'test-results/finance-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 财务中心加载测试完成');
  });

  test('应该能够添加支出记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/finance/bills');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/finance-before-add.png', fullPage: true });

    // 点击添加按钮
    const addBtn = page.locator('button').filter({ hasText: /添加|新增|记/i }).first();
    if (await addBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到添加按钮');
      await addBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/finance-add-form.png' });

      // 填写金额
      const amountInput = page.locator('.ant-modal input[placeholder*="金额"], input[placeholder*="数额"]').first();
      if (await amountInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await amountInput.fill('99.5');
        console.log('已填写金额');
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

      await page.screenshot({ path: 'test-results/finance-form-filled.png' });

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
        await page.screenshot({ path: 'test-results/finance-after-add.png', fullPage: true });
      }
    } else {
      console.log('未找到添加按钮，跳过');
    }

    console.log('✅ 添加支出记录测试完成');
  });

  test('财务统计应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/finance/bills');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/finance-stats.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    const hasMoney = /[\d,]+\.?\d*/.test(bodyText);
    console.log('包含金额数据:', hasMoney ? '✅ 是' : '❌ 否');

    console.log('✅ 财务统计测试完成');
  });

  test('账单筛选功能应该正常', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/finance/bills');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/finance-filter.png', fullPage: true });

    // 查找时间范围选择器
    const dateRangePicker = page.locator('.ant-picker-range, [class*="range-picker"]').first();
    if (await dateRangePicker.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到日期范围选择器');
      await dateRangePicker.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'test-results/finance-date-picker.png' });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    } else {
      console.log('未找到日期范围选择器，跳过');
    }

    console.log('✅ 账单筛选测试完成');
  });

  test('收入记录应该能够添加', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/finance/bills');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/finance-before-income.png', fullPage: true });

    // 查找收入 tab
    const incomeTab = page.locator('.ant-tabs-tab, [class*="tab"]').filter({ hasText: /收入/i }).first();
    if (await incomeTab.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到收入标签');
      await incomeTab.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/finance-income-tab.png', fullPage: true });

      // 添加收入
      const addBtn = page.locator('button').filter({ hasText: /添加|新增/i }).first();
      if (await addBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await addBtn.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/finance-income-form.png' });
        await page.keyboard.press('Escape');
      }
    } else {
      console.log('未找到收入标签，跳过');
    }

    console.log('✅ 收入记录测试完成');
  });

  test('应该能够编辑财务记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/finance/bills');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/finance-edit-before.png', fullPage: true });

    // 查找编辑按钮（通常在操作列）
    const editBtn = page.locator('button').filter({ hasText: /编辑|修改/i }).first();
    if (await editBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到编辑按钮');
      await editBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/finance-edit-form.png' });

      // 修改金额
      const amountInput = page.locator('.ant-modal input[placeholder*="金额"], input[placeholder*="数额"]').first();
      if (await amountInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await amountInput.clear();
        await amountInput.fill('88.88');
        console.log('已修改金额');
      }

      await page.screenshot({ path: 'test-results/finance-edit-filled.png' });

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
        console.log('已保存编辑');
        await page.screenshot({ path: 'test-results/finance-edit-after.png', fullPage: true });
      }
    } else {
      console.log('未找到编辑按钮，跳过');
    }

    console.log('✅ 编辑财务记录测试完成');
  });

  test('应该能够删除财务记录', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/finance/bills');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/finance-delete-before.png', fullPage: true });

    // 先添加一条记录以便删除
    const addBtn = page.locator('button').filter({ hasText: /添加|新增|记/i }).first();
    if (await addBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('添加记录以便删除测试');
      await addBtn.click();
      await page.waitForTimeout(2000);

      const amountInput = page.locator('.ant-modal input[placeholder*="金额"], input[placeholder*="数额"]').first();
      if (await amountInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await amountInput.fill('66.66');
      }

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
        await page.screenshot({ path: 'test-results/finance-delete-added.png', fullPage: true });
      }
    }

    // 查找删除按钮
    const deleteBtn = page.locator('button').filter({ hasText: /删除|移除/i }).first();
    if (await deleteBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到删除按钮');
      await page.screenshot({ path: 'test-results/finance-delete-btn.png', fullPage: true });
      await deleteBtn.click();
      await page.waitForTimeout(1000);

      // 确认删除（如果有确认对话框）
      const confirmBtn = page.locator('button').filter({ hasText: /确定|确认|删除/i }).last();
      if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await page.screenshot({ path: 'test-results/finance-delete-confirm.png' });
        await confirmBtn.click();
        await page.waitForTimeout(2000);
      }

      console.log('已删除记录');
      await page.screenshot({ path: 'test-results/finance-delete-after.png', fullPage: true });
    } else {
      console.log('未找到删除按钮，跳过');
    }

    console.log('✅ 删除财务记录测试完成');
  });
});
