import { expect, test, type Page } from '@playwright/test';

const actor = 'canvas.avatar-drawing';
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
  // Use the sprite path so contact timing does not depend on software WebGL.
  await page.addInitScript(() => localStorage.setItem('nikolay.runtime.quality', 'balanced'));
  await page.goto('/');
  const field = page.locator('circuit-field[data-place="avatar-pad"]');
  const lab = '[data-avatar-anchor="lab"]';
  await field.evaluate((el) =>
    el.addEventListener('avatar-contact', (event) => {
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail;
      const rect = el.getBoundingClientRect();
      if (
        el.hasAttribute('data-running') &&
        x >= rect.left &&
        x <= rect.right &&
        y >= rect.top &&
        y <= rect.bottom
      ) {
        el.setAttribute('data-test-contact', 'inside');
      }
    }),
  );
  await center(page, lab);
  // The avatar has to load its artwork before the inspection starts.
  await expect(page.locator(lab).locator('canvas')).toBeVisible({ timeout: 15_000 });
  await expect(field).toHaveAttribute('data-test-contact', 'inside', { timeout: 8_000 });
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

// Every claim below is observed inside the page, at the moment it happens, so the
// test holds on a loaded runner: the exit is a 220ms state, and the sit pose keeps
// playing an ambient loop, so a frame read a few hundred ms later can have moved on.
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
  await expect(canvas).toBeVisible({ timeout: 10000 });
  await expect(runtime).toHaveAttribute('data-lifecycle', 'active', { timeout: 5000 });
  await expect(canvas).toHaveAttribute('data-settled', 'true', { timeout: 10000 });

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
  // The frame is read as the exit starts and again as the recovery starts: the film
  // pauses while exiting, so the two must match.
  const reversal = await page.evaluate(async () => {
    const rt = document.querySelector('avatar-runtime')!;
    const anchorEl = document.querySelector<HTMLElement>('[data-avatar-anchor="caelora"]')!;
    const frame = () => anchorEl.querySelector('canvas')?.dataset['frame'] ?? null;
    const state = () => anchorEl.querySelector('canvas')?.dataset['state'] ?? null;
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    const el = anchorEl.getBoundingClientRect();
    const until = (wanted: string[], act: () => void) =>
      new Promise<string | null>((resolve) => {
        const timeout = window.setTimeout(() => {
          mo.disconnect();
          resolve(rt.getAttribute('data-lifecycle'));
        }, 5000);
        const mo = new MutationObserver(() => {
          const lc = rt.getAttribute('data-lifecycle');
          if (lc && wanted.includes(lc)) {
            window.clearTimeout(timeout);
            mo.disconnect();
            resolve(lc);
          }
        });
        mo.observe(rt, { attributes: true, attributeFilter: ['data-lifecycle'] });
        act();
      });
    const lifecycleDuringExit = await until(['exiting'], () =>
      window.scrollBy({ top: el.top - (header.bottom - el.height * 0.75), behavior: 'instant' }),
    );
    const exitDir = anchorEl.querySelector('canvas')?.dataset['exitDir'] ?? null;
    const atExit = { frame: frame(), state: state() };
    // The scroll is synchronous, but Chromium can delay its next animation frame past the
    // exit deadline. Hold new frame callbacks to reproduce that ordering.
    const requestFrame = window.requestAnimationFrame;
    const cancelFrame = window.cancelAnimationFrame;
    const heldFrames = new Map<number, FrameRequestCallback>();
    let nextFrame = -1;
    window.requestAnimationFrame = (callback) => {
      const id = nextFrame--;
      heldFrames.set(id, callback);
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      if (!heldFrames.delete(id)) cancelFrame(id);
    };
    try {
      const lifecycleAfterReverse = await until(['entering', 'active', 'hidden'], () =>
        anchorEl.scrollIntoView({ block: 'center', behavior: 'instant' }),
      );
      return {
        lifecycleDuringExit,
        exitDir,
        lifecycleAfterReverse,
        atExit,
        atRecovery: { frame: frame(), state: state() },
      };
    } finally {
      window.requestAnimationFrame = requestFrame;
      window.cancelAnimationFrame = cancelFrame;
      for (const callback of heldFrames.values()) requestFrame(callback);
    }
  });
  expect(reversal.lifecycleDuringExit).toBe('exiting');
  expect(reversal.exitDir).toBe('up');
  expect(['entering', 'active']).toContain(reversal.lifecycleAfterReverse);
  expect(reversal.atExit.frame).not.toBeNull();
  expect(reversal.atRecovery).toEqual(reversal.atExit);
  await expect(runtime).toHaveAttribute('data-lifecycle', 'active', { timeout: 3000 });
  await expect(canvas).toBeVisible();
  await expect(page.locator(actor)).toHaveCount(1);

  // 4. Allow full exit to complete to 'hidden', then scroll backward and verify the
  // saved frame comes back at once. "At once" is measured from the moment the cameo
  // starts entering to the moment its canvas is attached: a saved anchor attaches in
  // the same task (only microtasks between), a fresh one waits a 350ms timer. That
  // gap does not depend on how loaded the runner is; the time to react to a scroll does.
  const exit = await page.evaluate(async () => {
    const rt = document.querySelector('avatar-runtime')!;
    const anchorEl = document.querySelector<HTMLElement>('[data-avatar-anchor="caelora"]')!;
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    const el = anchorEl.getBoundingClientRect();
    const seen: string[] = [];
    let frameAtExit: string | null = null;
    await new Promise<void>((resolve) => {
      const timeout = window.setTimeout(() => {
        mo.disconnect();
        resolve();
      }, 5000);
      const mo = new MutationObserver(() => {
        const lc = rt.getAttribute('data-lifecycle')!;
        if (seen.at(-1) !== lc) seen.push(lc);
        if (lc === 'exiting' && frameAtExit === null)
          frameAtExit = anchorEl.querySelector('canvas')?.dataset['frame'] ?? null;
        if (lc === 'hidden') {
          window.clearTimeout(timeout);
          mo.disconnect();
          resolve();
        }
      });
      mo.observe(rt, { attributes: true, attributeFilter: ['data-lifecycle'] });
      window.scrollBy({ top: el.top - (header.bottom - el.height * 0.78), behavior: 'instant' });
    });
    return { seen, frameAtExit };
  });
  expect(exit.seen).toEqual(['exiting', 'hidden']);
  expect(exit.frameAtExit).not.toBeNull();
  await expect(page.locator(actor)).toHaveCount(0);

  const restore = await page.evaluate(async () => {
    const rt = document.querySelector('avatar-runtime')!;
    const anchorEl = document.querySelector<HTMLElement>('[data-avatar-anchor="caelora"]')!;
    return new Promise<{ gapMs: number; frame: string | null } | null>((resolve) => {
      let enteringAt = -1;
      const timeout = window.setTimeout(() => {
        mo.disconnect();
        resolve(null);
      }, 5000);
      const mo = new MutationObserver((records) => {
        const now = performance.now();
        if (enteringAt < 0 && rt.getAttribute('data-lifecycle') === 'entering') enteringAt = now;
        const attached = records.some(
          (r) => r.target === anchorEl && [...r.addedNodes].some((n) => n.nodeName === 'CANVAS'),
        );
        if (attached && enteringAt >= 0) {
          window.clearTimeout(timeout);
          mo.disconnect();
          resolve({
            gapMs: now - enteringAt,
            frame: anchorEl.querySelector('canvas')?.dataset['frame'] ?? null,
          });
        }
      });
      mo.observe(rt, { attributes: true, attributeFilter: ['data-lifecycle'] });
      mo.observe(anchorEl, { childList: true });
      anchorEl.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  });
  expect(restore).not.toBeNull();
  // No 350ms blank gap: the saved frame is attached as soon as the cameo enters.
  expect(restore!.gapMs).toBeLessThan(100);
  expect(restore!.frame).toBe(exit.frameAtExit);
  await expect(canvas).toBeVisible();
  await expect(runtime).toHaveAttribute('data-lifecycle', 'active', { timeout: 3000 });
});
