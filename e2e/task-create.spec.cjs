const { expect, test } = require('@playwright/test');

function createUniqueUser() {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    email: `e2e-${suffix}@example.com`,
    password: 'e2e-pass-123456',
  };
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

test.describe('Web 端任务创建 E2E', () => {
  test('注册新用户后可以创建任务并打开详情 @smoke @critical', async ({ page }) => {
    const user = createUniqueUser();
    const taskTitle = `E2E 创建任务 ${Date.now()}`;
    const dueDate = formatDate(new Date());

    await test.step('注册新用户并进入主界面', async () => {
      await page.goto('/');
      await page.getByTestId('auth-switch-mode').click();
      await page.getByTestId('auth-email').fill(user.email);
      await page.getByTestId('auth-password').fill(user.password);
      await page.getByTestId('auth-submit').click();

      await expect(page.getByRole('button', { name: '所有任务' })).toBeVisible();
      await expect(page.getByText('任务清单')).toBeVisible();
    });

    await test.step('切换到所有任务视图并创建任务', async () => {
      await page.getByRole('button', { name: '所有任务' }).click();
      await page.getByTestId('open-add-task').click();
      await page.getByTestId('add-task-title-input').fill(taskTitle);
      await page.getByTestId('add-task-date-input').fill(dueDate);
      await page.getByTestId('add-task-submit').click();
    });

    await test.step('校验任务列表和详情面板', async () => {
      await expect(page.getByTestId('task-list-view').getByText(taskTitle, { exact: true })).toBeVisible();
      await expect(page.getByTestId('task-detail-panel')).toBeVisible();
      await expect(page.getByTestId('task-detail-title')).toHaveValue(taskTitle);
      await expect(page.getByTestId('task-detail-autosave-status')).toContainText('修改自动保存');
    });

    await test.step('刷新后任务仍然存在', async () => {
      await page.reload();
      await expect(page.getByTestId('task-list-view').getByText(taskTitle, { exact: true })).toBeVisible();
    });
  });
});
