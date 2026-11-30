import { test, expect } from '@playwright/test';

test('Delete PDF', async ({ page }) => {

  await page.goto('https://homie.meratutor.ai/login');

  await page.getByRole('textbox', {
    name: 'Enter your email or phone'
  }).fill('varun.gandhi@intellinez.com');

  await page.getByRole('textbox', {
    name: 'Enter your password'
  }).fill('V@run@123');

  await page.getByRole('button', {
    name: 'Sign in',
    exact: true
  }).click();

  await page.waitForURL(/home/, {
    timeout: 60000
  });

  // Handle cookie popup
  const accept = page.getByRole('button', {
    name: 'Accept'
  });

  if (await accept.isVisible().catch(() => false)) {
    await accept.click();
  }

  // Open first course
  await Promise.all([
    page.waitForURL(/\/courses\//),
    page.getByRole('link', {
      name: 'Open Course'
    }).first().click()
  ]);

  // Debug
  console.log(await page.url());

  await page.screenshot({
    path: 'course.png',
    fullPage: true
  });

  // Pause to inspect
  await page.pause();

  // Check Upload PDF if it exists
  const uploadBtn = page.getByRole('button', {
    name: /Upload PDF/i
  });

  await expect(uploadBtn).toBeVisible({
    timeout: 60000
  });
}); 