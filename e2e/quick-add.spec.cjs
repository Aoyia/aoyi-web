const { expect, test } = require('@playwright/test');
const { createUniqueUser, registerUser, taskItem } = require('./helpers/app.cjs');

test.describe('Web 端 QuickAdd E2E', () => {
  test('quickAdd 模式可以创建任务 @regression', async ({ page }) => {
    const user = createUniqueUser('quickadd');
    const taskTitle = `QuickAdd 任务 ${Date.now()}`;

    await registerUser(page, user);
    await page.goto('/?quickAdd=1');

    await page.getByTestId('quick-add-input').fill(taskTitle);
    await page.getByTestId('quick-add-submit').click();
    await expect(page.getByTestId('quick-add-input')).toHaveValue('');

    await page.goto('/');
    await page.getByRole('button', { name: '所有任务' }).click();
    await expect(taskItem(page, taskTitle)).toBeVisible();
  });
});
