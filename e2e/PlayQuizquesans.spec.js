import { test, expect } from '@playwright/test';
test.describe('PlayQuiz.spec.js', () => {
  test.setTimeout(240_000);
  test('Kuizu play flow', async ({ page }) => {
    // Make headless behave more like a real browser
    await page.context().addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });
    // Helper: dismiss the cookie banner whenever it appears (blocks clicks in headless)
    const dismissCookies = async () => {
      const accept = page.getByRole('button', { name: /^Accept$/ });
      if (await accept.count().catch(() => 0)) {
        if (await accept.first().isVisible().catch(() => false)) {
          await accept.first().click({ trial: false }).catch(() => {});
        }
      }
    };
    // 1. Login
    await page.goto('https://homie.meratutor.ai/login', { waitUntil: 'domcontentloaded' });
    await dismissCookies();
    await page.getByRole('textbox', { name: 'Enter your email or phone' }).fill('varun.gandhi@intellinez.com');
    await page.getByRole('textbox', { name: 'Enter your password' }).fill('V@run@123');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    // 2. Wait for post-login redirect
    await page.waitForURL((url) => !/\/login$/.test(url.pathname), { timeout: 60_000 });
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await dismissCookies();
    // 3. Navigate directly to the Kuizu page
    await page.goto('https://homie.meratutor.ai/kuizu/f2e0906b-622a-431d-88c1-e749bf10d3ab', {
      waitUntil: 'domcontentloaded',
    });
    await dismissCookies();
    // Wait for the page body to actually render content
    await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 50, {
      timeout: 60_000,
    });
    await dismissCookies();
    // 4. Click "Play Kuizu"
    const playBtn = page.getByRole('button', { name: /play\s*kuizu|^play$|start/i }).first();
    await playBtn.waitFor({ state: 'visible', timeout: 190_000 });
    await expect(playBtn).toBeEnabled();
    await playBtn.click();
    // 5. Select the answer
    const answerBtn = page
      .getByRole('button', { name: /B\).*process of exercising/i })
      .first();
    await answerBtn.waitFor({ state: 'visible', timeout: 60_000 });
    await answerBtn.click();
    // 6. Confirm answer
    const confirmBtn = page.getByRole('button', { name: /confirm answer/i }).first();
    await confirmBtn.waitFor({ state: 'visible', timeout: 30_000 });
    await expect(confirmBtn).toBeEnabled();
    await confirmBtn.click();
    // 7. Let the result/animation settle
    await page.waitForTimeout(3000);
  });
});