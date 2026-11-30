import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 60000 }); // 1 minute timeout

test('courses - imported from library (robust popup handling)', async ({ page }) => {

  // -------------------
  // Robust popup handler
  // -------------------
  async function handleLogoutPopup({ pollMs = 500, maxWaitMs = 5000 } = {}) {
    const popupButtonSelectors = [
      // primary expected texts (case-insensitive)
      /log out other devices/i,
      /\blogout\b/i, // fallback generic
    ];

    // common overlay / modal selectors seen on the app
    const overlaySelector = '.device-limit-modal, .modal-popup, [role="dialog"], .fixed.inset-0';

    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
      // check each candidate popup button
      for (const rx of popupButtonSelectors) {
        const btn = page.getByRole('button', { name: rx });
        if (await btn.isVisible().catch(() => false)) {
          console.log('STEP → Popup detected. Attempting to dismiss...');

          // try normal click
          try {
            await btn.click();
            console.log('STEP → Popup clicked (normal).');
          } catch (err1) {
            console.warn('STEP → Normal click failed, trying forced click...', String(err1));
            try {
              await btn.click({ force: true });
              console.log('STEP → Popup clicked (forced).');
            } catch (err2) {
              console.warn('STEP → Forced click failed, trying Escape...', String(err2));
              // fallback: press Escape to close modal
              await page.keyboard.press('Escape').catch(() => {});
              console.log('STEP → Sent Escape (fallback).');
            }
          }

          // wait for overlay to disappear
          const overlay = page.locator(overlaySelector);
          try {
            await overlay.waitFor({ state: 'detached', timeout: 7000 });
            console.log('STEP → Overlay removed (detached).');
          } catch {
            try {
              await overlay.waitFor({ state: 'hidden', timeout: 7000 });
              console.log('STEP → Overlay hidden.');
            } catch {
              console.warn('STEP → Overlay still present after attempts.');
            }
          }

          // one dismissal is enough — exit the function
          return;
        }
      }

      // not visible yet — wait a bit and retry
      await page.waitForTimeout(pollMs);
    }

    console.log('STEP → No popup detected within probe window — continuing.');
  }

  // -------------------
  // Test flow
  // -------------------
  console.log('STEP 1 → Opening login page...');
  await page.goto('https://homie.meratutor.ai/login');

  console.log('STEP 2 → Entering email...');
  await page.getByRole('textbox', { name: 'Enter your email or phone' }).fill('varun.gandhi@intellinez.com');

  console.log('STEP 3 → Entering password...');
  await page.getByRole('textbox', { name: 'Enter your password' }).fill('V@run@123');

  console.log('STEP 4 → Clicking Sign In...');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  // Wait for either profile or Courses link to appear (login completed)
  await Promise.race([
    page.getByRole('navigation').getByText('Varun Gandhi').waitFor({ state: 'visible', timeout: 10000 }),
    page.getByRole('link', { name: 'Courses', exact: true }).waitFor({ state: 'visible', timeout: 10000 })
  ]).catch(() => {
    console.warn('STEP → Dashboard indicator not visible yet — will still check popup.');
  });

  // Robustly handle the logout popup if it appears
  await handleLogoutPopup();

  // Ensure overlay is gone before continuing
  const overlay = page.locator('.device-limit-modal, .modal-popup, [role="dialog"], .fixed.inset-0');
  await overlay.waitFor({ state: 'hidden', timeout: 7000 }).catch(() => {
    console.warn('STEP → Overlay still present (timeout). Proceeding cautiously.');
  });

  // -------------------
  // Continue navigation
  // -------------------
  console.log('STEP 6 → Clicking Courses...');
  await page.getByRole('link', { name: 'Courses', exact: true }).click();

  console.log('STEP 7 → Clicking All Courses search...');
  await page.getByRole('textbox', { name: 'All Courses' }).click();

  console.log("STEP 8 → Selecting 'Imported from Library'...");
  await page.getByText('Imported from Library').click();

  console.log('✔ TEST COMPLETED SUCCESSFULLY');
});
