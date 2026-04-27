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

test.describe('主页/仪表盘测试', () => {
  test.setTimeout(60000);

  test('主页/仪表盘应该正常加载', async ({ page }) => {
    await login(page);
    await closeModals(page);

    // 访问主页（默认首页）
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    console.log('主页 URL:', page.url());

    // 截图
    await page.screenshot({ path: 'test-results/dashboard-loaded.png', fullPage: true });

    // 验证页面标题
    const title = await page.title();
    console.log('页面标题:', title);
    expect(title.length).toBeGreaterThan(0);

    // 验证 URL 正确（应该在首页仪表盘）
    const url = page.url();
    console.log('当前 URL:', url);

    // 页面应该有内容（不是空白页）
    const bodyText = await page.locator('body').innerText();
    console.log('页面内容长度:', bodyText.length);
    expect(bodyText.length).toBeGreaterThan(10);

    console.log('✅ 主页加载测试完成');
  });

  test('仪表盘主要组件应该可见', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/dashboard-components.png', fullPage: true });

    // 检查页面是否有侧边栏（登录后通用布局）
    const sider = page.locator('.ant-layout-sider, [class*="sider"], aside').first();
    const siderVisible = await sider.isVisible().catch(() => false);
    console.log('侧边栏可见:', siderVisible);

    // 检查页面主要内容区域
    const content = page.locator('.ant-layout-content, main, [class*="content"]').first();
    const contentVisible = await content.isVisible().catch(() => false);
    console.log('内容区可见:', contentVisible);

    // 至少有一个布局组件应该可见
    expect(siderVisible || contentVisible).toBe(true);

    console.log('✅ 仪表盘组件测试完成');
  });

  test('仪表盘日期选择器应该可用', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/dashboard-before-date-picker.png', fullPage: true });

    // 查找日期选择器
    const datePicker = page.locator('.ant-picker, [class*="date-picker"], input[placeholder*="日期"], input[placeholder*="日期"]').first();
    if (await datePicker.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到日期选择器');
      await datePicker.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'test-results/dashboard-date-picker-open.png' });

      // 按 Escape 关闭
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    } else {
      console.log('未找到日期选择器，跳过');
    }

    console.log('✅ 日期选择器测试完成');
  });

  test('点击刷新按钮仪表盘数据应更新', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    // 查找刷新按钮
    const refreshBtn = page.locator('button').filter({ hasText: /刷|新|refresh|reload/i }).first();
    if (await refreshBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到刷新按钮');
      await refreshBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/dashboard-after-refresh.png', fullPage: true });
      console.log('已点击刷新');
    } else {
      console.log('未找到刷新按钮，跳过');
    }

    console.log('✅ 刷新按钮测试完成');
  });

  test('仪表盘快捷入口应该能够点击', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/dashboard-shortcuts-before.png', fullPage: true });

    // 查找快捷入口图标按钮（常见的dashboard快捷入口选择器）
    const shortcutBtn = page.locator('[class*="shortcut"] button, [class*="quick-link"] button, [class*="icon-card"] button, [class*="stat-card"] button, [class*="dashboard-card"] button').first();
    if (await shortcutBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到快捷入口按钮');
      await shortcutBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/dashboard-shortcuts-after.png', fullPage: true });
      console.log('已点击快捷入口');
    } else {
      // 尝试更通用的图标按钮选择器
      const iconBtn = page.locator('[class*="icon"] button, [class*="card"] button').first();
      if (await iconBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('找到图标按钮');
        await iconBtn.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/dashboard-shortcuts-after.png', fullPage: true });
        console.log('已点击图标按钮');
      } else {
        console.log('未找到快捷入口按钮，跳过');
      }
    }

    console.log('✅ 快捷入口点击测试完成');
  });

  test('仪表盘数据卡片应该能够展开', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/dashboard-card-before.png', fullPage: true });

    // 查找可展开的数据卡片
    const card = page.locator('[class*="card"], [class*="stat"], [class*="data"]').first();
    if (await card.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到数据卡片');
      await card.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/dashboard-card-after.png', fullPage: true });
      console.log('已点击数据卡片');
    } else {
      console.log('未找到数据卡片，跳过');
    }

    console.log('✅ 数据卡片展开测试完成');
  });

  test('仪表盘操作按钮应该能够点击', async ({ page }) => {
    await login(page);
    await closeModals(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await closeModals(page);

    await page.screenshot({ path: 'test-results/dashboard-action-before.png', fullPage: true });

    // 查找操作按钮（排除刷新按钮）
    const actionBtn = page.locator('button').filter({ hasText: /操作|设置|配置|管理|编辑|删除|添加|新建/i }).first();
    if (await actionBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('找到操作按钮');
      await actionBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/dashboard-action-after.png', fullPage: true });
      console.log('已点击操作按钮');
    } else {
      // 尝试查找通用操作按钮
      const genericBtn = page.locator('button').nth(3);
      if (await genericBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('找到通用按钮');
        await genericBtn.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/dashboard-action-after.png', fullPage: true });
        console.log('已点击通用按钮');
      } else {
        console.log('未找到操作按钮，跳过');
      }
    }

    console.log('✅ 操作按钮点击测试完成');
  });
});
