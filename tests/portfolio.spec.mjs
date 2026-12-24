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

    // Next.js это React, поэтому под фильтром React пять проектов.
    await page.locator('[data-filter="react"]').click();
    await expect(page.locator('.card[data-project]:not([hidden])')).toHaveCount(5);
    await expect(page.locator('[data-filter-count]')).toHaveText('5 of 7 demos');
    await expect(page.locator('[data-filter="react"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/\?stack=react$/);

    await page.locator('[data-filter="next"]').click();
    await expect(page.locator('.card[data-project]:not([hidden])')).toHaveCount(2);
    await expect(page.locator('[data-filter-count]')).toHaveText('2 of 7 demos');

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

test.describe('stats', () => {
  test('counts demos, tests and years from the page itself', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.stats > div')).toHaveCount(6);
    await expect(page.locator('[data-stat="demos"]')).toHaveText('7');
    await expect(page.locator('[data-stat="tests"]')).toHaveText('856');
    await expect(page.locator('[data-stat="years"]')).toHaveText(/^\d+\+$/);
  });

  test('fills live numbers from the github api', async ({ page }) => {
    await page.route('**/github.json', (route) =>
      route.fulfill({ json: { repos: 18, stars: 10 } })
    );

    await page.goto('/');
    await expect(page.locator('[data-live-tile="repos"] dt')).toHaveText('18');
    await expect(page.locator('[data-live-tile="stars"] dt')).toHaveText('10');
    await expect(page.locator('[data-live-tile="repos"] dd')).toHaveText('public repositories');
  });

  test('hides the live tiles when the api is not reachable', async ({ page }) => {
    await page.route('**/github.json', (route) => route.abort());
    await page.goto('/');

    await expect(page.locator('[data-live-tile="repos"]')).toBeHidden();
    await expect(page.locator('[data-live-tile="stars"]')).toBeHidden();
    await expect(page.locator('[data-stat="demos"]')).toHaveText('7');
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

  test('opens from the card itself and not from links inside', async ({ page }) => {
    await page.goto('/');
    const dialog = page.locator('#case');

    await page.locator('[data-project="finance"] h3').click();
    await expect(dialog).toBeVisible();
    await expect(page.locator('#case-title')).toHaveText('Finance Dashboard');
    await page.keyboard.press('Escape');

    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('[data-project="racing"] .btn-primary').click()
    ]);
    await popup.close();
    await expect(dialog).toBeHidden();
  });

  test('pages through the screenshots with buttons, arrows and dots', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-project="racing"] h3').click();

    const shot = page.locator('.case-shot');
    const dots = page.locator('.case-dots button');
    // Первый кадр это превью из карточки, дальше кадры из репозитория.
    await expect(shot).toHaveAttribute('src', '/previews/racing-800.webp');
    await expect(dots).toHaveCount(5);
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await expect(shot).toHaveAttribute('alt', /Night City track/);

    await page.keyboard.press('ArrowRight');
    await expect(shot).toHaveAttribute('src', '/previews/gallery/racing-1.webp');
    await expect(shot).toHaveAttribute('alt', /Coastal Oval/);

    await page.locator('.case-prev').click();
    await expect(shot).toHaveAttribute('src', '/previews/racing-800.webp');

    await dots.nth(4).click();
    await expect(shot).toHaveAttribute('src', '/previews/gallery/racing-4.webp');
    await expect(dots.nth(4)).toHaveAttribute('aria-current', 'true');
  });

  test('keeps the frame and the dialog still on a phone screenshot', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-project="tariffs"] h3').click();

    const media = page.locator('.case-media');
    await expect(page.locator('.case-dots button')).toHaveCount(2);
    // Ждем конец анимации окна: она масштабирует рамку и мешает замеру.
    await page
      .locator('#case')
      .evaluate((node) => Promise.all(node.getAnimations().map((item) => item.finished)));
    const before = await media.boundingBox();

    await page.locator('.case-dots button').last().click();
    await expect(page.locator('.case-shot')).toHaveAttribute(
      'src',
      '/previews/gallery/tariffs-1.webp'
    );

    const after = await media.boundingBox();
    expect(Math.abs(after.height - before.height)).toBeLessThan(2);
    expect(after.width / after.height).toBeCloseTo(16 / 10, 1);
  });

  test('starts every gallery with the card preview and never repeats it', async ({ page }) => {
    await page.goto('/');
    const keys = ['racing', 'finance', 'desk', 'withdraw', 'catalog', 'todo', 'tariffs'];

    for (const key of keys) {
      await page.locator(`[data-project="${key}"] h3`).click();
      const shot = page.locator('.case-shot');
      await expect(shot).toHaveAttribute('src', `/previews/${key}-800.webp`);

      const dots = page.locator('.case-dots button');
      const frames = await dots.count();
      const sources = [];
      for (let index = 0; index < frames; index += 1) {
        await dots.nth(index).click();
        sources.push(await shot.getAttribute('src'));
      }
      expect(new Set(sources).size).toBe(frames);
      await page.keyboard.press('Escape');
      await expect(page.locator('#case')).toBeHidden();
    }
  });

  test('keeps the contact block still when the email is copied', async ({
    page,
    context,
    browserName
  }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are only exposed in Chromium');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    const metrics = () =>
      page.evaluate(() => {
        const contact = document.querySelector('#contact').getBoundingClientRect();
        const status = document.querySelector('.copy-status').getBoundingClientRect();
        return {
          statusTop: Math.round(status.top - contact.top),
          statusHeight: Math.round(status.height),
          contactHeight: Math.round(contact.height),
        };
      });

    const before = await metrics();
    await page.locator('[data-action="copy-email"]').click();
    await expect(page.locator('.copy-status')).toHaveText('Email copied');
    expect(await metrics()).toEqual(before);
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

  test('gives every demo its own emblem and keeps the barbell for fitness', async ({ page }) => {
    await page.goto('/');

    const emblems = await page.evaluate(() =>
      [...document.querySelectorAll('.card .emblem')].map((node) => node.innerHTML.trim())
    );
    expect(emblems).toHaveLength(7);
    expect(new Set(emblems).size).toBe(7);
    await expect(page.locator('[data-project="tariffs"] .emblem use')).toHaveAttribute(
      'href',
      '#emblem'
    );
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
