import { test, expect } from '@playwright/test';

test('Login and Logout Test', async ({ page }) => {

  console.log('Step 1: Opening login page...');
  await page.goto('https://homie.meratutor.ai/login');

  await page.waitForTimeout(1000); // small 1 second delay

  console.log('Step 2: Entering email...');
  await page.getByRole('textbox', { name: 'Enter your email or phone' })
    .fill('varun.gandhi@intellinez.com');

  await page.waitForTimeout(500); // small delay

  console.log('Step 3: Entering password...');
  await page.getByRole('textbox', { name: 'Enter your password' })
    .fill('V@run@123');

  await page.waitForTimeout(500);

  console.log('Step 4: Clicking Sign In...');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await page.waitForTimeout(2000); // wait for dashboard load

  console.log('Step 5: Clicking profile name...');
  await page.getByRole('navigation')
    .getByText('Varun Gandhi')
    .click();

  await page.waitForTimeout(500);

  console.log('Step 6: Clicking Sign Out...');
  await page.getByRole('button', { name: 'Sign out' }).click();

  console.log('Test Completed Successfully');
});
