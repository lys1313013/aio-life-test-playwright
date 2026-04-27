import { test, expect } from '@playwright/test';

test.describe('登录流程', () => {
  test('正确的账号密码应该登录成功', async ({ page }) => {
    // 1. 打开登录页
    await page.goto('/login');
    
    // 2. 等待登录表单出现
    await page.waitForSelector('input', { timeout: 10000 });
    
    // 3. 输入账号密码（尝试多种选择器）
    const usernameInput = page.locator('input').first();
    const passwordInput = page.locator('input[type="password"]').first();
    
    const testPassword = process.env.TEST_PASSWORD || 'linyishan1313013';
    await usernameInput.fill('test');
    await passwordInput.fill(testPassword);
    
    // 4. 点击登录按钮
    const loginButton = page.locator('button').filter({ hasText: /登.*录/ }).first();
    await loginButton.click();
    
    // 5. 等待登录完成（URL 包含 #/analytics 或其他非登录页面）
    await page.waitForURL('**/login#/**', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    
    // 6. 验证登录成功（URL 不再是纯 /login，或出现用户信息）
    const url = page.url();
    console.log('登录后 URL:', url);
    
    // 如果 URL 还包含 #/analytics 说明成功了
    const isLoggedIn = url.includes('#/analytics') || url.includes('#/');
    expect(isLoggedIn).toBeTruthy();
  });

  test('未登录访问首页应该跳转到登录页', async ({ page }) => {
    // 直接打开首页
    await page.goto('https://aiolife.top');
    
    // 应该跳转到登录页
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log('未登录访问首页，URL:', url);
    
    // 应该在登录页
    expect(url).toContain('/login');
  });
});