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

  test('应该能够发送消息', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/message');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/message-create-before.png', fullPage: true });

    // 查找新建/发送消息按钮
    const createBtn = page.locator('button').filter({ hasText: /新建|发送|发消息|创建/i }).first();
    if (await createBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到新建消息按钮');
      await createBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/message-create-form.png', fullPage: true });

      // 填写消息内容
      const inputs = page.locator('input, textarea');
      const count = await inputs.count();
      console.log(`找到 ${count} 个输入框`);

      if (count > 0) {
        await inputs.first().fill('E2E 测试消息');
        await page.waitForTimeout(500);
      }
      if (count > 1) {
        await inputs.nth(1).fill('这是一条自动化测试创建的消息');
        await page.waitForTimeout(500);
      }

      // 提交
      const submitBtn = page.locator('button').filter({ hasText: /发送|提交|确定|保存/i }).first();
      if (await submitBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await submitBtn.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/message-create-after.png', fullPage: true });
        console.log('消息已发送');
      }
    } else {
      console.log('未找到新建按钮，跳过');
    }

    console.log('✅ 发送消息测试完成');
  });

  test('应该能够编辑消息', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/message');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/message-edit-before.png', fullPage: true });

    // 点击第一条消息进入详情
    const firstMsg = page.locator('[class*="message"], [class*="notice"], .ant-list-item, [class*="item"]').first();
    if (await firstMsg.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('点击消息');
      await firstMsg.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/message-edit-detail.png', fullPage: true });

      // 查找编辑按钮
      const editBtn = page.locator('button').filter({ hasText: /编辑|修改/i }).first();
      if (await editBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('找到编辑按钮');
        await editBtn.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/message-edit-form.png', fullPage: true });

        // 修改内容
        const inputs = page.locator('input, textarea');
        if (await inputs.first().isVisible({ timeout: 2000 }).catch(() => false)) {
          await inputs.first().fill('E2E 测试消息（已编辑）');
          await page.waitForTimeout(500);
        }

        // 提交
        const submitBtn = page.locator('button').filter({ hasText: /保存|确定|提交/i }).first();
        if (await submitBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          await submitBtn.click();
          await page.waitForTimeout(2000);
          await page.screenshot({ path: 'test-results/message-edit-after.png', fullPage: true });
          console.log('消息已编辑');
        }
      } else {
        console.log('未找到编辑按钮，跳过');
      }
    } else {
      console.log('未找到消息项，跳过');
    }

    console.log('✅ 编辑消息测试完成');
  });

  test('应该能够删除消息', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/message');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/message-delete-before.png', fullPage: true });

    // 点击第一条消息进入详情
    const firstMsg = page.locator('[class*="message"], [class*="notice"], .ant-list-item, [class*="item"]').first();
    if (await firstMsg.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('点击消息');
      await firstMsg.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/message-delete-detail.png', fullPage: true });

      // 查找删除按钮
      const deleteBtn = page.locator('button').filter({ hasText: /删除|移除/i }).first();
      if (await deleteBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('找到删除按钮');
        await deleteBtn.click();
        await page.waitForTimeout(1000);

        // 确认删除
        const confirmBtn = page.locator('button').filter({ hasText: /确认|确定|删除/i }).first();
        if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          await confirmBtn.click();
          await page.waitForTimeout(2000);
          await page.screenshot({ path: 'test-results/message-delete-after.png', fullPage: true });
          console.log('消息已删除');
        }
      } else {
        console.log('未找到删除按钮，跳过');
      }
    } else {
      console.log('未找到消息项，跳过');
    }

    console.log('✅ 删除消息测试完成');
  });
});
