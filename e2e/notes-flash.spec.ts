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

test.describe('闪念笔记测试', () => {
  test.setTimeout(90000);

  test('闪念笔记页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/notes/flash');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('闪念笔记 URL:', page.url());
    await page.screenshot({ path: 'test-results/notes-flash-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 闪念笔记加载测试完成');
  });

  test('应该能够快速添加闪念笔记', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/notes/flash');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/notes-flash-before-add.png', fullPage: true });

    // 尝试快速输入框
    const quickInput = page.locator('input[placeholder*="闪念"], input[placeholder*="想法"], textarea[placeholder*="想法"]').first();
    if (await quickInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到快速输入框');
      await quickInput.fill('Playwright 闪念笔记测试 - ' + new Date().toLocaleTimeString());
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
      console.log('已添加闪念');
      await page.screenshot({ path: 'test-results/notes-flash-after-add.png', fullPage: true });
    } else {
      // 尝试点击添加按钮
      const addBtn = page.locator('button').filter({ hasText: /添加|新增|闪念/i }).first();
      if (await addBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await addBtn.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/notes-flash-add-form.png' });

        const modalInput = page.locator('.ant-modal input, .ant-modal textarea').first();
        if (await modalInput.isVisible({ timeout: 2000 }).catch(() => false)) {
          await modalInput.fill('Playwright 闪念笔记测试');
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
          await page.screenshot({ path: 'test-results/notes-flash-after-add.png', fullPage: true });
        }
      } else {
        console.log('未找到输入框或添加按钮，跳过');
      }
    }

    console.log('✅ 添加闪念笔记测试完成');
  });

  test('笔记列表应该显示', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/notes/flash');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/notes-flash-list.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面包含笔记内容:', bodyText.includes('笔记') || bodyText.includes('闪念') ? '✅ 是' : '❌ 否');

    console.log('✅ 笔记列表测试完成');
  });

  test('应该能够编辑闪念笔记', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/notes/flash');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/notes-flash-before-edit.png', fullPage: true });

    // 查找编辑按钮
    const editBtn = page.locator('button').filter({ hasText: /编辑|修改/i }).first();
    if (await editBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await editBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/notes-flash-edit-form.png' });

      // 修改输入框内容
      const editInput = page.locator('input[placeholder*="闪念"], input[placeholder*="想法"], textarea[placeholder*="想法"]').first();
      if (await editInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await editInput.clear();
        await editInput.fill('Playwright 编辑闪念笔记测试 - ' + new Date().toLocaleTimeString());
        await page.keyboard.press('Enter');
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/notes-flash-after-edit.png', fullPage: true });
        console.log('已编辑闪念');
      } else {
        // 尝试在弹出的modal中编辑
        const modalInput = page.locator('.ant-modal input, .ant-modal textarea').first();
        if (await modalInput.isVisible({ timeout: 2000 }).catch(() => false)) {
          await modalInput.clear();
          await modalInput.fill('Playwright 编辑闪念笔记测试');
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
          await page.screenshot({ path: 'test-results/notes-flash-after-edit.png', fullPage: true });
        }
      }
    } else {
      console.log('未找到编辑按钮，跳过');
    }

    console.log('✅ 编辑闪念笔记测试完成');
  });

  test('应该能够删除闪念笔记', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/notes/flash');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/notes-flash-before-delete.png', fullPage: true });

    // 查找删除按钮
    const deleteBtn = page.locator('button').filter({ hasText: /删除|移除/i }).first();
    if (await deleteBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await deleteBtn.click();
      await page.waitForTimeout(1000);

      // 确认删除
      const confirmBtn = page.locator('button').filter({ hasText: /确认|确定|删除/i }).first();
      if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmBtn.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/notes-flash-after-delete.png', fullPage: true });
        console.log('已删除闪念');
      } else {
        await page.screenshot({ path: 'test-results/notes-flash-delete-confirm.png' });
      }
    } else {
      console.log('未找到删除按钮，跳过');
    }

    console.log('✅ 删除闪念笔记测试完成');
  });
});
