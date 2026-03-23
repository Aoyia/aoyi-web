const { expect, test } = require('@playwright/test');
const {
  addDays,
  createTaskViaApi,
  createUniqueUser,
  formatDate,
  getLists,
  getToken,
  registerUser,
  taskItem,
} = require('./helpers/app.cjs');

test.describe('Web 端清单与视图 E2E', () => {
  test('创建清单后可以切换到该清单并创建任务 @critical', async ({ page }) => {
    const user = createUniqueUser('list');
    const listName = `项目清单-${Date.now()}`;
    const taskTitle = `清单任务-${Date.now()}`;

    await registerUser(page, user);
    await page.getByTestId('sidebar-open-add-list').click();
    await page.getByTestId('sidebar-list-name-input').fill(listName);
    await page.getByTestId('sidebar-create-list').click();

    await expect(page.getByRole('button', { name: listName })).toBeVisible();
    await page.getByRole('button', { name: listName }).click();
    await page.getByTestId('open-add-task').click();
    await page.getByTestId('add-task-title-input').fill(taskTitle);
    await page.getByTestId('add-task-submit').click();

    await expect(taskItem(page, taskTitle)).toBeVisible();
    await expect(page.getByTestId('task-detail-panel')).toBeVisible();
  });

  test('今天与最近7天视图按日期过滤任务 @critical', async ({ page, request }) => {
    const user = createUniqueUser('views');
    const now = new Date();
    const todayTitle = `今天任务-${Date.now()}`;
    const upcomingTitle = `最近7天任务-${Date.now()}`;
    const laterTitle = `八天后任务-${Date.now()}`;
    const overdueTitle = `逾期任务-${Date.now()}`;

    await registerUser(page, user);
    const token = await getToken(page);
    const lists = await getLists(request, token);
    const inbox = lists.find(list => list.name === '收件箱') || lists[0];

    await createTaskViaApi(request, token, {
      title: todayTitle,
      listId: inbox.id,
      dueDate: formatDate(now),
    });
    await createTaskViaApi(request, token, {
      title: upcomingTitle,
      listId: inbox.id,
      dueDate: formatDate(addDays(now, 3)),
    });
    await createTaskViaApi(request, token, {
      title: laterTitle,
      listId: inbox.id,
      dueDate: formatDate(addDays(now, 8)),
    });
    await createTaskViaApi(request, token, {
      title: overdueTitle,
      listId: inbox.id,
      dueDate: formatDate(addDays(now, -1)),
    });

    await page.reload();
    await page.getByTestId('sidebar-nav-today').click();
    await expect(taskItem(page, todayTitle)).toBeVisible();
    await expect(taskItem(page, overdueTitle)).toBeVisible();
    await expect(taskItem(page, upcomingTitle)).toHaveCount(0);
    await expect(taskItem(page, laterTitle)).toHaveCount(0);

    await page.getByTestId('sidebar-nav-upcoming').click();
    await expect(taskItem(page, upcomingTitle)).toBeVisible();
    await expect(taskItem(page, todayTitle)).toHaveCount(0);
    await expect(taskItem(page, overdueTitle)).toHaveCount(0);
    await expect(taskItem(page, laterTitle)).toHaveCount(0);
  });

  test('本月视图按自然月过滤任务并按日期分组 @critical', async ({ page, request }) => {
    const user = createUniqueUser('month-view');
    const now = new Date();
    const anotherDayOfMonth = new Date(now.getFullYear(), now.getMonth(), now.getDate() === 1 ? 2 : 1);
    const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 5);
    const todayTitle = `本月今天任务-${Date.now()}`;
    const monthTitle = `本月其他日期任务-${Date.now()}`;
    const nextMonthTitle = `下月任务-${Date.now()}`;
    const noDueTitle = `无日期任务-${Date.now()}`;

    await registerUser(page, user);
    const token = await getToken(page);
    const lists = await getLists(request, token);
    const inbox = lists.find(list => list.name === '收件箱') || lists[0];

    await createTaskViaApi(request, token, {
      title: todayTitle,
      listId: inbox.id,
      dueDate: formatDate(now),
    });
    await createTaskViaApi(request, token, {
      title: monthTitle,
      listId: inbox.id,
      dueDate: formatDate(anotherDayOfMonth),
    });
    await createTaskViaApi(request, token, {
      title: nextMonthTitle,
      listId: inbox.id,
      dueDate: formatDate(nextMonthDate),
    });
    await createTaskViaApi(request, token, {
      title: noDueTitle,
      listId: inbox.id,
    });

    await page.reload();
    await page.getByTestId('sidebar-nav-month').click();

    await expect(page.getByRole('heading', { name: '本月' })).toBeVisible();
    await expect(taskItem(page, todayTitle)).toBeVisible();
    await expect(taskItem(page, monthTitle)).toBeVisible();
    await expect(taskItem(page, nextMonthTitle)).toHaveCount(0);
    await expect(taskItem(page, noDueTitle)).toHaveCount(0);
    await expect(page.getByTestId('task-list-view').getByRole('button', { name: /今天/ })).toBeVisible();
  });
});
