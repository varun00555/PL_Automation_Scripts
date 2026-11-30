import { test, expect } from '@playwright/test';

test('Stable Workbook Click', async ({ page }) => {

  await page.goto('https://homie.meratutor.ai/login');

  await page.getByRole('textbox', { name: 'Enter your email or phone' })
    .fill('varun.gandhi@intellinez.com');

  await page.getByRole('textbox', { name: 'Enter your password' })
    .fill('V@run@123');

  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await expect(page).toHaveURL(/home/);

  await Promise.all([
    page.waitForURL(/workbooks/),
    page.getByRole('link', { name: 'Workbooks' }).click(),
  ]);

  // ✅ Click first available workbook instead of hardcoded text
  const workbook = page.getByRole('link', { name: 'Workbook' }).first();

  await expect(workbook).toBeVisible();
  await workbook.click();

});