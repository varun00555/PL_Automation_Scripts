import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://homie.meratutor.ai/login');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await page.getByRole('textbox', { name: 'Enter your email' }).click();
  await page.getByRole('textbox', { name: 'Enter your email' }).fill('1121231313');
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await page.getByRole('textbox', { name: 'Enter your email' }).dblclick();
  await page.getByRole('textbox', { name: 'Enter your email' }).fill('@yahoo.com');
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await page.getByRole('textbox', { name: 'Enter your email' }).click();
  await page.getByRole('textbox', { name: 'Enter your email' }).fill('I am Varun');
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await page.getByRole('textbox', { name: 'Enter your email' }).click();
  await page.getByRole('textbox', { name: 'Enter your email' }).fill('iamvarun@gmail.com');
  await page.getByRole('button', { name: 'Send reset link' }).click();
});