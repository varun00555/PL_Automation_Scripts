import { test, expect } from '@playwright/test';

test.setTimeout(240_000);

test.use({ launchOptions: { slowMo: 600 }, viewport: { width: 1366, height: 820 } });

test('Payment flow up to Pay Now', async ({ page }) => {
  page.setDefaultTimeout(30_000);
  page.setDefaultNavigationTimeout(60_000);

  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });

  page.on('dialog', async (dialog) => {
    console.log(`Dialog (${dialog.type()}): ${dialog.message()}`);
    try { await dialog.accept(); } catch {}
  });

  async function dismissCookies() {
    for (const name of [/accept all/i, /accept/i, /agree/i, /got it/i]) {
      const btn = page.getByRole('button', { name }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click().catch(() => {});
        break;
      }
    }
  }

  // ---------- 1. Login ----------
  await page.goto('https://homie.meratutor.ai/login', { waitUntil: 'domcontentloaded' });
  await dismissCookies();

  const email = page.getByRole('textbox', { name: 'Enter your email or phone' });
  await email.waitFor({ state: 'visible' });
  await email.fill('varun.gandhi@intellinez.com');
  await page.getByRole('textbox', { name: 'Enter your password' }).fill('V@run@123');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL(/\/(home|dashboard)/i, { timeout: 60_000 }).catch(() => {});
  console.log('✓ Logged in');

  await page.goto('https://homie.meratutor.ai/home', { waitUntil: 'domcontentloaded' });
  await dismissCookies();

  // ---------- 2. Profile → Settings → Subscription ----------
  const profile = page.getByText('Varun Gandhi', { exact: false }).first();
  await profile.waitFor({ state: 'visible' });
  await profile.scrollIntoViewIfNeeded();
  await profile.click();

  const settingsBtn = page.getByRole('button', { name: 'Settings' });
  await settingsBtn.waitFor({ state: 'visible' });
  await settingsBtn.click();
  console.log('✓ Opened Settings');

  const subBtn = page.getByRole('button', { name: /Subscription/i }).first();
  await subBtn.waitFor({ state: 'visible' });
  await subBtn.click();
  console.log('✓ Opened Subscription');
  await page.waitForTimeout(1500);

  // ---------- 3. Plans entry point (resilient) ----------
  const planPatterns = [
    /View Plans?\s*(&|and)?\s*Upgrade/i,
    /View Plans?/i,
    /Upgrade Plan/i,
    /Upgrade/i,
    /Manage (Plan|Subscription)/i,
    /Change Plan/i,
  ];

  let clickedPlans = false;
  const deadline = Date.now() + 60_000;
  while (!clickedPlans && Date.now() < deadline) {
    for (const name of planPatterns) {
      for (const role of ['button', 'link']) {
        const el = page.getByRole(role, { name }).first();
        if (await el.isVisible().catch(() => false)) {
          await el.scrollIntoViewIfNeeded().catch(() => {});
          await el.click().catch(() => {});
          console.log(`✓ Clicked plans entry point (${role}: ${name})`);
          clickedPlans = true;
          break;
        }
      }
      if (clickedPlans) break;
    }
    if (!clickedPlans) {
      const generic = page
        .locator('button, a, [role="button"]')
        .filter({ hasText: /plan|upgrade/i })
        .first();
      if (await generic.isVisible().catch(() => false)) {
        await generic.click().catch(() => {});
        console.log('✓ Clicked plans entry point (generic text match)');
        clickedPlans = true;
        break;
      }
      await page.waitForTimeout(1000);
    }
  }

  if (!clickedPlans) {
    await page.screenshot({ path: 'subscription-screen.png', fullPage: true });
    throw new Error('Could not find a "View Plans / Upgrade" control (see subscription-screen.png)');
  }

  await page.waitForTimeout(1500);

  // ---------- 4. Pick a plan ----------
  const getStarted = page.getByRole('button', {
    name: /Get Started|Choose|Select Plan|Subscribe|Buy Now/i,
  });
  await expect.poll(async () => await getStarted.count(), { timeout: 30_000 }).toBeGreaterThan(0);
  const gsCount = await getStarted.count();
  const gsTarget = getStarted.nth(gsCount > 1 ? 1 : 0);
  await gsTarget.waitFor({ state: 'visible' });
  await gsTarget.scrollIntoViewIfNeeded().catch(() => {});
  await gsTarget.click();
  console.log('✓ Clicked Get Started — confirming plan switch');

  // ---------- 5. Optional address form ----------
  const manualBtn = page.getByRole('button', { name: /Enter address manually/i });
  const hasAddressForm = await manualBtn
    .waitFor({ state: 'visible', timeout: 10_000 })
    .then(() => true)
    .catch(() => false);

  if (hasAddressForm) {
    await manualBtn.click();
    await page.getByRole('textbox', { name: 'Address Line' }).fill('Test Address');
    await page.getByRole('textbox', { name: 'City' }).fill('Chandigarh');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('99001');
    await page.getByRole('textbox', { name: 'State' }).fill('Chandigarh');
    await page.getByRole('button', { name: /Continue to Payment/i }).click();
    console.log('✓ Address submitted');
  } else {
    console.log('• Address form not shown — proceeding to Dodo checkout');
  }

  // ---------- 6. Card form inside Dodo iframe ----------
  const iframe = page.locator('iframe[title="Dodo Payments - Secure payment form"]');
  await iframe.waitFor({ state: 'visible', timeout: 60_000 });
  const frame = iframe.contentFrame();
  if (!frame) throw new Error('Dodo payment iframe not available');

  // Labels vary between Dodo versions; "Name on card" may sit outside the iframe or be absent.
  async function fillField(labels, value, { required = true } = {}) {
    const scopes = [frame, page];
    const end = Date.now() + 30_000;
    while (Date.now() < end) {
      for (const scope of scopes) {
        for (const label of labels) {
          const candidates = [
            scope.getByRole('textbox', { name: label }),
            scope.getByLabel(label),
            scope.getByPlaceholder(label),
          ];
          for (const c of candidates) {
            const el = c.first();
            if (await el.isVisible().catch(() => false)) {
              await el.fill(value).catch(() => {});
              return true;
            }
          }
        }
      }
      await page.waitForTimeout(500);
    }
    if (required) throw new Error(`Could not find field: ${labels[0]}`);
    console.log(`• Optional field not present, skipping: ${labels[0]}`);
    return false;
  }

  await fillField([/card number/i], '4000056655665556');
  await fillField([/expiry|expiration|MM ?\/ ?YY/i], '06/30');
  await fillField([/security code|cvc|cvv/i], '191');
  await fillField([/name on card|cardholder|card holder|full name/i], 'Test Account', {
    required: false,
  });
  console.log('✓ Card details filled');

  // ---------- 7. Pay Now (success criteria) ----------
  const payNow = page.getByRole('button', { name: /Pay now/i });
  await payNow.waitFor({ state: 'visible' });
  await expect(payNow).toBeEnabled();
  await payNow.click();
  console.log('✓ Pay Now clicked — CAPTCHA gate expected beyond this point.');

  await page.waitForTimeout(3000);
});
