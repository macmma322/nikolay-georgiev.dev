import { expect, test } from '@playwright/test';
import mirror from '../../scripts/blueprint-mirror.json' with { type: 'json' };
import catalogue from '../../blueprint/catalogue/capabilities.json' with { type: 'json' };
import { locales, localize } from './routes';

// The Blueprint pages under /open-source: the setup configurator, the
// catalogue filters, the architecture drawing and the CSS-only demos.

const SETUP = '/open-source/setup';

for (const locale of locales) {
  test(`the configurator follows the choices (${locale})`, async ({ page, context, isMobile }) => {
    if (!isMobile) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(localize(SETUP, locale));
    const prompt = page.locator('[data-setup-prompt]');
    await expect(prompt).toContainText(mirror.commit);
    await expect(prompt).toContainText('Claude Code');

    await page.locator('input[name="agent"][value="codex"]').check();
    await page.locator('input[name="os"][value="windows"]').check();
    await page.locator('input[name="scope"][value="existing"]').check();
    await expect(prompt).toContainText('Codex');
    await expect(page.locator('[data-step="clone"] code')).toContainText(mirror.commit);
    await expect(page.locator('[data-step="rules"] code')).toContainText('Test-Path');
    await expect(page.locator('[data-step="verifyCodex"]')).toBeVisible();
    await expect(page.locator('[data-step="verifyClaude"]')).toBeHidden();

    // A personal default has no profiles and no levels; the page says why.
    await page.locator('input[name="scope"][value="personal"]').check();
    await expect(page.locator('.q-profiles')).toHaveAttribute('disabled', '');
    await expect(page.locator('.personal-note')).toBeVisible();

    await page.locator('input[name="lang"][value="bg"]').check();
    await expect(prompt).toHaveAttribute('lang', 'bg');
    await expect(prompt).toContainText('одобрение');

    if (!isMobile) {
      await page.locator('#prompt .bar button[data-copy]').click();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      expect(copied.replaceAll('\r\n', '\n')).toBe(await prompt.locator('code').textContent());
    }
    const download = page.waitForEvent('download');
    await page.locator('[data-setup-download]').click();
    expect((await download).suggestedFilename()).toBe('engineering-blueprint-setup.md');
    expect(errors).toEqual([]);
  });
}

test('the prompt asks first and never loosens a permission', async ({ page }) => {
  await page.goto(SETUP);
  for (const agent of ['claude', 'codex', 'antigravity', 'all']) {
    await page.locator(`input[name="agent"][value="${agent}"]`).check();
    const text = (await page.locator('[data-setup-prompt]').textContent()) ?? '';
    expect(text, agent).toMatch(/approval/i);
    expect(text, agent).toMatch(/do not/i);
    const repos = [...text.matchAll(/github\.com\/[\w-]+\/[\w-]+/g)].map((m) => m[0]);
    expect([...new Set(repos)], agent).toEqual(['github.com/macmma322/engineering-blueprint']);
  }
});

test('choices survive a visit to the personal default', async ({ page }) => {
  await page.goto(SETUP);
  const prompt = page.locator('[data-setup-prompt]');
  await page.locator('input[name="level"][value="standard"]').check();
  await page.locator('input[name="profiles"][value="game"]').check();
  const before = await prompt.textContent();
  await page.locator('input[name="scope"][value="personal"]').check();
  await expect(prompt).not.toHaveText(before!);
  await page.locator('input[name="scope"][value="new"]').check();
  expect(await prompt.textContent()).toBe(before);
});

test('without JavaScript the setup page is complete', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  const page = await context.newPage();
  await page.goto(SETUP);
  await expect(page.locator('[data-setup-prompt]')).toContainText(mirror.commit);
  await expect(page.locator('[data-step="clone"]')).toBeVisible();
  await expect(page.locator('[data-setup-download]')).toBeHidden();
  await page.goto('/open-source/capabilities');
  await expect(page.locator('[data-cap]')).toHaveCount(catalogue.capabilities.length);
  await expect(page.locator('[data-filters]')).toBeHidden();
  await context.close();
});

test('the catalogue filters, counts and opens a linked entry', async ({ page }) => {
  await page.goto('/open-source/capabilities#graphify');
  await expect(page.locator('#graphify')).toHaveAttribute('open', '');

  const rows = page.locator('[data-cap]:not([hidden])');
  await expect(rows).toHaveCount(catalogue.capabilities.length);
  await page.locator('select[name="status"]').selectOption('rejected');
  const rejected = catalogue.capabilities.filter((c) => c.status === 'rejected').length;
  await expect(rows).toHaveCount(rejected);
  await expect(page.locator('[data-count]')).toContainText(String(rejected));

  await page.locator('input[name="q"]').fill('no such tool');
  await expect(page.locator('[data-empty]')).toBeVisible();
  await page.locator('.reset').click();
  await expect(rows).toHaveCount(catalogue.capabilities.length);

  // Private parts are described, never offered.
  await page.locator('select[name="access"]').selectOption('private');
  await expect(rows).toHaveCount(
    catalogue.capabilities.filter((c) => c.install === 'private').length,
  );
  await expect(rows.locator('a')).toHaveCount(0);
});

test('a box in the drawing opens its part', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones get the text list');
  await page.goto('/open-source/architecture');
  await page.locator('#map svg [data-n="mailbox"]').click();
  const part = page.locator('[data-lights~="mailbox"]');
  await expect(part).toHaveAttribute('open', '');
  await expect(part.locator('summary')).toBeFocused();
});

test('the risk picker folds the stages it can skip', async ({ page }) => {
  await page.goto('/open-source/workflows');
  const body = page.locator('.stages .stage p');
  await expect(body.filter({ visible: true })).toHaveCount(15);
  await page.locator('input[name="risk"][value="1"]').check();
  await expect(body.filter({ visible: true })).toHaveCount(
    await page.locator('.stages [data-risk="1"]').count(),
  );
});

test('the relay is labelled as made up and opens one step at a time', async ({ page }) => {
  await page.goto('/open-source/coordination');
  await expect(page.locator('.relay .notice').first()).toContainText('not a recording');
  const relay = page.locator('.relay').first();
  await relay.locator('summary').nth(4).click();
  await expect(relay.locator('details[open]')).toHaveCount(1);
  await expect(relay.locator('details[open] pre')).toBeVisible();
});

test('the Blueprint section shows the real release and links every page', async ({ page }) => {
  await page.goto('/open-source');
  await expect(page.locator('#releases .pins')).toContainText(mirror.commit.slice(0, 7));
  await expect(page.locator('#releases .pins')).toContainText('v2.0.0');
  await expect(page.locator('.access > div')).toHaveCount(3);
  for (const href of await page
    .locator('.guide a')
    .evaluateAll((a) => a.map((x) => x.getAttribute('href')!))) {
    expect((await page.request.get(href)).status(), href).toBe(200);
  }
});
