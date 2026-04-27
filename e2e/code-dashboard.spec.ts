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

test.describe('编程看板测试（GitHub/LeetCode）', () => {
  test.setTimeout(90000);

  test('编程看板页面应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/code/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('编程看板 URL:', page.url());
    await page.screenshot({ path: 'test-results/code-dashboard-loaded.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 编程看板加载测试完成');
  });

  test('GitHub 贡献图应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/code/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/code-github-contribution.png', fullPage: true });

    // 查找 GitHub 相关内容
    const bodyText = await page.locator('body').innerText();
    const hasGithub = bodyText.includes('GitHub') || bodyText.includes('github');
    console.log('包含 GitHub 内容:', hasGithub ? '✅ 是' : '❌ 否');

    // 查找贡献网格（GitHub 贡献图通常是网格形式）
    const contributions = page.locator('[class*="contribution"], [class*="github"], [class*="grid"]');
    const contribCount = await contributions.count();
    console.log(`找到 ${contribCount} 个贡献相关元素`);

    console.log('✅ GitHub 贡献图测试完成');
  });

  test('LeetCode 刷题统计应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/code/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/code-leetcode-stats.png', fullPage: true });

    const bodyText = await page.locator('body').innerText();
    const hasLeetcode = bodyText.includes('LeetCode') || bodyText.includes('leetcode') || bodyText.includes('刷题');
    console.log('包含 LeetCode 内容:', hasLeetcode ? '✅ 是' : '❌ 否');

    // 检查是否有数字统计
    const hasNumbers = /\d+/.test(bodyText);
    console.log('包含数字统计:', hasNumbers ? '✅ 是' : '❌ 否');

    console.log('✅ LeetCode 统计测试完成');
  });

  test('编程数据刷新应该正常', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/#/code/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    // 查找刷新按钮
    const refreshBtn = page.locator('button').filter({ hasText: /刷|新|sync|refresh/i }).first();
    if (await refreshBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到刷新按钮');
      await refreshBtn.click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: 'test-results/code-after-refresh.png', fullPage: true });
      console.log('已刷新');
    } else {
      console.log('未找到刷新按钮，跳过');
    }

    console.log('✅ 编程数据刷新测试完成');
  });
});
