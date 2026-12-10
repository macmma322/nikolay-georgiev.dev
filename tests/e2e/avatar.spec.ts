import { expect, test, type Page } from '@playwright/test';

const actor = 'canvas.avatar-drawing';
// Continuity across an exit: the same filmed frame, or the neighbouring one when a frame
// timer already queued lands as the exit begins. A restart would jump the film instead.
function expectContinuous(before: string | null, after: string | null) {
  expect(before).not.toBeNull();
  expect(after).not.toBeNull();
  expect(
    Math.abs(Number(after) - Number(before)),
    `frame ${before} -> ${after}`,
  ).toBeLessThanOrEqual(1);
}
async function center(page: Page, selector: string) {
  await page
    .locator(selector)
    .first()
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
}

test('hero walks, plants its feet and settles into the registered standing pose', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Small screens choose an eligible section cameo.');
  await page.goto('/');
  const hero = page.locator('[data-avatar-anchor="hero"] canvas');
  await expect(hero).toHaveAttribute('data-state', /^walk-/);
  await expect(hero).toHaveAttribute('data-state', 'idle', { timeout: 8000 });
  await expect(page.locator(actor)).toHaveCount(1);
});

test('card contact holds across languages and hands ownership back to the street', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The elbow needs clearance beside a card.');
  for (const path of ['/', '/bg']) {
    await page.goto(path);
    const anchor = page.locator('[data-avatar-anchor="jarvis"]');
    await center(page, '[data-avatar-anchor="jarvis"]');
    await expect(anchor.locator('canvas')).toHaveAttribute('data-state', 'lean');
    const delta = await anchor.evaluate((el) => {
      const a = el.getBoundingClientRect(),
        p = el.parentElement!.querySelector('svg')!.getBoundingClientRect();
      return Math.hypot(a.left + a.width * 0.89 - p.left, a.top + a.height * 0.29 - p.top);
    });
    expect(delta).toBeLessThan(3);
    await expect(anchor.locator('canvas')).toHaveAttribute('data-state', 'phone');
    await center(page, '[data-stage]');
    await expect(page.locator(actor)).toHaveCount(0);
    await expect(page.locator('[data-me]')).toBeVisible();
  }
});

test('character switch persists, reduced motion and disabled JavaScript leave content usable', async ({
  page,
  browser,
}) => {
  await page.goto('/');
  const toggle = page.locator('[data-avatar-toggle]');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.goto('/bg/lab');
  await expect(toggle).toHaveAccessibleName('Движение на героя');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator(actor)).toHaveCount(0);
  await toggle.click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(toggle).toBeDisabled();
  await expect(page.locator(actor)).toHaveCount(0);
  const context = await browser.newContext({ javaScriptEnabled: false });
  const still = await context.newPage();
  await still.goto(new URL('/work/caelora', page.url()).href);
  await expect(still.getByRole('heading', { name: 'Caelora', exact: true })).toBeVisible();
  await expect(still.locator('[data-me]')).toBeVisible();
  await expect(still.locator('[data-avatar-toggle]')).toBeHidden();
  await context.close();
});

test('the seated drawing is attached to the card and leaves its case study usable', async ({
  page,
}) => {
  await page.goto('/');
  const a = page.locator('[data-avatar-anchor="caelora"]');
  await center(page, '[data-avatar-anchor="caelora"]');
  await expect(a.locator('canvas')).toBeVisible();
  const error = await a.evaluate((el) => {
    const r = el.getBoundingClientRect(),
      plate = el.parentElement!.querySelector('svg')!.getBoundingClientRect();
    return Math.abs(r.top + r.height * 0.625 - plate.top);
  });
  expect(error).toBeLessThan(3);
  await page.locator('#chapter-caelora a').click();
  await expect(page).toHaveURL(/\/work\/caelora\/?$/);
});

test('the circuit inspection sends a local contact into the running lab pad', async ({ page }) => {
  await page.goto('/');
  const field = page.locator('circuit-field[data-place="avatar-pad"]');
  await field.evaluate((el) =>
    el.addEventListener('avatar-contact', (event) => {
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail;
      const rect = el.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)
        el.setAttribute('data-test-contact', 'inside');
    }),
  );
  await center(page, '[data-avatar-anchor="lab"]');
  await expect(field).toHaveAttribute('data-test-contact', 'inside');
  await expect(field).toHaveAttribute('data-running', '');
});

test('headphone Easter egg is dismissible, finite and respects the revisit cooldown', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.05;
  });
  await page.goto('/bg');
  const a = page.locator('[data-avatar-anchor="caelora"]');
  await center(page, '[data-avatar-anchor="caelora"]');
  const sprite = a.locator('canvas');
  await expect(sprite).toHaveAttribute('data-state', 'interact');
  const bubble = a.getByRole('button', { name: /Само още една долина/ });
  await expect(bubble).toBeVisible();
  await bubble.click();
  await expect(bubble).toHaveCount(0);
  await expect(sprite).toHaveAttribute('data-state', 'phone');
  await center(page, '[data-stage]');
  await center(page, '[data-avatar-anchor="caelora"]');
  await expect(sprite).toBeVisible();
  await expect(a.locator('.avatar-remark')).toHaveCount(0);
});

test('workstation and phone cameos leave page controls reachable', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The illustrated desk is restricted to safe margins.');
  for (const path of ['/lab', '/bg/setup', '/contact']) {
    await page.goto(path);
    const target = path === '/contact' ? '[data-avatar-anchor="contact"]' : '[data-pose="typing"]';
    await center(page, target);
    await expect(page.locator(target + ' canvas').first()).toBeVisible();
    await expect(page.locator(target).first()).toHaveCSS('pointer-events', 'none');
    await expect(page.locator('main h1')).toBeVisible();
  }
});
test('resizing a leaning scene releases the corner when there is no side clearance', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'This starts from the wide layout.');
  await page.goto('/bg');
  await center(page, '[data-avatar-anchor="jarvis"]');
  const lean = page.locator('[data-avatar-anchor="jarvis"]');
  await expect(lean.locator('canvas')).toBeVisible();
  await page.setViewportSize({ width: 320, height: 720 });
  await expect(lean).toBeHidden();
  await expect(lean.locator('canvas')).toHaveCount(0);
  await center(page, '[data-avatar-anchor="caelora"]');
  await expect(page.locator('[data-avatar-anchor="caelora"] canvas')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('missing artwork leaves the plate usable and the footer portrait available', async ({
  page,
}) => {
  await page.route('**/avatar/*.webp', (route) => route.abort());
  await page.goto('/');
  await center(page, '[data-avatar-anchor="caelora"]');
  await expect(page.locator('#chapter-caelora a')).toBeVisible();
  await page.locator('#chapter-caelora a').click();
  await expect(page).toHaveURL(/\/work\/caelora\/?$/);
  await center(page, '[data-stage]');
  await expect(page.locator('[data-me]')).toBeVisible();
  await expect(page.locator(actor)).toHaveCount(0);
});

test('header boundary hysteresis, spatial occlusion, graceful exit and scroll reversal preserve frame continuity', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Desktop header boundary and hysteresis progression.');
  await page.goto('/');
  const anchor = page.locator('[data-avatar-anchor="caelora"]');
  const runtime = page.locator('avatar-runtime');
  await center(page, '[data-avatar-anchor="caelora"]');
  const canvas = anchor.locator('canvas');
  await expect(canvas).toBeVisible();
  await expect(runtime).toHaveAttribute('data-lifecycle', 'active', { timeout: 3000 });
  await expect(canvas).toHaveAttribute('data-settled', 'true', { timeout: 7000 });

  // 1. Scroll so the top of the avatar passes slightly behind the sticky header (within hysteresis retention).
  await page.evaluate(() => {
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    const el = document.querySelector('[data-avatar-anchor="caelora"]')!.getBoundingClientRect();
    // Place top 20px behind headerBottom while >70% remains visible below the header.
    window.scrollBy({ top: el.top - (header.bottom - 20), behavior: 'instant' });
  });
  await page.waitForTimeout(80);
  // Avatar remains active (no abrupt disappearance) and header stays clickable above it.
  await expect(canvas).toBeVisible();
  await expect(runtime).toHaveAttribute('data-lifecycle', 'active');
  const headerControlsRemainTop = await page.evaluate(() => {
    const brand = document.querySelector<HTMLElement>('.site-header .brand')!;
    const r = brand.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && (hit === brand || brand.contains(hit));
  });
  expect(headerControlsRemainTop).toBe(true);

  // 2 & 3. Scroll further so <44% of the avatar remains below the header (entering 'exiting'),
  // then reverse scroll mid-exit back into the recovery zone within the exit window.
  const midExitSnapshot = await page.evaluate(async () => {
    const rt = document.querySelector('avatar-runtime')!;
    const cv = document.querySelector('[data-avatar-anchor="caelora"] canvas')!;
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    const anchorEl = document.querySelector<HTMLElement>('[data-avatar-anchor="caelora"]')!;
    const el = anchorEl.getBoundingClientRect();
    const targetTop = header.bottom - el.height * 0.75;
    // The idle loop may have moved on since the cameo settled; continuity is about
    // the frame on screen when the exit starts.
    const frameBefore = cv.getAttribute('data-frame');

    const observed = await new Promise<{
      lifecycleDuringExit: string | null;
      exitDir: string | null;
    }>((resolve) => {
      const timeout = window.setTimeout(() => {
        mo.disconnect();
        resolve({
          lifecycleDuringExit: rt.getAttribute('data-lifecycle'),
          exitDir: cv.getAttribute('data-exit-dir'),
        });
      }, 1500);
      const mo = new MutationObserver(() => {
        const lc = rt.getAttribute('data-lifecycle');
        if (lc === 'exiting') {
          window.clearTimeout(timeout);
          mo.disconnect();
          resolve({
            lifecycleDuringExit: lc,
            exitDir: cv.getAttribute('data-exit-dir'),
          });
        }
      });
      mo.observe(rt, { attributes: true, attributeFilter: ['data-lifecycle'] });
      window.scrollBy({ top: el.top - targetTop, behavior: 'instant' });
    });

    // Reverse scroll mid-exit before the 220ms exit timer completes.
    let frameAfter: string | null = null;
    const lifecycleAfterReverse = await new Promise<string | null>((resolve) => {
      const settle = (lc: string | null) => {
        frameAfter = cv.getAttribute('data-frame');
        resolve(lc);
      };
      const timeout = window.setTimeout(() => {
        mo.disconnect();
        settle(rt.getAttribute('data-lifecycle'));
      }, 1500);
      const mo = new MutationObserver(() => {
        const lc = rt.getAttribute('data-lifecycle');
        if (lc === 'entering' || lc === 'active') {
          window.clearTimeout(timeout);
          mo.disconnect();
          settle(lc);
        }
      });
      mo.observe(rt, { attributes: true, attributeFilter: ['data-lifecycle'] });
      anchorEl.scrollIntoView({ block: 'center', behavior: 'instant' });
    });

    return {
      lifecycleDuringExit: observed.lifecycleDuringExit,
      exitDir: observed.exitDir,
      lifecycleAfterReverse,
      frameBefore,
      frameAfter,
    };
  });
  expect(midExitSnapshot.lifecycleDuringExit).toBe('exiting');
  expect(midExitSnapshot.exitDir).toBe('up');
  expect(['entering', 'active']).toContain(midExitSnapshot.lifecycleAfterReverse);
  await expect(runtime).toHaveAttribute('data-lifecycle', 'active', { timeout: 5000 });
  await expect(canvas).toBeVisible();
  expectContinuous(midExitSnapshot.frameBefore, midExitSnapshot.frameAfter);
  await expect(page.locator(actor)).toHaveCount(1);

  // 4. Allow full exit to complete to 'hidden', then scroll backward and verify immediate saved-frame restoration.
  // Both are measured inside the page: 'exiting' lasts about 220ms, which a polling
  // assertion can miss on a loaded runner, and the restore claim is about the page's own
  // timing, not how fast the test can look.
  const exit = await page.evaluate(
    () =>
      new Promise<{ seen: string[]; frame: string | null }>((resolve) => {
        const rt = document.querySelector('avatar-runtime')!;
        const frame =
          document
            .querySelector('[data-avatar-anchor="caelora"] canvas')
            ?.getAttribute('data-frame') ?? null;
        const seen: string[] = [];
        const done = () => {
          mo.disconnect();
          resolve({ seen, frame });
        };
        const timeout = window.setTimeout(done, 5000);
        const mo = new MutationObserver(() => {
          const lc = rt.getAttribute('data-lifecycle') ?? '';
          if (seen.at(-1) !== lc) seen.push(lc);
          if (lc === 'hidden') {
            window.clearTimeout(timeout);
            done();
          }
        });
        mo.observe(rt, { attributes: true, attributeFilter: ['data-lifecycle'] });
        const header = document.querySelector('.site-header')!.getBoundingClientRect();
        const el = document
          .querySelector('[data-avatar-anchor="caelora"]')!
          .getBoundingClientRect();
        const targetTop = header.bottom - el.height * 0.78;
        window.scrollBy({ top: el.top - targetTop, behavior: 'instant' });
      }),
  );
  expect(exit.seen).toContain('exiting');
  expect(exit.seen.at(-1)).toBe('hidden');
  await expect(page.locator(actor)).toHaveCount(0);

  // Returning restores the saved frame at once. A fresh visit waits 350ms before the first
  // frame, so the gap between 'entering' and the canvas coming back tells the two apart.
  const restore = await page.evaluate(
    () =>
      new Promise<{ gap: number | null; frame: string | null }>((resolve) => {
        const rt = document.querySelector('avatar-runtime')!;
        const anchorEl = document.querySelector<HTMLElement>('[data-avatar-anchor="caelora"]')!;
        let entering = -1;
        const finish = (gap: number | null) => {
          lifecycle.disconnect();
          children.disconnect();
          resolve({
            gap,
            frame: anchorEl.querySelector('canvas')?.getAttribute('data-frame') ?? null,
          });
        };
        const timeout = window.setTimeout(() => finish(null), 5000);
        const lifecycle = new MutationObserver(() => {
          if (entering < 0 && rt.getAttribute('data-lifecycle') === 'entering')
            entering = performance.now();
        });
        const children = new MutationObserver(() => {
          if (entering >= 0 && anchorEl.querySelector('canvas')) {
            window.clearTimeout(timeout);
            finish(performance.now() - entering);
          }
        });
        lifecycle.observe(rt, { attributes: true, attributeFilter: ['data-lifecycle'] });
        children.observe(anchorEl, { childList: true });
        anchorEl.scrollIntoView({ block: 'center', behavior: 'instant' });
      }),
  );
  expect(restore.gap, 'the canvas came back').not.toBeNull();
  expect(restore.gap!).toBeLessThan(300);
  expectContinuous(exit.frame, restore.frame);
  await expect(canvas).toBeVisible();
  await expect(runtime).toHaveAttribute('data-lifecycle', 'active', { timeout: 5000 });
});
