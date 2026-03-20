const { expect, test } = require('@playwright/test');
const { createTaskFromUi, createUniqueUser, openAllTasks, registerUser, taskItem } = require('./helpers/app.cjs');

test.describe('Web 端任务状态 E2E', () => {
  test('完成任务后进入已完成分组 @critical', async ({ page }) => {
    const user = createUniqueUser('complete');
    const taskTitle = `E2E 完成任务 ${Date.now()}`;

    await registerUser(page, user);
    await openAllTasks(page);
    await createTaskFromUi(page, taskTitle);

    const taskRow = page.locator('[data-testid^="task-item-"]').filter({ hasText: taskTitle }).first();
    await Promise.all([
      page.waitForResponse(response =>
        response.url().includes('/api/tasks/') &&
        response.request().method() === 'PATCH' &&
        response.ok()
      ),
      taskRow.locator('[data-testid^="task-toggle-"]').click(),
    ]);

    await expect(page.getByTestId('task-group-已完成')).toBeVisible();
    await page.getByTestId('task-group-已完成').click();
    await expect(taskItem(page, taskTitle)).toBeVisible();
  });

  test('删除任务后列表中不再显示 @critical', async ({ page }) => {
    const user = createUniqueUser('delete');
    const taskTitle = `E2E 删除任务 ${Date.now()}`;

    await registerUser(page, user);
    await openAllTasks(page);
    await createTaskFromUi(page, taskTitle);

    await expect(taskItem(page, taskTitle)).toBeVisible();
    await Promise.all([
      page.waitForResponse(response =>
        response.url().includes('/api/tasks/') &&
        response.request().method() === 'DELETE' &&
        response.ok()
      ),
      page.getByTestId('task-detail-delete').click(),
    ]);

    await expect(taskItem(page, taskTitle)).toHaveCount(0);
    await expect(page.getByTestId('task-detail-panel')).toHaveCount(0);
  });
});
