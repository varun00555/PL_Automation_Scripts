import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://homie.meratutor.ai/login');
  await page.getByRole('textbox', { name: 'Enter your email or phone' }).click();
  await page.getByRole('textbox', { name: 'Enter your email or phone' }).fill('varun.gandhi@intellinez.com');
  await page.getByRole('textbox', { name: 'Enter your password' }).click();
  await page.getByRole('textbox', { name: 'Enter your password' }).fill('1234');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
});