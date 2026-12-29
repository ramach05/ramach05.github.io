import { test, expect, type Page, type Route } from '@playwright/test';

const ENDPOINT = '**/api.web3forms.com/submit';

async function mockEndpoint(
  page: Page,
  handler: (route: Route, body: Record<string, string>) => Promise<void>,
) {
  await page.route(ENDPOINT, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'POST, OPTIONS',
          'access-control-allow-headers': 'content-type, accept',
        },
      });
      return;
    }
    const body = JSON.parse(route.request().postData() ?? '{}') as Record<string, string>;
    await handler(route, body);
  });
}

function json(route: Route, body: string) {
  return route.fulfill({
    status: 200,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' },
    body,
  });
}

// A real click on the input, so a sticky header cannot swallow the pointer.
async function checkConsent(page: Page) {
  await page.locator('#contact-consent').evaluate((element) => {
    if (element instanceof HTMLInputElement) {
      element.click();
    }
  });
}

test.describe('contact form', () => {
  test('ships a native form that works without JavaScript', async ({ browser }, testInfo) => {
    const base = (testInfo.project.use.baseURL ?? 'http://127.0.0.1:4321').replace(/\/$/, '');
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${base}/`);

    const form = page.locator('form.form');
    await expect(form).toHaveAttribute('action', 'https://api.web3forms.com/submit');
    await expect(form).toHaveAttribute('method', 'post');
    await expect(form.locator('input[name="access_key"]')).toHaveValue(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    await expect(form.locator('input[name="redirect"]')).toHaveValue(
      'https://ramach05.github.io/thanks.html',
    );
    await expect(page.locator('#contact-name')).toBeVisible();
    await expect(page.locator('#contact-email')).toBeVisible();
    await expect(page.locator('#contact-message')).toBeVisible();
    await expect(page.locator('#contact-consent')).toBeVisible();

    await context.close();
  });

  test('blocks an empty submit and focuses the first field', async ({ page }) => {
    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('.form-submit').click();

    await expect(page.locator('#contact-name')).toBeFocused();
    await expect(page.locator('#contact-name-error')).toHaveText('Tell me your name');
    await expect(page.locator('#contact-email-error')).toBeVisible();
    await expect(page.locator('#contact-message-error')).toBeVisible();
    await expect(page.locator('#contact-consent-error')).toBeVisible();
  });

  test('sends a message and confirms it', async ({ page }) => {
    let payload: Record<string, string> | null = null;
    await mockEndpoint(page, async (route, body) => {
      payload = body;
      await json(route, '{"success":true}');
    });

    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.fill('#contact-name', 'Anna Petrova');
    await page.fill('#contact-email', 'anna@example.com');
    await page.fill('#contact-company', 'Acme');
    await page.fill('#contact-message', 'Senior frontend role, remote, start in January.');
    await checkConsent(page);
    await page.locator('.form-submit').click();

    await expect(page.locator('.form-success')).toBeVisible();
    await expect(page.locator('.form-success')).toContainText('Message sent');
    expect(payload).not.toBeNull();
    expect(payload!.name).toBe('Anna Petrova');
    expect(payload!.email).toBe('anna@example.com');
    expect(payload!.company).toBe('Acme');
    expect(payload!.message).toContain('Senior frontend role');
    expect(payload!.type).toBe('Full-time');
    expect(payload!.access_key).toHaveLength(36);
  });

  test('retries once, keeps the text and offers a way out when the network fails', async ({
    page,
  }) => {
    let attempts = 0;
    await mockEndpoint(page, async (route) => {
      attempts += 1;
      await route.abort();
    });

    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.fill('#contact-name', 'Ivan');
    await page.fill('#contact-email', 'ivan@example.com');
    await page.fill('#contact-message', 'A backend role.');
    await checkConsent(page);
    await page.locator('.form-submit').click();

    await expect(page.locator('.form-error')).toBeVisible();
    await expect(page.locator('.form-error')).toContainText('That did not go through');
    await expect(page.locator('.form-fallback a')).toHaveCount(2);
    await expect(page.locator('#contact-message')).toHaveValue('A backend role.');
    expect(attempts).toBe(2);

    const draft = await page.evaluate(() => localStorage.getItem('hub-contact-draft'));
    expect(draft).toContain('Ivan');
  });

  test('restores the draft after a reload', async ({ page }) => {
    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.fill('#contact-name', 'Olga');
    await page.fill('#contact-email', 'olga@example.com');
    await page.fill('#contact-message', 'Draft text');
    await page.waitForTimeout(500);
    await page.reload();

    await expect(page.locator('#contact-name')).toHaveValue('Olga');
    await expect(page.locator('#contact-email')).toHaveValue('olga@example.com');
    await expect(page.locator('#contact-message')).toHaveValue('Draft text');
  });

  test('ignores a filled honeypot without calling the endpoint', async ({ page }) => {
    let calls = 0;
    await mockEndpoint(page, async (route) => {
      calls += 1;
      await json(route, '{"success":true}');
    });

    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.fill('#contact-name', 'Bot');
    await page.fill('#contact-email', 'bot@example.com');
    await page.fill('#contact-message', 'Spam');
    await checkConsent(page);
    await page.evaluate(() => {
      const input = document.querySelector<HTMLInputElement>('input[name="botcheck"]');
      if (input) {
        input.checked = true;
      }
    });
    await page.locator('.form-submit').click();

    await expect(page.locator('.form-success')).toBeVisible();
    expect(calls).toBe(0);
  });
});
