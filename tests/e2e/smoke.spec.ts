import { expect, test } from '@playwright/test';

test('главная загружается и виден заголовок', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Добро пожаловать в DevMetrics/ })).toBeVisible();
});

test('навигация: Pomodoro открывается и таймер виден', async ({ page }) => {
  await page.goto('/pomodoro');
  await expect(page.getByRole('button', { name: /Старт/ })).toBeVisible();
  await expect(page.getByText(/25:00|24:5/)).toBeVisible();
});

test('навигация: TODO открывается, есть кнопка создать', async ({ page }) => {
  await page.goto('/todos');
  await expect(page.getByRole('button', { name: /Новая задача/ })).toBeVisible();
});

test('Cmd+K открывает командную палитру', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+K');
  await expect(page.getByPlaceholder(/Введите команду/)).toBeVisible();
});

test('GitHub-страница доступна (demo-mode)', async ({ page }) => {
  await page.goto('/github');
  await expect(page.getByRole('heading', { name: /GitHub Dashboard/ })).toBeVisible();
});
