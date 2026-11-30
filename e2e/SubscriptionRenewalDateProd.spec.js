import { test, expect } from '@playwright/test';

test('Validate Subscription Details', async ({ page }) => {

  await test.step('🔐 Login Flow', async () => {

    await test.step('1️⃣ Open Login Page', async () => {
      await page.goto('https://homie.meratutor.ai/login');
    });

    await test.step('2️⃣ Enter Email', async () => {
      await page.getByRole('textbox', { name: 'Enter your email or phone' })
        .fill('varun.gandhi@intellinez.com');
    });

    await test.step('3️⃣ Enter Password', async () => {
      await page.getByRole('textbox', { name: 'Enter your password' })
        .fill('V@run@123');
    });

    await test.step('4️⃣ Click Login', async () => {
      await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    });

  });

  await test.step('📊 Dashboard Validation', async () => {

    await test.step('5️⃣ Verify Dashboard Loaded', async () => {
      await expect(page.locator('text=Varun Gandhi')).toBeVisible();
    });

  });

  await test.step('⚙️ Profile & Subscription', async () => {

    await test.step('6️⃣ Open Profile Menu', async () => {
      await page.locator('text=Varun Gandhi').click();
    });

    await test.step('7️⃣ Validate Subscription Info', async () => {
      const menu = page.locator('[role="menu"]');

      await expect(menu).toBeVisible();
      await expect(menu).toContainText('Credits');
      await expect(menu).toContainText('Upgrade');
 await page.getByText('Access Until').click();
    });

  });

});
