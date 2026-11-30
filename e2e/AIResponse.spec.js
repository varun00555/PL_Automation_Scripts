import { test, expect } from '@playwright/test';

const ERROR_MESSAGES = [
  "The AI is a little overwhelmed at the moment and couldn't process your request. Please try again in a moment.",
  "Oops! We hit a glitch while processing your request. Our team is looking into it – please try again later",
];

test.describe('AIResponse.spec.js', () => {
  test.setTimeout(180_000);
  test('Verify AI Chat Response Functionality', async ({ page }) => {
    // 1. Login
    await page.goto('https://homie.meratutor.ai/login');
    await page.getByRole('textbox', { name: 'Enter your email or phone' }).fill('varun.gandhi@intellinez.com');
    await page.getByRole('textbox', { name: 'Enter your password' }).fill('V@run@123');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    // 2. Wait for home + auth session to be fully hydrated, then go to Courses
    await page.waitForURL(/\/home/, { timeout: 30_000 });
    await page.waitForFunction(
      () => Object.keys(localStorage).some(k => /auth|token|session/i.test(k) && (localStorage.getItem(k) || '').length > 20),
      null, { timeout: 30_000 }
    );
    await page.waitForTimeout(2000); // let auth context settle so route guard doesn't bounce

    // Retry the Courses click — must STAY on /courses (app bounces back to /home a few seconds later)
    const courseTile = page.getByRole('link', { name: /Software Testing/i }).first();
    let onCourses = false;
    for (let i = 1; i <= 6 && !onCourses; i++) {
      await page.getByRole('link', { name: 'Courses', exact: true }).click();
      try {
        await page.waitForURL(/\/courses/, { timeout: 10_000 });
        await courseTile.waitFor({ state: 'visible', timeout: 10_000 });
        await page.waitForTimeout(4000);
        if (/\/courses/.test(page.url())) {
          onCourses = true;
        } else {
          console.log(`Attempt ${i}: bounced back to ${page.url()}, retrying...`);
          await page.waitForTimeout(3000);
        }
      } catch {
        console.log(`Attempt ${i}: never reached stable /courses (now ${page.url()}), retrying...`);
        await page.waitForTimeout(3000);
      }
    }
    if (!onCourses) throw new Error('Bounced back from /courses every time');

    // Course tile
    await courseTile.click();

    // 3. Open chapter
    await page.getByRole('link', { name: /unit-4-defect-management/i }).click();

    // 4. Open Chat tab
    await page.getByRole('button', { name: 'Chat' }).click();

    // 5. Capture existing assistant message count
    const assistantLocator = page.locator(
      '[data-message-role="assistant"], [data-role="assistant"], .assistant-message, .message-assistant'
    );
    const beforeCount = await assistantLocator.count();

    // 6. Send the question
    const input = page.getByRole('textbox', { name: 'Ask a question...' });
    await input.click();
    await input.fill('What is Bug in simple one line?');

    const sendByRole = page.getByRole('button', { name: /send/i });
    if (await sendByRole.count()) {
      await sendByRole.first().click();
    } else {
      await page.locator('button.rounded-full.bg-blue-600').last().click();
    }

    // 7. Wait for a NEW assistant message
    await expect
      .poll(async () => await assistantLocator.count(), {
        timeout: 90_000,
        intervals: [1000, 2000, 3000],
      })
      .toBeGreaterThan(beforeCount);

    // 8. Wait for streaming to finish — stable text for 3 polls
    const latest = assistantLocator.last();
    let lastText = '';
    let stable = 0;
    const deadline = Date.now() + 90_000;
    while (Date.now() < deadline) {
      const current = ((await latest.innerText().catch(() => '')) || '').trim();
      if (current && current === lastText) {
        stable++;
        if (stable >= 3) break;
      } else {
        stable = 0;
        lastText = current;
      }
      await page.waitForTimeout(2000);
    }

    const responseText = (await latest.innerText()).trim();
    console.log('AI Response:', responseText);

    // 9. Assertions
    expect(responseText.length, 'AI response is empty').toBeGreaterThan(0);
    for (const err of ERROR_MESSAGES) {
      expect(responseText, `AI returned error message: ${err}`).not.toContain(err);
    }
  });
});
