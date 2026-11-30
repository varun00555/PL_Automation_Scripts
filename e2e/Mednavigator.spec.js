import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://www.mednavigator.com/');
  await page.getByRole('link', { name: 'Login' }).click();
});