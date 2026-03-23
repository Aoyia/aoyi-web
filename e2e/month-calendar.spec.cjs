const { expect, test } = require('@playwright/test');
const {
  addDays,
  createTaskViaApi,
  createUniqueUser,
  formatDate,
  getLists,
  getToken,
  registerUser,
  updateTaskViaApi,
} = require('./helpers/app.cjs');

function monthTitle(date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

test.describe('Web 端月历视图 E2E', () => {
  test('月历视图支持月份切换并打开轻量详情框 @critical', async ({ page, request }) => {
    const user = createUniqueUser('month-calendar');
    const now = new Date();
    const title = `月历任务-${Date.now()}`;

    await registerUser(page, user);
    const token = await getToken(page);
    const lists = await getLists(request, token);
    const inbox = lists.find(list => list.name === '收件箱') || lists[0];
    const task = await createTaskViaApi(request, token, {
      title,
      listId: inbox.id,
      dueDate: formatDate(now),
      dueTime: '09:00',
      priority: 2,
    });

    await page.reload();
    await page.getByTestId('sidebar-nav-month').click();
    await expect(page.getByTestId('month-calendar-view')).toBeVisible();
    await expect(page.getByText(monthTitle(now), { exact: true })).toBeVisible();
    await expect(page.getByText('周日')).toBeVisible();

    await page.getByTestId(`month-task-${task.id}`).click();
    await expect(page.getByTestId('month-quick-panel')).toBeVisible();

    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    await page.getByTestId('month-nav-next').click();
    await expect(page.getByText(monthTitle(nextMonth), { exact: true })).toBeVisible();

    await page.getByTestId('month-nav-today').click();
    await expect(page.getByText(monthTitle(now), { exact: true })).toBeVisible();
  });

  test('双击日期格可以创建任务 @critical', async ({ page }) => {
    const user = createUniqueUser('month-create');
    const now = new Date();
    const todayKey = formatDate(now);
    const title = `双击创建任务-${Date.now()}`;

    await registerUser(page, user);
    await page.getByTestId('sidebar-nav-month').click();
    await page.getByTestId(`month-cell-${todayKey}`).dblclick();

    await expect(page.getByTestId('month-create-dialog')).toBeVisible();
    await page.getByTestId('month-create-title').fill(title);
    await page.getByTestId('month-create-submit').click();

    await expect(page.getByTestId(`month-cell-${todayKey}`).getByText(title, { exact: true })).toBeVisible();
  });

  test('点击 +X more 进入单日列表并可打开右侧详情 @critical', async ({ page, request }) => {
    const user = createUniqueUser('month-more');
    const now = new Date();
    const dayKey = formatDate(now);

    await registerUser(page, user);
    const token = await getToken(page);
    const lists = await getLists(request, token);
    const inbox = lists.find(list => list.name === '收件箱') || lists[0];

    const tasks = await Promise.all([
      createTaskViaApi(request, token, { title: `单日任务A-${Date.now()}`, listId: inbox.id, dueDate: dayKey, dueTime: '09:00' }),
      createTaskViaApi(request, token, { title: `单日任务B-${Date.now()}`, listId: inbox.id, dueDate: dayKey, dueTime: '10:00' }),
      createTaskViaApi(request, token, { title: `单日任务C-${Date.now()}`, listId: inbox.id, dueDate: dayKey, dueTime: '11:00' }),
    ]);

    await page.reload();
    await page.getByTestId('sidebar-nav-month').click();
    await page.getByTestId(`month-more-${dayKey}`).click();

    await expect(page.getByTestId('month-day-view')).toBeVisible();
    await page.getByTestId(`day-task-${tasks[2].id}`).click();
    await expect(page.getByTestId('task-detail-panel')).toBeVisible();

    await page.getByTestId('month-day-back').click();
    await expect(page.getByTestId('month-calendar-view')).toBeVisible();
  });

  test('拖拽任务到新日期会更新 dueDate 并保留时间 @critical', async ({ page, request }) => {
    const user = createUniqueUser('month-drag');
    const now = new Date();
    const fromKey = formatDate(now);
    const toDate = addDays(now, 1);
    const toKey = formatDate(toDate);
    const title = `拖拽任务-${Date.now()}`;

    await registerUser(page, user);
    const token = await getToken(page);
    const lists = await getLists(request, token);
    const inbox = lists.find(list => list.name === '收件箱') || lists[0];
    const task = await createTaskViaApi(request, token, {
      title,
      listId: inbox.id,
      dueDate: fromKey,
      dueTime: '09:00',
    });

    await page.reload();
    await page.getByTestId('sidebar-nav-month').click();

    const source = page.getByTestId(`month-task-${task.id}`);
    const target = page.getByTestId(`month-cell-${toKey}`);
    await Promise.all([
      page.waitForResponse(response =>
        response.url().includes(`/tasks/${task.id}`) && response.request().method() === 'PATCH' && response.ok(),
      ),
      source.dragTo(target),
    ]);

    await expect(page.getByTestId(`month-cell-${toKey}`).getByText(title, { exact: true })).toBeVisible();
    await expect(page.getByTestId(`month-cell-${toKey}`).getByText('09:00', { exact: true })).toBeVisible();
    await expect(page.getByTestId(`month-cell-${fromKey}`).getByText(title, { exact: true })).toHaveCount(0);
  });

  test('显示已完成筛选可以持久化到刷新后 @critical', async ({ page, request }) => {
    const user = createUniqueUser('month-filter');
    const now = new Date();
    const todayKey = formatDate(now);
    const title = `已完成月历任务-${Date.now()}`;

    await registerUser(page, user);
    const token = await getToken(page);
    const lists = await getLists(request, token);
    const inbox = lists.find(list => list.name === '收件箱') || lists[0];
    const task = await createTaskViaApi(request, token, {
      title,
      listId: inbox.id,
      dueDate: todayKey,
      dueTime: '08:00',
    });

    await updateTaskViaApi(request, token, task.id, {
      completed: true,
      completedAt: new Date().toISOString(),
    });

    await page.reload();
    await page.getByTestId('sidebar-nav-month').click();
    await expect(page.getByText(title, { exact: true })).toBeVisible();

    await page.getByTestId('month-filter-button').click();
    await page.getByTestId('month-filter-show-completed').uncheck();
    await page.reload();
    await page.getByTestId('sidebar-nav-month').click();

    await expect(page.getByText(title, { exact: true })).toHaveCount(0);
  });
});
