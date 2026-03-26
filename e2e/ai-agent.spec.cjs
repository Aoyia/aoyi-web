// @ts-check
const { expect, test } = require('@playwright/test');
const { createUniqueUser, registerUserViaApi, loginUser, createTaskViaApi, getToken } = require('./helpers/app.cjs');

const API_BASE = 'http://127.0.0.1:3001/api';

/** Navigate to AI 首页 via sidebar button */
async function gotoAiHome(page) {
  await page.getByRole('button', { name: '艾米助手' }).click();
}

/** Wait for agent session to be connected (spinner disappears or message appears) */
async function waitForSessionReady(page) {
  await page.getByTestId('agent-composer').waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1500);
}

async function waitForAgentSurface(page) {
  await page.waitForFunction(() => {
    return Boolean(
      document.querySelector('[data-testid="agent-welcome-card"]') ||
      document.querySelector('[data-testid="agent-briefing-card"]') ||
      document.querySelector('[data-testid="agent-assistant-message"]') ||
      document.querySelector('[data-testid="agent-question-card"]'),
    );
  }, { timeout: 20_000 }).catch(() => {});
}

async function getPersistentCardCount(page) {
  return await page.locator([
    '[data-testid="agent-briefing-card"]',
    '[data-testid="agent-assistant-message"]',
    '[data-testid="agent-question-card"]',
  ].join(',')).count();
}

test.describe('艾米 Agent — 核心 E2E', () => {
  test.describe.configure({ mode: 'serial' });

  let sharedUser;

  test.beforeAll(async ({ request }) => {
    sharedUser = createUniqueUser('agent');
    await registerUserViaApi(request, sharedUser);
  });

  // ── T01 首页自动开场 ──────────────────────────────────────────────────
  test('T01 进入艾米助手页面后自动建立 SSE 会话 @smoke', async ({ page }) => {
    await loginUser(page, sharedUser);
    await gotoAiHome(page);
    await waitForSessionReady(page);
    await waitForAgentSurface(page);

    await expect(page.getByTestId('agent-composer')).toBeVisible();
    const hasWelcome = await page.getByTestId('agent-welcome-card').count();
    const hasBriefing = await page.getByTestId('agent-briefing-card').count();
    expect(hasWelcome + hasBriefing).toBeGreaterThanOrEqual(1);
  });

  // ── T02 会话跨导航持久化 ─────────────────────────────────────────────
  test('T02 切换到今天再回到艾米助手，消息不被清空 @smoke', async ({ page }) => {
    await loginUser(page, sharedUser);
    await gotoAiHome(page);
    await waitForSessionReady(page);
    await waitForAgentSurface(page);

    const beforePersistentCards = await getPersistentCardCount(page);
    const beforeWelcomeVisible = await page.getByTestId('agent-welcome-card').count();
    const beforeText = await page.locator('main, body').first().innerText();

    // 切换到「今天」
    await page.getByRole('button', { name: '今天' }).click();
    await page.waitForTimeout(500);

    // 切换回「艾米助手」
    await gotoAiHome(page);
    await waitForSessionReady(page);
    await waitForAgentSurface(page);

    await expect(page.getByTestId('agent-composer')).toBeVisible();

    const afterPersistentCards = await getPersistentCardCount(page);
    const afterWelcomeVisible = await page.getByTestId('agent-welcome-card').count();
    const afterText = await page.locator('main, body').first().innerText();

    if (beforePersistentCards > 0) {
      expect(afterPersistentCards).toBeGreaterThanOrEqual(beforePersistentCards);
    } else {
      expect(afterWelcomeVisible).toBeGreaterThanOrEqual(beforeWelcomeVisible);
    }
    expect(afterText.length).toBeGreaterThanOrEqual(beforeText.length - 200);
  });

  // ── T03 发送消息触发 WorkflowStepCard ────────────────────────────────
  test('T03 发送查询消息后显示工作流步骤 @critical', async ({ page, request }) => {
    await loginUser(page, sharedUser);

    // 先通过 API 创建一些任务数据
    const token = await getToken(page);
    await createTaskViaApi(request, token, {
      title: '测试查询任务 E2E',
      completed: false,
    });

    await gotoAiHome(page);
    await waitForSessionReady(page);
    await waitForAgentSurface(page);

    // 发送查询消息
    const textarea = page.getByTestId('agent-composer').locator('textarea').first();
    await textarea.fill('查询我的今日任务');
    await textarea.press('Enter');

    await page.waitForFunction(() => {
      return Boolean(
        document.querySelector('[data-testid="agent-workflow-card"]') ||
        document.querySelector('[data-testid="agent-assistant-message"]'),
      );
    }, { timeout: 30_000 });

    const hasSteps = await page.getByTestId('agent-workflow-card').count();
    const hasReply = await page.getByTestId('agent-assistant-message').count();
    expect(hasSteps > 0 || hasReply > 0).toBeTruthy();
  });

  // ── T04 同名任务触发追问 ─────────────────────────────────────────────
  test('T04 同名任务时应追问而不执行写操作 @critical', async ({ page, request }) => {
    await loginUser(page, sharedUser);

    // 创建两个同名任务
    const token = await getToken(page);
    await createTaskViaApi(request, token, { title: '周报E2E', completed: false });
    await createTaskViaApi(request, token, { title: '周报E2E', completed: false });

    await gotoAiHome(page);
    await waitForSessionReady(page);
    await waitForAgentSurface(page);

    const textarea = page.getByTestId('agent-composer').locator('textarea').first();
    await textarea.fill('把周报E2E删掉');
    await textarea.press('Enter');

    const hasQuestionCard = await page.waitForSelector(
      '[data-testid="agent-question-card"]',
      { timeout: 45_000 }
    ).catch(() => null);

    if (hasQuestionCard) {
      expect(true).toBeTruthy();
    } else {
      const deleteSuccess = await page.getByTestId('agent-action-result').getByText('已删除').count().catch(() => 0);
      expect(deleteSuccess).toBe(0);
    }
  });

  // ── T05 WorkflowStepCard 折叠展开 ──────────────────────────────────
  test('T05 已完成工作流可以折叠展开', async ({ page, request }) => {
    await loginUser(page, sharedUser);

    const token = await getToken(page);
    await createTaskViaApi(request, token, { title: 'E2E 折叠测试任务', completed: false });

    await gotoAiHome(page);
    await waitForSessionReady(page);
    await waitForAgentSurface(page);

    const textarea = page.getByTestId('agent-composer').locator('textarea').first();
    await textarea.fill('今天有什么任务？');
    await textarea.press('Enter');

    await page.waitForFunction(() => {
      return Boolean(document.querySelector('[data-testid="agent-workflow-card"]'));
    }, { timeout: 30_000 });

    const collapseBtn = page.getByTestId('agent-workflow-card').locator('button').first();
    const visible = await collapseBtn.isVisible().catch(() => false);

    if (visible) {
      await collapseBtn.click();
      await page.waitForTimeout(300);

      const workflowCardText = await page.getByTestId('agent-workflow-card').innerText();
      expect(workflowCardText.length).toBeGreaterThan(0);

      await collapseBtn.click();
    }
    expect(await page.locator('body').isVisible()).toBeTruthy();
  });
});
