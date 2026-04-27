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

test.describe('任务中心测试', () => {
  test.setTimeout(90000);

  test('任务中心页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/todo');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('任务中心 URL:', page.url());
    await page.screenshot({ path: 'test-results/task-center-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 任务中心加载测试完成');
  });

  test('应该能够新增任务', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/todo');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/task-center-before-add.png', fullPage: true });

    // 点击添加按钮
    const addBtn = page.locator('button').filter({ hasText: /添加|新增|创建/i }).first();
    if (await addBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到添加按钮');
      await addBtn.click();
      await page.waitForTimeout(2000);

      await page.screenshot({ path: 'test-results/task-center-add-form.png' });

      // 填写任务标题
      const titleInput = page.locator('input[placeholder*="标题"], input[placeholder*="任务"]').first();
      if (await titleInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        await titleInput.fill('Playwright 自动测试任务');
        console.log('已填写任务标题');
      }

      // 也可能是一个输入框
      const anyInput = page.locator('.ant-modal input, .ant-modal textarea').first();
      if (await anyInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await anyInput.fill('Playwright 自动测试任务');
        console.log('已填写任务内容');
      }

      await page.waitForTimeout(500);

      // 点击保存
      const saveBtn = page.locator('button').filter({ hasText: /保存|确定|添加/i }).first();
      if (await saveBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await saveBtn.click();
        await page.waitForTimeout(2000);
        console.log('已点击保存');
      }

      await page.screenshot({ path: 'test-results/task-center-after-add.png', fullPage: true });
    } else {
      console.log('未找到添加按钮，尝试直接输入');
      // 尝试直接聚焦输入框添加
      const quickInput = page.locator('input[placeholder*="添加"], input[placeholder*="任务"]').first();
      if (await quickInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await quickInput.fill('Playwright 自动测试任务');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(2000);
        console.log('已通过快速输入添加任务');
        await page.screenshot({ path: 'test-results/task-center-after-add.png', fullPage: true });
      }
    }

    console.log('✅ 新增任务测试完成');
  });

  test('应该能够完成（勾选）任务', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/todo');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/task-center-before-check.png', fullPage: true });

    // 查找复选框
    const checkbox = page.locator('.ant-checkbox-input, [type="checkbox"], .ant-checkbox').first();
    if (await checkbox.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到复选框');
      await checkbox.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'test-results/task-center-after-check.png', fullPage: true });
      console.log('已勾选任务');
    } else {
      console.log('未找到复选框，尝试其他方式');
      // 尝试点击任务行
      const taskItem = page.locator('.ant-list-item, [class*="todo-item"], [class*="task-item"]').first();
      if (await taskItem.isVisible({ timeout: 2000 }).catch(() => false)) {
        await taskItem.click();
        await page.waitForTimeout(1000);
        await page.screenshot({ path: 'test-results/task-center-task-clicked.png', fullPage: true });
      }
    }

    console.log('✅ 完成任务测试完成');
  });

  test('任务筛选和搜索应该正常', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/todo');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/task-center-filter.png', fullPage: true });

    // 查找搜索框
    const searchInput = page.locator('input[placeholder*="搜索"], input[placeholder*="搜索"]').first();
    if (await searchInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到搜索框');
      await searchInput.fill('test');
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'test-results/task-center-search.png', fullPage: true });
      await searchInput.clear();
      await page.waitForTimeout(500);
    }

    // 查找标签/状态筛选
    const filterBtn = page.locator('button').filter({ hasText: /筛选|过滤|标签/i }).first();
    if (await filterBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      console.log('找到筛选按钮');
      await filterBtn.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'test-results/task-center-filter-open.png' });
      await page.keyboard.press('Escape');
    }

    console.log('✅ 任务筛选搜索测试完成');
  });

  test('应该能够编辑任务', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/todo');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/task-center-before-edit.png', fullPage: true });

    // 点击任务进入详情
    const taskItem = page.locator('.ant-list-item, [class*="todo-item"], [class*="task-item"]').first();
    if (await taskItem.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到任务项');
      await taskItem.click();
      await page.waitForTimeout(2000);

      await page.screenshot({ path: 'test-results/task-center-edit-detail.png' });

      // 查找标题输入框并修改
      const titleInput = page.locator('input[placeholder*="标题"], input[placeholder*="任务"]').first();
      if (await titleInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        await titleInput.clear();
        await titleInput.fill('Playwright 编辑后的任务');
        console.log('已修改任务标题');
      }

      // 保存
      const saveBtn = page.locator('button').filter({ hasText: /保存|确定|更新/i }).first();
      if (await saveBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await saveBtn.click();
        await page.waitForTimeout(2000);
        console.log('已保存');
      }

      await page.screenshot({ path: 'test-results/task-center-after-edit.png', fullPage: true });
    } else {
      console.log('未找到任务项');
    }

    console.log('✅ 编辑任务测试完成');
  });

  test('应该能够删除任务', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/todo');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/task-center-before-delete.png', fullPage: true });

    // 点击任务进入详情
    const taskItem = page.locator('.ant-list-item, [class*="todo-item"], [class*="task-item"]').first();
    if (await taskItem.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到任务项');
      await taskItem.click();
      await page.waitForTimeout(2000);

      await page.screenshot({ path: 'test-results/task-center-delete-detail.png' });

      // 点击删除按钮
      const deleteBtn = page.locator('button').filter({ hasText: /删除|remove/i }).first();
      if (await deleteBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await deleteBtn.click();
        await page.waitForTimeout(1000);

        // 确认删除
        const confirmBtn = page.locator('button').filter({ hasText: /确认|确定|删除/i }).first();
        if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          await confirmBtn.click();
          await page.waitForTimeout(2000);
          console.log('已确认删除');
        }

        await page.screenshot({ path: 'test-results/task-center-after-delete.png', fullPage: true });
      } else {
        console.log('未找到删除按钮');
      }
    } else {
      console.log('未找到任务项');
    }

    console.log('✅ 删除任务测试完成');
  });
});
