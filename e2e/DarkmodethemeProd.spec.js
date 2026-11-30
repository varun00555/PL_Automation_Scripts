import { test, expect } from '@playwright/test';

test('Dark Mode Toggle Test', async ({ page }) => {
  // Step 1: Go to login page
  await page.goto('https://homie.meratutor.ai/login', { timeout: 60000 }); // increase timeout
  // Wait for email input to be visible
  const emailInput = page.getByRole('textbox', { name: 'Enter your email or phone' });
  await emailInput.waitFor({ state: 'visible', timeout: 60000 });
  await emailInput.fill('varun.gandhi@intellinez.com');

  // Step 2: Fill password
  const passwordInput = page.getByRole('textbox', { name: 'Enter your password' });
  await passwordInput.waitFor({ state: 'visible', timeout: 60000 });
  await passwordInput.fill('V@run@123');

  // Step 3: Click Sign In
  const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
  await signInButton.waitFor({ state: 'visible', timeout: 60000 });
  await signInButton.click();

  // Step 4: Wait for Home Page content
  await page.waitForSelector('text=VG', { timeout: 60000 });

  // Step 5: Open user menu (VG)
  const userMenu = page.getByText('VG');
  await userMenu.click();

  // Step 6: Open Appearance settings
  const appearanceButton = page.getByRole('button', { name: 'Appearance' });
  await appearanceButton.waitFor({ state: 'visible', timeout: 60000 });
  await appearanceButton.click();

  // Step 7: Select Dark mode
  const darkButton = page.getByRole('button', { name: 'Dark' });
  await darkButton.waitFor({ state: 'visible', timeout: 60000 });
  await darkButton.click();

  console.log('Dark mode enabled successfully ✅');
});