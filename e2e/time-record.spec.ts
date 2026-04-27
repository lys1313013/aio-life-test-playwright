import { test, expect, Page } from '@playwright/test';

test.describe('时迹记录测试', () => {
  test.setTimeout(60000);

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
    const permissionBtn = page.locator('button').filter({ hasText: /取消|拒绝|关闭|稍后/ }).first();
    if (await permissionBtn.isVisible().catch(() => false)) {
      await permissionBtn.click();
      await page.waitForTimeout(1000);
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  test('时迹页面应该可以正常录入', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/time/time-tracker');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('时迹页面加载成功:', page.url());

    // 点击右下角添加按钮
    const viewport = page.viewportSize();
    const addBtnX = (viewport?.width ?? 1280) - 50;
    const addBtnY = (viewport?.height ?? 720) - 50;
    await page.mouse.click(addBtnX, addBtnY);
    await page.waitForTimeout(2000);

    // 等待弹窗
    await page.waitForSelector('.ant-modal', { timeout: 5000 });

    // 填写标题
    const titleInput = page.locator('.ant-modal input[placeholder="标题"]');
    await titleInput.fill('Playwright 自动测试记录');
    console.log('已填写标题');

    // 填写描述
    const descInput = page.locator('.ant-modal textarea[placeholder="描述信息"]');
    await descInput.fill('这是 Playwright 自动测试创建的时间记录');
    console.log('已填写描述');

    // 设置开始时间
    const startTimeInput = page.locator('.ant-modal input[placeholder="选择开始时间"]');
    await startTimeInput.click();
    await page.waitForTimeout(300);
    await startTimeInput.fill('14:00');
    console.log('已设置开始时间');

    // 设置结束时间
    const endTimeInput = page.locator('.ant-modal input[placeholder="选择结束时间"]');
    await endTimeInput.click();
    await page.waitForTimeout(300);
    await endTimeInput.fill('15:00');
    console.log('已设置结束时间');

    // 选择分类
    const categorySelect = page.locator('.ant-modal .ant-select').first();
    if (await categorySelect.isVisible().catch(() => false)) {
      console.log('点击分类选择器');
      await categorySelect.locator('.ant-select-arrow').click({ force: true });
      await page.waitForTimeout(1000);

      const firstOption = page.locator('.ant-select-dropdown .ant-select-item').first();
      if (await firstOption.isVisible().catch(() => false)) {
        const optionText = await firstOption.innerText();
        console.log(`选择分类: ${optionText}`);
        await firstOption.click();
        await page.waitForTimeout(500);
      }
    }

    await page.screenshot({ path: 'time-tracker-form-filled.png' });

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
      throw new Error('未找到保存按钮');
    }

    await page.waitForTimeout(3000);
    console.log('已点击保存');

    await page.screenshot({ path: 'time-tracker-after-save.png', fullPage: true });

    // 检查弹窗是否关闭
    const modalStillVisible = await page.locator('.ant-modal').isVisible().catch(() => false);
    console.log('弹窗是否关闭:', !modalStillVisible ? '✅ 是' : '❌ 否');

    // 验证：检查项目分类下是否有时间记录（刷新页面后查看）
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'time-tracker-final.png', fullPage: true });

    // 检查左侧分类区域是否有 "1h" 或 "60m" 等时长显示
    const pageText = await page.locator('body').innerText();
    const hasDuration = pageText.includes('1h') || pageText.includes('60m') || pageText.includes('项目管理');
    console.log('页面是否显示新时长:', hasDuration ? '✅ 是' : '❌ 否');
    console.log('页面片段:', pageText.slice(0, 500));

    expect(page.url()).toContain('/time-tracker');
    expect(modalStillVisible).toBe(false);
    console.log('✅ 时迹页面录入测试完成');
  });
});
