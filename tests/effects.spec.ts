import { test, expect } from '@playwright/test';

test.describe('pointer effects', () => {
  test('adds the custom cursor on a fine pointer and reacts to controls', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'Touch devices keep the native cursor');

    await page.goto('/');
    const fine = await page.evaluate(
      () => matchMedia('(hover: hover) and (pointer: fine)').matches,
    );
    test.skip(!fine, 'This engine does not report a fine pointer');
    await page.mouse.move(420, 320);
    await expect(page.locator('html')).toHaveClass(/has-cursor/);
    await expect(page.locator('.cursor-ring')).toBeVisible();

    await page.hover('.nav a[href="#projects"]');
    await expect(page.locator('.cursor')).toHaveAttribute('data-state', 'link');

    await page.hover('[data-project="racing"] h3');
    await expect(page.locator('.cursor')).toHaveAttribute('data-state', 'card');

    await page.hover('#contact-name');
    await expect(page.locator('.cursor')).toHaveAttribute('data-state', 'text');
  });

  test('keeps the custom cursor above an open case', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'Touch devices keep the native cursor');

    await page.goto('/');
    const supports = await page.evaluate(() => 'showPopover' in HTMLElement.prototype);
    test.skip(!supports, 'This engine has no Popover API');

    await page.mouse.move(400, 300);
    await page.locator('[data-project="racing"] [data-action="open-case"]').click();
    await expect(page.locator('#case')).toBeVisible();
    await page.mouse.move(600, 400);
    await page.waitForTimeout(300);

    const state = await page.evaluate(() => {
      const cursor = document.querySelector('.cursor');
      const core = document.querySelector('.cursor-ring-core')?.getBoundingClientRect();
      return {
        layer: document.documentElement.classList.contains('has-cursor-layer'),
        open: cursor?.matches(':popover-open') ?? false,
        ring: core ? { x: core.x + core.width / 2, y: core.y + core.height / 2 } : null,
      };
    });

    expect(state.layer).toBe(true);
    expect(state.open).toBe(true);
    expect(state.ring?.x).toBeCloseTo(600, 0);
    expect(state.ring?.y).toBeCloseTo(400, 0);
  });

  test('keeps the native cursor when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.mouse.move(420, 320);

    await expect(page.locator('html')).not.toHaveClass(/has-cursor/);
    await expect(page.locator('.cursor')).toBeHidden();
  });

  test('ticks on a control and stays quiet on a text field', async ({ page }) => {
    await page.addInitScript(() => {
      const state = { clicks: 0 };
      (window as Window & { __ticks?: typeof state }).__ticks = state;
      class Param {
        setValueAtTime() {}
        exponentialRampToValueAtTime() {}
      }
      class Node {
        connect() {
          return this;
        }
      }
      class Oscillator extends Node {
        type = 'sine';
        frequency = new Param();
        start() {}
        stop() {}
      }
      class Gain extends Node {
        gain = new Param();
      }
      class Filter extends Node {
        type = 'lowpass';
        frequency = new Param();
      }
      Object.defineProperty(window, 'AudioContext', {
        configurable: true,
        value: class {
          state = 'running';
          currentTime = 0;
          destination = new Node();
          createGain() {
            return new Gain();
          }
          createBiquadFilter() {
            return new Filter();
          }
          createOscillator() {
            state.clicks += 1;
            return new Oscillator();
          }
          resume() {
            return Promise.resolve();
          }
        },
      });
    });

    await page.goto('/');
    await page.locator('[data-action="theme"]').click();
    const afterClick = await page.evaluate(
      () => (window as Window & { __ticks?: { clicks: number } }).__ticks?.clicks ?? 0,
    );
    expect(afterClick).toBeGreaterThan(0);

    await page.locator('#contact-name').click();
    const afterField = await page.evaluate(
      () => (window as Window & { __ticks?: { clicks: number } }).__ticks?.clicks ?? 0,
    );
    expect(afterField).toBe(afterClick);
  });
});

test.describe('layout', () => {
  test('makes the first card full width on a desktop', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'One desktop engine is enough for a width check');

    await page.goto('/');
    const first = await page.locator('[data-project="racing"]').boundingBox();
    const second = await page.locator('[data-project="finance"]').boundingBox();
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(first!.width).toBeGreaterThan(second!.width * 1.7);

    const shot = await page.locator('[data-project="racing"] .shot').boundingBox();
    const body = await page.locator('[data-project="racing"] .card-body').boundingBox();
    expect(shot).not.toBeNull();
    expect(body).not.toBeNull();
    expect(body!.x).toBeGreaterThan(shot!.x);
  });

  test('keeps the contact form inside the viewport on a phone', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'The phone project owns this check');

    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);

    await page.locator('#contact').scrollIntoViewIfNeeded();
    const box = await page.locator('.form-card').boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width + 1);
  });
});
