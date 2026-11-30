import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://homie.meratutor.ai/login');
  await page.getByRole('link', { name: 'Sign up' }).click();
  await page.getByRole('button', { name: 'Sign up with Google' }).click();
});