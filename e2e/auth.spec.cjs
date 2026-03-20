const { expect, test } = require('@playwright/test');
const { createUniqueUser, loginUser, registerUserViaApi } = require('./helpers/app.cjs');

test.describe('Web 端认证 E2E', () => {
  test('注册新用户后进入主界面 @smoke', async ({ page }) => {
    const user = createUniqueUser('register');

    await page.goto('/');
    await page.getByTestId('auth-switch-mode').click();
    await page.getByTestId('auth-email').fill(user.email);
    await page.getByTestId('auth-password').fill(user.password);
    await page.getByTestId('auth-submit').click();

    await expect(page.getByText('任务清单')).toBeVisible();
    await expect(page.getByRole('button', { name: '今天' })).toBeVisible();
    await expect(page.getByRole('button', { name: '所有任务' })).toBeVisible();
  });

  test('已有用户可以登录进入主界面 @smoke', async ({ page, request }) => {
    const user = createUniqueUser('login');
    await registerUserViaApi(request, user);

    await loginUser(page, user);

    await expect(page.getByText('任务清单')).toBeVisible();
    await expect(page.getByRole('button', { name: '所有任务' })).toBeVisible();
  });
});
