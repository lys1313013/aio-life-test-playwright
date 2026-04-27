import { test, expect } from '@playwright/test';

function isCriticalError(msg: string): boolean {
  // 网络/CDN/浏览器内置问题 -> 忽略
  const ignorePatterns = [
    'favicon',                          // 浏览器图标
    'chrome-extension',                  // 浏览器插件
    'moz-extension',                     // Firefox插件
    'webkit-moz-url',                   // 浏览器内部
    'Extension context invalidated',    // 插件上下文失效
    'net::ERR_NAME_NOT_RESOLVED',      // DNS 解析失败（浏览器内置）
    'net::ERR_FILE_NOT_FOUND',         // 文件不存在（扩展）
  ];
  
  // 业务错误 -> 报错
  const criticalPatterns = [
    'Error',                           // JS 原生错误
    'TypeError',                       // 类型错误
    'ReferenceError',                  // 引用错误
    'SyntaxError',                     // 语法错误
    '404',                            // 资源不存在（API）
    '500',                            // 服务器错误（API）
    'Failed to fetch',                 // 请求失败
    'NetworkError',                   // 网络错误
    'ECONNREFUSED',                  // 连接被拒绝
    'net::ERR',                      // 网络层面的错误（但排除上面忽略的）
    'Uncaught (in promise)',          // 未捕获的Promise错误
    'Unresolved',                    // 未处理的错误
    'Failed to load resource',        // 资源加载失败（可能是API）
    'API',                           // 明确是API错误
    ' Unauthorized',                  // 未授权
    'Internal Server Error',          // 服务器错误
    'Bad Request',                    // 请求错误
  ];
  
  // 先检查是否命中忽略项
  for (const p of ignorePatterns) {
    if (msg.includes(p)) return false;
  }
  
  // 再检查是否命中关键错误
  for (const p of criticalPatterns) {
    if (msg.includes(p)) return true;
  }
  
  return false;
}

test.describe('菜单导航测试', () => {
  test.setTimeout(120000); // 2分钟超时
  let consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors = [];
    const testPassword = process.env.TEST_PASSWORD || 'linyishan1313013';
    
    // 先登录
    await page.goto('/login');
    await page.waitForSelector('input', { timeout: 10000 });
    await page.locator('input').first().fill('test');
    await page.locator('input[type="password"]').first().fill(testPassword);
    await page.locator('button').filter({ hasText: /登.*录/ }).first().click();
    await page.waitForTimeout(3000);
    
    // 监听控制台错误
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
  });

  test('点击所有菜单不应该报错', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // 展开所有侧边栏菜单（如果需要）
    const collapseBtn = page.locator('button').filter({ hasText: /<</ }).first();
    if (await collapseBtn.isVisible()) {
      await collapseBtn.click();
      await page.waitForTimeout(500);
    }
    
    // 等待侧边栏渲染
    await page.waitForSelector('.ant-layout-sider', { timeout: 5000 }).catch(() => {});
    
    // 找所有菜单元素
    const menuItems = page.locator('.ant-menu-item, .ant-menu-submenu, aside li, [class*="sidebar"] li');
    const count = await menuItems.count();
    console.log(`找到 ${count} 个菜单元素`);
    
    // 打印菜单文本
    const menuTexts: string[] = [];
    for (let i = 0; i < Math.min(count, 30); i++) {
      try {
        const item = menuItems.nth(i);
        const text = (await item.textContent())?.trim() || '';
        if (text && text.length > 0 && text !== 'undefined') {
          menuTexts.push(text);
        }
      } catch (e) {
        continue;
      }
    }
    console.log(`菜单: ${menuTexts.slice(0, 20).join(' | ')}`);
    
    const clickedUrls: string[] = [];
    const errors: string[] = [];
    
    // 逐个点击菜单
    for (let i = 0; i < Math.min(count, 30); i++) {
      try {
        const item = menuItems.nth(i);
        const text = (await item.textContent())?.trim() || '';
        if (!text || text.length < 2) continue;
        
        console.log(`\n[${i + 1}] 点击: ${text}`);
        
        await item.click();
        await page.waitForTimeout(1000);
        
        const currentUrl = page.url();
        clickedUrls.push(currentUrl);
        console.log(`    URL: ${currentUrl}`);
        
        // 检查新产生的错误
        const beforeErrors = errors.length;
        for (const err of consoleErrors) {
          if (isCriticalError(err) && !errors.includes(err)) {
            errors.push(err);
          }
        }
        
        if (errors.length > beforeErrors) {
          const newErrors = errors.slice(beforeErrors);
          console.log(`    ⚠️ 报错: ${newErrors.join('; ')}`);
        } else {
          console.log(`    ✅ 无报错`);
        }
        
      } catch (e: any) {
        console.log(`    ❌ 失败: ${e.message?.slice(0, 80)}`);
      }
    }
    
    console.log(`\n========== 测试结果 ==========`);
    console.log(`点击菜单数: ${clickedUrls.length}`);
    console.log(`严重错误数: ${errors.length}`);
    if (errors.length > 0) {
      console.log(`错误列表:`);
      errors.forEach((e, i) => console.log(`  ${i + 1}. ${e}`));
    }
    
    // 验证：至少点击 3 个菜单
    expect(clickedUrls.length).toBeGreaterThan(3);
    // 验证：没有严重错误
    expect(errors.length).toBe(0);
  });
});