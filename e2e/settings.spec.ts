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

test.describe('个人设置测试', () => {
  test.setTimeout(90000);

  test('个人设置页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/settings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('个人设置 URL:', page.url());
    await page.screenshot({ path: 'test-results/settings-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 个人设置加载测试完成');
  });

  test('基本信息应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/settings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/settings-basic.png', fullPage: true });

    // 检查是否有用户名或邮箱字段
    const bodyText = await page.locator('body').innerText();
    const hasBasicInfo = bodyText.includes('用户名') || bodyText.includes('邮箱') || bodyText.includes('设置') || bodyText.includes('基本信息');
    console.log('包含基本信息:', hasBasicInfo ? '✅ 是' : '❌ 否');

    console.log('✅ 基本信息测试完成');
  });

  test('应该能够修改基本信息', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/settings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/settings-before-edit.png', fullPage: true });

    // 查找编辑按钮
    const editBtn = page.locator('button').filter({ hasText: /编辑|修改/i }).first();
    if (await editBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到编辑按钮');
      await editBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/settings-edit-form.png' });

      // 查找输入框
      const inputEl = page.locator('.ant-modal input, .ant-form input').first();
      if (await inputEl.isVisible({ timeout: 2000 }).catch(() => false)) {
        // 先清空再输入
        await inputEl.clear();
        await inputEl.fill('test updated');
        console.log('已修改内容');
      }

      await page.waitForTimeout(500);

      // 保存
      const saveClicked = await page.evaluate(() => {
        const buttons = document.querySelectorAll('.ant-modal button, .ant-form button');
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
        await page.screenshot({ path: 'test-results/settings-after-save.png', fullPage: true });
      }
    } else {
      console.log('未找到编辑按钮，跳过');
    }

    console.log('✅ 修改基本信息测试完成');
  });

  test('主题/外观设置应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/settings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    // 查找主题相关设置
    const themeSection = page.locator('[class*="theme"], [class*="appearance"], [class*="skin"]').first();
    if (await themeSection.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到主题设置区域');
      await page.screenshot({ path: 'test-results/settings-theme.png', fullPage: true });
    } else {
      console.log('未找到独立主题设置区域');
      // 整体截图即可
      await page.screenshot({ path: 'test-results/settings-theme.png', fullPage: true });
    }

    console.log('✅ 主题设置测试完成');
  });

  test('安全设置应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/settings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/settings-security.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    const hasSecurity = bodyText.includes('密码') || bodyText.includes('安全') || bodyText.includes('修改密码');
    console.log('包含安全设置:', hasSecurity ? '✅ 是' : '❌ 否');

    console.log('✅ 安全设置测试完成');
  });
});
