import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 60000 }); // 1 minute timeout

test('test', async ({ page }) => {

  // Safe auto-click helper for "Log Out other devices" popup
  async function safeClick(locator) {
    try {
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      await locator.click();
      console.log("Popup detected → Logged out from other devices.");
    } catch (e) {
      console.log("No popup detected → continuing normally.");
    }
  }

  await page.goto('https://homie.meratutor.ai/login');

  await page.getByText('Sign in to your accountSign').click();
  await page.getByRole('textbox', { name: 'Enter your email or phone' }).click();
  await page.getByRole('textbox', { name: 'Enter your email or phone' }).fill('varun.gandhi@intellinez.com');

  await page.getByRole('textbox', { name: 'Enter your password' }).click();
  await page.getByRole('textbox', { name: 'Enter your password' }).fill('V@run@123');

  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  // Handle potential "Log Out other devices" popup
  await safeClick(page.getByRole('button', { name: 'Log Out other devices' }));

  await page.getByRole('navigation').getByText('Varun Gandhi').click();
  await page.getByRole('menu').getByRole('button', { name: 'Help & Support' }).click();
  await page.getByRole('link', { name: 'Help Videos' }).click();

  await page.getByRole('button', { name: 'Sign out' }).click();
});
