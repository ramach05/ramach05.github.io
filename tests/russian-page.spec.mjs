import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRu } from '../scripts/build-ru.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test.describe('russian page', () => {
  test('serves russian content without JavaScript', async ({ browser }, testInfo) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${testInfo.project.use.baseURL}/ru/`);

    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page).toHaveTitle('Roman Kovalenko — Senior фулстек-инженер');
    await expect(page.locator('.tagline')).toContainText('переживают прод');
    await expect(page.locator('.nav a[href="#approach"]')).toHaveText('Принципы');
    await expect(page.locator('#experience')).toHaveCount(0);
    await expect(page.locator('[data-filter]').first()).toHaveText('Все');

    await context.close();
  });

  test('links back to the english page and keeps hreflang pairs', async ({ page }) => {
    await page.goto('/ru/');

    await expect(page.locator('.tools .control')).toHaveAttribute('href', '/');
    await expect(page.locator('.tools .control span')).toHaveText('English');

    const alternates = await page.evaluate(() =>
      [...document.querySelectorAll('link[rel="alternate"]')].map((link) => [
        link.getAttribute('hreflang'),
        link.getAttribute('href')
      ])
    );
    expect(alternates).toEqual([
      ['en', 'https://ramach05.github.io/'],
      ['ru', 'https://ramach05.github.io/ru/'],
      ['x-default', 'https://ramach05.github.io/']
    ]);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://ramach05.github.io/ru/'
    );
  });

  test('opens the case study in russian', async ({ page }) => {
    await page.goto('/ru/');
    await page.locator('[data-project="desk"] [data-action="open-case"]').click();

    await expect(page.locator('#case-title')).toHaveText('IT Service Desk');
    await expect(page.locator('[data-case="role"]')).toHaveText(
      'Приложение на Nuxt, API на Nest, e2e'
    );
    await expect(page.locator('.case-shot')).toHaveAttribute('alt', /Очередь заявок/);
    await expect(page.locator('[data-filter-count]')).toHaveText('7 из 7 демо');
  });

  test('keeps the same structure as the english page', async ({ page }) => {
    const count = async (url) => {
      await page.goto(url);
      return page.evaluate(() => {
        const selectors = [
          '.card',
          '.shot',
          '.lead',
          '.cta a',
          '.stats div',
          'section',
          'h2',
          'h3',
          '.job',
          '.fact',
          '.filter',
          '.nav a',
          '.case-meta dd',
          '.tags li',
          '.contact-links a'
        ];
        return Object.fromEntries(
          selectors.map((selector) => [selector, document.querySelectorAll(selector).length])
        );
      });
    };

    expect(await count('/ru/')).toEqual(await count('/'));
  });

  test('stays in sync with the generator', async () => {
    const source = readFileSync(join(root, 'index.html'), 'utf8');
    const generated = readFileSync(join(root, 'ru', 'index.html'), 'utf8');

    expect(generated).toBe(buildRu(source));
  });
});
