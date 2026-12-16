import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
  NODE_H,
  NODE_W,
  dependents,
  layout,
  shortestPath,
  type DemoGraph,
} from '../../src/lib/knowledge-graph';
import { localize, locales } from './routes';

const raw = readFileSync(
  new URL('../../src/data/knowledge-graph-demo.json', import.meta.url),
  'utf8',
);
const graph = JSON.parse(raw) as DemoGraph;
const PAGE = '/open-source/knowledge-graph';

/**
 * The demo ships sample data in a public repository: nothing in it may point
 * at a private repository, a machine, a person or a secret. Only these
 * repositories of the owner are public.
 */
const PUBLIC_REPOS = ['nikolay-georgiev.dev', 'engineering-blueprint', 'malrynth'];
const FORBIDDEN: [RegExp, string][] = [
  [/[A-Za-z]:\\/, 'Windows path'],
  [/(^|[\s"'(])\/(Users|home|root)\//, 'home directory path'],
  [/[\w.+-]+@[\w-]+\.[\w.-]+/, 'email address'],
  [/\b(localhost|127\.0\.0\.1)\b|\.(local|internal|lan)\b|\b\d{1,3}(\.\d{1,3}){3}\b/, 'host name'],
  [/device[_-]?id|session[_-]?id|transcript/i, 'device or session identifier'],
  [/-----BEGIN|\bgh[pousr]_|\bsk-|\bAKIA[0-9A-Z]{16}|api[_-]?key\s*[:=]/i, 'secret'],
  [
    /zone|caelora|ussx|ussone|contract-studio|j\.?a\.?r\.?v\.?i\.?s|stemini|kobait/i,
    'private project',
  ],
  [/personal-knowledge|engineering-environment/i, 'private repository'],
];
const leaks = (text: string) => [
  ...FORBIDDEN.filter(([re]) => re.test(text)).map(([, what]) => what),
  ...[...text.matchAll(/github\.com\/[\w-]+\/([\w.-]+)/g)]
    .map((m) => m[1]!.replace(/\.git$/, ''))
    .filter((repo) => !PUBLIC_REPOS.includes(repo))
    .map((repo) => `non-public repository ${repo}`),
];

test('the shipped sample has no private names, paths, hosts, ids or secrets', () => {
  expect(leaks(raw)).toEqual([]);
  expect(graph.illustrative_only).toBe(true);
});

test('the confidentiality check catches what it guards against', () => {
  for (const bad of [
    'C:\\Users\\me',
    '/Users/me/x',
    'me@example.com',
    'box.local',
    'device_id',
    'Caelora',
    'KObait',
    'J.A.R.V.I.S',
    'contract-studio',
    'https://github.com/macmma322/secret-repo',
  ])
    expect(leaks(bad), bad).not.toEqual([]);
});

test('layout is deterministic and no two nodes overlap', () => {
  const a = layout(graph.nodes, graph.edges);
  expect(layout(graph.nodes, graph.edges)).toEqual(a);
  for (const [i, n] of a.nodes.entries())
    for (const m of a.nodes.slice(i + 1))
      expect(
        Math.abs(n.x - m.x) >= NODE_W || Math.abs(n.y - m.y) >= NODE_H,
        `${n.id} / ${m.id}`,
      ).toBe(true);
  // Every edge points forward, from a lower rank to a higher one.
  const rank = new Map(a.nodes.map((n) => [n.id, n.rank]));
  for (const e of graph.edges) expect(rank.get(e.source)!).toBeLessThan(rank.get(e.target)!);
});

test('impact and path answer from the edges', () => {
  expect(dependents('security_preflight', graph.edges).sort()).toEqual(
    [
      'adapter_claude',
      'adapter_codex',
      'adapter_gemini',
      'cli_entrypoint',
      'durable_records',
      'graph_runner',
      'safe_git_sync',
      'session_lifecycle',
    ].sort(),
  );
  expect(dependents('adapter_codex', graph.edges)).toEqual([]);
  const hops = shortestPath('adapter_gemini', 'schema_validator', graph.edges)!;
  expect(hops.map((h) => h.to)).toEqual(['cli_entrypoint', 'graph_runner', 'schema_validator']);
  // Against the edge direction: one adapter to another through the CLI.
  const back = shortestPath('adapter_claude', 'adapter_codex', graph.edges)!;
  expect(back.map((h) => h.forward)).toEqual([true, false]);
});

for (const locale of locales) {
  test.describe(`knowledge graph (${locale})`, () => {
    test('labels the data as an illustrative sample and leaks nothing', async ({ page }) => {
      await page.goto(localize(PAGE, locale));
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.sample strong')).toHaveText(
        locale === 'en'
          ? 'Illustrative sample data, not a live private graph.'
          : 'Илюстративни примерни данни, а не реален частен граф.',
      );
      const main = page.locator('main');
      expect(leaks(await main.evaluate((el) => el.textContent ?? ''))).toEqual([]);
      expect(leaks(await main.evaluate((el) => el.innerHTML))).toEqual([]);
      await expect(
        main.locator('a[href="https://github.com/macmma322/engineering-blueprint"]'),
      ).toBeVisible();
    });

    test('the text version lists every node and edge, grouped by type', async ({ page }) => {
      await page.goto(localize(PAGE, locale));
      const text = page.locator('.text');
      await expect(text.locator('tbody th[scope="row"]')).toHaveCount(graph.nodes.length);
      const kinds = new Set(graph.nodes.map((n) => n.kind)).size;
      const relations = new Set(graph.edges.map((e) => e.relation)).size;
      await expect(text.locator('table caption')).toHaveCount(kinds + relations);
      await expect(text.locator('tbody tr')).toHaveCount(graph.nodes.length + graph.edges.length);
    });

    test('has the topic sections and links the published template', async ({ page }) => {
      await page.goto(localize(PAGE, locale));
      for (const id of ['parts', 'lifecycle', 'sessions', 'capabilities'])
        await expect(page.locator(`#${id} li.part`)).toHaveCount(id === 'parts' ? 5 : 3);
      await expect(page.locator('#template ol.steps li')).toHaveCount(4);
      await expect(
        page.locator(
          'main a[href^="https://github.com/macmma322/engineering-blueprint/tree/"][href$="/modules/knowledge-template"]',
        ),
      ).toBeVisible();
    });

    test('is linked from the Open source page', async ({ page }) => {
      await page.goto(localize('/open-source', locale));
      // Once in the guide, once in its own section.
      await expect(page.locator(`a[href="${localize(PAGE, locale)}"]`).first()).toBeVisible();
    });

    test('select, impact, path, filter and Escape all work by keyboard', async ({ page }) => {
      await page.goto(localize(PAGE, locale));
      const kg = page.locator('[data-kg]');
      await kg.scrollIntoViewIfNeeded();
      await expect(kg).toHaveAttribute('data-ready', '');
      const status = kg.locator('[data-kg-status]');

      const graphBtn = kg.locator('button[data-kg-node="graph_runner"]');
      await graphBtn.focus();
      await page.keyboard.press('Enter');
      await expect(graphBtn).toHaveAttribute('aria-pressed', 'true');
      await expect(kg.locator('[data-kg-detail="graph_runner"]')).toBeVisible();
      await expect(status).toContainText('ks/graph.py');
      await expect(status).toContainText('4');
      // Neighbours are marked in the list as well as in the drawing.
      await expect(kg.locator('button[data-kg-node="cli_entrypoint"]')).toHaveAttribute(
        'data-lit',
        '',
      );
      await expect(kg.locator('svg [data-kg-node="cli_entrypoint"]')).toHaveClass(/is-lit/);

      await kg.locator('input[data-kg-mode][value="impact"]').check();
      await expect(status).toContainText('5');
      await expect(kg.locator('button[data-kg-node="adapter_gemini"]')).toHaveAttribute(
        'data-lit',
        '',
      );
      await expect(kg.locator('button[data-kg-node="schema_validator"]')).not.toHaveAttribute(
        'data-lit',
      );

      await kg.locator('[data-kg-end="from"]').selectOption('adapter_gemini');
      await kg.locator('[data-kg-end="to"]').selectOption('schema_validator');
      await expect(kg.locator('[data-kg-path-list] li')).toHaveCount(3);
      await expect(status).toContainText('3');

      await page.keyboard.press('Escape');
      await expect(kg.locator('[data-kg-path-out]')).toBeHidden();
      await expect(kg).not.toHaveAttribute('data-active');

      await kg.locator('[data-kg-q]').fill('schemas');
      await expect(kg.locator('li[data-kg-item]:visible')).toHaveCount(1);
      await expect(status).toContainText(locale === 'en' ? '1 of 10' : '1 от 10');
    });

    test('works as a static drawing and text without JavaScript', async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(localize(PAGE, locale));
      await expect(page.locator('[data-kg] .controls')).toBeHidden();
      await expect(page.locator('[data-kg] .panel')).toBeHidden();
      await expect(page.locator('[data-kg] svg [data-kg-node]')).toHaveCount(graph.nodes.length);
      await expect(page.locator('[data-kg] .text tbody tr').first()).toBeVisible();
      await context.close();
    });
  });
}

test('the behaviour loads lazily and only on this page', async ({ page }) => {
  const chunks: string[] = [];
  page.on('request', (r) => {
    if (/\/_astro\/knowledge-graph\.[\w-]+\.js$/.test(r.url())) chunks.push(r.url());
  });
  await page.goto('/open-source');
  await page.goto('/');
  expect(chunks).toEqual([]);
  await page.goto(PAGE);
  await page.locator('[data-kg]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-kg]')).toHaveAttribute('data-ready', '');
  expect(chunks).toHaveLength(1);
});

test('no Content Security Policy violation while using the demo', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      (window as unknown as { __csp: string[] }).__csp.push(
        `${e.violatedDirective} ${e.blockedURI}`,
      ),
    );
  });
  await page.goto(PAGE);
  await page.locator('[data-kg]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-kg]')).toHaveAttribute('data-ready', '');
  await page.locator('button[data-kg-node="durable_records"]').click();
  expect(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp)).toEqual([]);
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  // The site keeps a short colour or opacity fade for state changes under
  // reduced motion (base.css); nothing in the demo may move or loop.
  test('nothing moves: no animations, no transform transitions', async ({ page }) => {
    await page.goto(PAGE);
    const kg = page.locator('[data-kg]');
    await kg.scrollIntoViewIfNeeded();
    await expect(kg).toHaveAttribute('data-ready', '');
    await page.locator('button[data-kg-node="graph_runner"]').click();
    const moving = await kg.evaluate((root) =>
      [root, ...root.querySelectorAll('*')].flatMap((el) => {
        const style = getComputedStyle(el);
        const props = style.transitionProperty.split(',').map((p) => p.trim());
        return [
          // The short state fades are CSSTransitions; anything else would move.
          ...el
            .getAnimations()
            .filter((a) => !('transitionProperty' in a))
            .map(() => `animation on ${el.tagName}`),
          ...(props.some((p) => p === 'all' || p.includes('transform'))
            ? [`transform transition on ${el.tagName}`]
            : []),
        ];
      }),
    );
    expect(moving).toEqual([]);
  });
});
