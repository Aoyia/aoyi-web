const API_BASE_URL = 'http://127.0.0.1:3001/api';

function createUniqueUser(prefix = 'e2e') {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    email: `${prefix}-${suffix}@example.com`,
    password: 'e2e-pass-123456',
  };
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(baseDate, days) {
  const next = new Date(baseDate);
  next.setDate(next.getDate() + days);
  return next;
}

async function registerUser(page, user) {
  await page.goto('/');
  await page.getByTestId('auth-switch-mode').click();
  await page.getByTestId('auth-email').fill(user.email);
  await page.getByTestId('auth-password').fill(user.password);
  await page.getByTestId('auth-submit').click();
  await page.getByRole('button', { name: '所有任务' }).waitFor();
}

async function loginUser(page, user) {
  await page.goto('/');
  await page.getByTestId('auth-email').fill(user.email);
  await page.getByTestId('auth-password').fill(user.password);
  await page.getByTestId('auth-submit').click();
  await page.getByRole('button', { name: '所有任务' }).waitFor();
}

async function registerUserViaApi(request, user) {
  const response = await request.post(`${API_BASE_URL}/auth/register`, {
    data: { email: user.email, password: user.password },
  });
  if (!response.ok()) {
    throw new Error(`registerUserViaApi failed with ${response.status()}`);
  }
  return response.json();
}

async function getToken(page) {
  const token = await page.evaluate(() => window.localStorage.getItem('aoyi_token'));
  if (!token) {
    throw new Error('Missing auth token in localStorage');
  }
  return token;
}

async function getLists(request, token) {
  const response = await request.get(`${API_BASE_URL}/lists`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok()) {
    throw new Error(`getLists failed with ${response.status()}`);
  }
  return response.json();
}

async function createTaskViaApi(request, token, task) {
  const response = await request.post(`${API_BASE_URL}/tasks`, {
    headers: { Authorization: `Bearer ${token}` },
    data: task,
  });
  if (!response.ok()) {
    throw new Error(`createTaskViaApi failed with ${response.status()}`);
  }
  return response.json();
}

async function updateTaskViaApi(request, token, taskId, task) {
  const response = await request.patch(`${API_BASE_URL}/tasks/${taskId}`, {
    headers: { Authorization: `Bearer ${token}` },
    data: task,
  });
  if (!response.ok()) {
    throw new Error(`updateTaskViaApi failed with ${response.status()}`);
  }
  return response.json();
}

async function openAllTasks(page) {
  await page.getByRole('button', { name: '所有任务' }).click();
}

async function createTaskFromUi(page, taskTitle, options = {}) {
  const { dueDate = '', dueTime = '', listLabel } = options;
  await page.getByTestId('open-add-task').click();
  await page.getByTestId('add-task-title-input').fill(taskTitle);
  if (dueDate) {
    await page.getByTestId('add-task-date-input').fill(dueDate);
  }
  if (dueTime) {
    await page.getByTestId('add-task-time-input').fill(dueTime);
  }
  if (listLabel) {
    await page.getByTestId('add-task-list-select').selectOption({ label: listLabel });
  }
  await page.getByTestId('add-task-submit').click();
}

function taskItem(page, taskTitle) {
  return page.getByTestId('task-list-view').getByText(taskTitle, { exact: true });
}

module.exports = {
  addDays,
  createTaskFromUi,
  createTaskViaApi,
  createUniqueUser,
  formatDate,
  getLists,
  getToken,
  loginUser,
  openAllTasks,
  registerUser,
  registerUserViaApi,
  taskItem,
  updateTaskViaApi,
};
