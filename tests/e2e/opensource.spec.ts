import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { localize, locales } from './routes';

// The blueprint is published three ways (rendered page, download, copy) from
// one file; all three must carry exactly that file.
const source = readFileSync(new URL('../../blueprint/CLAUDE.md', import.meta.url), 'utf8');
const mirror = JSON.parse(
  readFileSync(new URL('../../scripts/blueprint-mirror.json', import.meta.url), 'utf8'),
) as { commit: string; files: Record<string, string> };
const shortSha = mirror.commit.slice(0, 7);

test('the download is the blueprint file, byte for byte', async ({ request }) => {
  const response = await request.get('/open-source/CLAUDE.md');
  expect(response.status()).toBe(200);
  expect(await response.text()).toBe(source);
});

test('the license is the MIT License', async ({ request }) => {
  const response = await request.get('/open-source/LICENSE.txt');
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('MIT License');
});

for (const locale of locales) {
  test.describe(`open source (${locale})`, () => {
    test('KObait credits keep their attribution but name no modules', async ({ page }) => {
      await page.goto(localize('/open-source', locale));
      const text = await page.locator('main').innerText();
      expect(text).not.toMatch(/GPS|TinyGPS|gyro|гироскоп|жироскоп/i);
      expect(text).toContain('Mikal Hart');
      await expect(page.locator('main a[href*="TinyGPSPlus"]')).toHaveCount(0);
    });

    test('the KObait case study names no sensor modules', async ({ page }) => {
      await page.goto(localize('/work/kobait', locale));
      // The diagram's text and its text alternative, the credits and the copy.
      const text = await page.locator('main').evaluate((el) => el.textContent ?? '');
      expect(text).not.toMatch(/GPS|TinyGPS|gyro|гироскоп|жироскоп/i);
      await expect(page.getByText(locale === 'en' ? 'Sensors' : 'Сензори').first()).toBeAttached();
    });

    test('offers read, download, copy and source', async ({ page }) => {
      await page.goto(localize('/open-source', locale));
      const blueprint = page.locator('#blueprint');
      await expect(
        blueprint.locator(`a[href="${localize('/open-source/blueprint', locale)}"]`),
      ).toBeVisible();
      await expect(blueprint.locator('a[href="/open-source/CLAUDE.md"][download]')).toBeVisible();
      await expect(blueprint.locator('.doc-side > .actions button[data-copy]')).toHaveAttribute(
        'data-copy',
        source,
      );
      await expect(
        blueprint.locator('a[href="https://github.com/macmma322/engineering-blueprint"]'),
      ).toBeVisible();
    });

    test('discovers the V2 guide in its own locale', async ({ page }) => {
      const guide = localize('/open-source/blueprint-v2', locale);
      await page.goto(localize('/open-source', locale));
      const link = page.locator(`#blueprint a[href="${guide}"]`);
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${guide}$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Engineering Blueprint V2');
      await expect(page.locator('article')).toContainText(/98[,\s]689/);
      await expect(page.locator('article')).toContainText(/31[,\s]678/);
      await expect(page.locator('article a[href*="/tree/v2.0.0"]').first()).toBeVisible();
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://nikolay-georgiev.dev${guide}`,
      );
      await expect(page.locator('.toc-list a').first()).toHaveAttribute('href', /^#.+/);

      await page.goto(localize('/open-source/blueprint', locale));
      await expect(page.locator(`main a[href="${guide}"]`)).toBeVisible();
    });

    test('credits link to their upstream projects', async ({ page }) => {
      await page.goto(localize('/open-source', locale));
      const links = page.locator('#credits .credits a[href^="https://"]');
      expect(await links.count()).toBeGreaterThan(20);
    });

    test('the reader renders the English document as the page heading', async ({ page }) => {
      await page.goto(localize('/open-source/blueprint', locale));
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('article[lang="en"] h1')).toContainText('CLAUDE.md');
      await expect(page.locator('.mirror-meta')).toContainText(shortSha);
      expect(await page.locator('.toc-list a[href^="#"]').count()).toBeGreaterThan(5);
      await expect(page.locator('.companion-list a[href*="PROFILES.md"]')).toBeVisible();
      await expect(page.locator('.companion-list a[href*="MANAGERS.md"]')).toBeVisible();
    });

    test('presents framework architecture, pinned revision, boundaries and honest repo licenses', async ({
      page,
    }) => {
      await page.goto(localize('/open-source', locale));
      const blueprintSection = page.locator('#blueprint');
      await expect(blueprintSection).toContainText(shortSha);
      await expect(blueprintSection.locator('.arch-card')).toHaveCount(4);
      await expect(blueprintSection.locator('.bounds-list li')).toHaveCount(3);
      await expect(
        blueprintSection.locator('.companion-links a[href*="MANAGERS.md"]'),
      ).toBeVisible();
      // Malrynth is public without an open-source license and must be labelled honestly.
      const malrynthRow = page.locator('#repositories li.repo', { hasText: 'malrynth' });
      await expect(malrynthRow).toBeVisible();
      await expect(malrynthRow).toContainText(
        locale === 'en' ? 'No license: all rights reserved' : 'Без лиценз: всички права запазени',
      );
    });
  });
}

test('quick start shows the command for the chosen system', async ({ page }) => {
  await page.goto('/open-source');
  const quick = page.locator('fieldset.os');
  const sh = quick.locator('.os-panel[data-os="sh"]');
  const ps = quick.locator('.os-panel[data-os="ps"]');
  await expect(sh).toBeVisible();
  await expect(ps).toBeHidden();
  await quick.getByRole('radio', { name: 'Windows PowerShell' }).check();
  await expect(ps).toBeVisible();
  await expect(sh).toBeHidden();
  // The same commands the public README documents, and neither overwrites a file.
  const readme = readFileSync(new URL('../../blueprint/README.md', import.meta.url), 'utf8');
  for (const panel of [sh, ps]) {
    const command = (await panel.locator('code').textContent()) ?? '';
    expect(readme).toContain(command);
    await expect(panel.locator('button[data-copy]')).toHaveAttribute('data-copy', command);
  }
});

test('the setup guide link follows the page language', async ({ page }) => {
  await page.goto('/bg/open-source');
  await expect(page.locator('a[href$="/SETUP.bg.md"]').first()).toBeVisible();
  await page.goto('/open-source');
  await expect(page.locator('a[href$="/SETUP.md"]').first()).toBeVisible();
});

test('a case study shows its own credits', async ({ page }) => {
  await page.goto('/work/caelora');
  await expect(page.locator('#stack .credits a[href="https://unity.com"]')).toBeVisible();
});
