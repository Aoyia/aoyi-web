const { expect, test } = require('@playwright/test');
const { createTaskFromUi, createUniqueUser, formatDate, openAllTasks, registerUser, taskItem } = require('./helpers/app.cjs');

test.describe('Web 端任务编辑 E2E', () => {
  test('编辑任务标题、日期、标签、子任务后刷新仍保留 @critical', async ({ page }) => {
    const user = createUniqueUser('edit');
    const originalTitle = `E2E 编辑前 ${Date.now()}`;
    const updatedTitle = `E2E 编辑后 ${Date.now()}`;
    const tomorrow = formatDate(new Date(Date.now() + 86400000));

    await registerUser(page, user);
    await openAllTasks(page);
    await createTaskFromUi(page, originalTitle);
    await expect(taskItem(page, originalTitle)).toBeVisible();

    await Promise.all([
      page.waitForResponse(response =>
        response.url().includes('/api/tasks/') &&
        response.request().method() === 'PATCH' &&
        response.ok()
      ),
      page.getByTestId('task-detail-title').fill(updatedTitle),
    ]);

    await Promise.all([
      page.waitForResponse(response =>
        response.url().includes('/api/tasks/') &&
        response.request().method() === 'PATCH' &&
        response.ok()
      ),
      page.getByTestId('task-detail-due-date').fill(tomorrow),
    ]);

    await page.getByTestId('task-detail-add-tag').click();
    await page.getByTestId('task-detail-new-tag').fill('重要');
    await Promise.all([
      page.waitForResponse(response =>
        response.url().includes('/api/tasks/') &&
        response.request().method() === 'PATCH' &&
        response.ok()
      ),
      page.getByTestId('task-detail-new-tag').press('Enter'),
    ]);

    await page.getByTestId('task-detail-new-subtask').fill('补充子任务');
    await Promise.all([
      page.waitForResponse(response =>
        response.url().includes('/api/tasks/') &&
        response.request().method() === 'PATCH' &&
        response.ok()
      ),
      page.getByTestId('task-detail-new-subtask').press('Enter'),
    ]);

    await expect(taskItem(page, updatedTitle)).toBeVisible();
    await page.reload();

    await openAllTasks(page);
    await expect(taskItem(page, updatedTitle)).toBeVisible();
    await taskItem(page, updatedTitle).click();
    const detailPanel = page.getByTestId('task-detail-panel');
    await expect(detailPanel.getByTestId('task-detail-title')).toHaveValue(updatedTitle);
    await expect(detailPanel.getByText('#重要')).toBeVisible();
    await expect(detailPanel.getByText('补充子任务')).toBeVisible();
  });
});
