import { test, expect } from '@playwright/test';

const ORDER = ['racing', 'finance', 'desk', 'buyer', 'todo', 'withdraw', 'catalog', 'tariffs'];

test.describe('static pages', () => {
  test('ships the english page with content in HTML', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();
    const html = await response.text();

    expect(html).toContain('<html lang="en"');
    expect(html).toContain('<title>Roman Kovalenko — Senior Fullstack Engineer</title>');
    expect(html).toContain('Live demos');
    expect(html).toContain('How I work');
    expect(html).toContain('3D Web Racing Platform');
    expect(html).toContain('Fitness Club Tariffs');
    expect(html).toContain('action="https://api.web3forms.com/submit"');
    expect(html).toContain('name="access_key"');

    const cards = [...html.matchAll(/data-project="([a-z]+)"/g)].map((match) => match[1]);
    expect(cards).toEqual(ORDER);
  });

  test('ships the russian page with content, no noindex and the right lang', async ({
    request
  }) => {
    const response = await request.get('/ru/');
    expect(response.ok()).toBeTruthy();
    const html = await response.text();

    expect(html).toContain('<html lang="ru"');
    expect(html).toContain('<title>Roman Kovalenko — Senior фулстек-инженер</title>');
    expect(html).toContain('Живые демо');
    expect(html).toContain('3D Web Racing Platform');
    expect(html).toContain('Принципы');
    expect(html).toMatch(/Расскажите\s+о\s+задаче/);
    expect(html).not.toContain('name="robots"');
    expect(html).toContain('<link rel="canonical" href="https://ramach05.github.io/ru/" />');

    const cards = [...html.matchAll(/data-project="([a-z]+)"/g)].map((match) => match[1]);
    expect(cards).toEqual(ORDER);
  });

  test('ships the page copy in HTML, not only in the bundle', async ({ request }) => {
    const html = await (await request.get('/')).text();

    expect(html).toContain('The client is generated from the API contract');
    expect(html).toContain('Open to senior frontend and fullstack roles');
    expect(html).toContain('mrroman6552@gmail.com');
  });

  test('ships the last step of the no-js form', async ({ request }) => {
    const response = await request.get('/thanks.html');
    expect(response.ok()).toBeTruthy();
    const html = await response.text();

    expect(html).toContain('Message sent');
    expect(html).toContain('Заявка ушла');
    expect(html).toContain('content="noindex"');
  });
});
