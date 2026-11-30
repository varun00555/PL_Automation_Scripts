import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 60000 }); // 1-minute timeout

test('courses navigation with strong popup handling', async ({ page }) => {

  // --- ROBUST POPUP HANDLER ---
  async function handleLogoutPopup() {
    const popupButton = page.getByRole('button', { name: /log out other devices/i });
    const overlay = page.locator('.device-limit-modal, .modal-popup, [role="dialog"]');

    console.log("STEP 5 → Checking for logout popup...");

    try {
      await popupButton.waitFor({ state: 'visible', timeout: 5000 });

      console.log("➡ Popup detected → Attempting click...");

      try {
        await popupButton.click();
      } catch {
        await popupButton.click({ force: true });
      }

      // Small delay after popup click
      await page.waitForTimeout(800);

      try {
        await overlay.waitFor({ state: 'detached', timeout: 7000 });
      } catch {
        await overlay.waitFor({ state: 'hidden', timeout: 7000 });
      }

      // Small stabilization delay
      await page.waitForTimeout(500);

    } catch {
      console.log("➡ No popup detected → continuing workflow.");
    }
  }

  // -------------------------
  // LOGIN PROCESS
  // -------------------------

  console.log("STEP 1 → Opening login page...");
  await page.goto('https://homie.meratutor.ai/login');
  await page.waitForTimeout(800);

  console.log("STEP 2 → Entering email...");
  await page.getByRole('textbox', { name: 'Enter your email or phone' })
           .fill('varun.gandhi@intellinez.com');
  await page.waitForTimeout(500);

  console.log("STEP 3 → Entering password...");
  await page.getByRole('textbox', { name: 'Enter your password' })
           .fill('V@run@123');
  await page.waitForTimeout(500);

  console.log("STEP 4 → Clicking Sign In...");
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  // Wait for navigation to settle
//  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(10000);

  // --- Handle popup if exists ---
  await handleLogoutPopup();

  // -------------------------
  // NAVIGATION AFTER LOGIN
  // -------------------------

  console.log("STEP 6 → Clicking Courses...");
  await page.getByRole('link', { name: 'Courses', exact: true }).click();
  await page.waitForTimeout(800);

  console.log("STEP 7 → Clicking All Courses search...");
  await page.getByRole('textbox', { name: 'All Courses' }).click();
  await page.waitForTimeout(500);

  console.log("STEP 8 → Selecting 'Created by You' option...");
  await page.getByText('Created by You').click();
  await page.waitForTimeout(800);

  console.log("✔ TEST COMPLETED SUCCESSFULLY");
});
