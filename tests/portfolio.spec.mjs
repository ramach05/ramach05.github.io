import { test, expect } from '@playwright/test';

test.describe('theme and language', () => {
  test('theme follows the system until the visitor picks one', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.locator('[data-action="theme"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('language control leads to the russian page', async ({ page }) => {
    await page.goto('/');

    const control = page.locator('.tools .control');
    await expect(control).toHaveAttribute('href', '/ru/');
    await expect(control).toHaveAttribute('hreflang', 'ru');
    await expect(control.locator('span')).toHaveText('Русский');
  });
});

test.describe('project filter', () => {
  test('narrows the grid, counts the result and syncs with the URL', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.card[data-project]')).toHaveCount(7);

    await page.locator('[data-filter="react"]').click();
    await expect(page.locator('.card[data-project]:not([hidden])')).toHaveCount(3);
    await expect(page.locator('[data-filter-count]')).toHaveText('3 of 7 demos');
    await expect(page.locator('[data-filter="react"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/\?stack=react$/);

    await page.locator('[data-filter="all"]').click();
    await expect(page.locator('.card[data-project]:not([hidden])')).toHaveCount(7);
    await expect(page).toHaveURL(/\/$/);
  });

  test('restores the filter from the query string', async ({ page }) => {
    await page.goto('/?stack=vue');
    await expect(page.locator('.card[data-project]:not([hidden])')).toHaveCount(1);
    await expect(page.locator('.card[data-project]:not([hidden])')).toHaveAttribute(
      'data-project',
      'desk'
    );
    await expect(page.locator('[data-filter="vue"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-filter-count]')).toHaveText('1 of 7 demos');
  });
});

test.describe('case dialog', () => {
  test('opens with project content, locks the page and returns focus on Escape', async ({
    page
  }) => {
    await page.goto('/');
    const trigger = page.locator('[data-project="racing"] [data-action="open-case"]');
    const dialog = page.locator('#case');

    await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(page.locator('#case-title')).toHaveText('3D Web Racing Platform');
    await expect(dialog.locator('[data-case="points"] li')).toHaveCount(3);
    await expect(dialog.locator('[data-case="demo"]')).toHaveAttribute(
      'href',
      '/3D-WEB-Racing-Platform/'
    );
    await expect(page.locator('html')).toHaveClass(/is-locked/);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/is-locked/);
  });

  test('closes on a click outside the window', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-project="desk"] [data-action="open-case"]').click();

    const dialog = page.locator('#case');
    await expect(dialog).toBeVisible();

    await page.mouse.click(4, 4);
    await expect(dialog).toBeHidden();
  });

  test('hides the tests row when a demo has no suite', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-project="tariffs"] [data-action="open-case"]').click();

    const row = page.locator('#case [data-case="tests"]').locator('..');
    await expect(row).toBeHidden();
    await expect(page.locator('#case-title')).toHaveText('Fitness Club Tariffs');
  });
});

test.describe('content and metadata', () => {
  test('copies the email to the clipboard', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are only exposed in Chromium');

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await page.locator('[data-action="copy-email"]').click();

    await expect(page.locator('[data-copy-status]')).toHaveText('Email copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'mrroman6552@gmail.com'
    );
  });

  test('keeps one h1 and gives every link and button a name', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);

    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll('a, button')]
        .filter((element) => !element.textContent.trim() && !element.getAttribute('aria-label'))
        .map((element) => element.outerHTML.slice(0, 80))
    );
    expect(unnamed).toEqual([]);
  });

  test('fits the viewport and describes every preview', async ({ page }) => {
    await page.goto('/');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);

    const previews = page.locator('.shot img');
    await expect(previews).toHaveCount(7);
    await expect(previews.first()).toHaveAttribute('alt', /track in the 3D racer/);
    await expect(previews.first()).toHaveAttribute('width', '800');
    await expect(previews.first()).toHaveAttribute('loading', 'lazy');
  });

  test('shows content with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    await expect(page.locator('.card').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('#contact')).toBeVisible();
  });

  test('renders without JavaScript', async ({ browser }, testInfo) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(testInfo.project.use.baseURL);

    await expect(page.locator('.card')).toHaveCount(7);
    await expect(page.locator('.card').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-action="open-case"]').first()).toBeHidden();

    await context.close();
  });

  test('404 page sends the visitor back', async ({ page }) => {
    await page.goto('/404.html');
    await expect(page.locator('.code')).toHaveText('404');
    await expect(page.locator('.back')).toHaveAttribute('href', 'https://ramach05.github.io/');
  });
});
