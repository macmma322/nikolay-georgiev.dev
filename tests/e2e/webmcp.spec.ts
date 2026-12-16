import { expect, test, type Page } from '@playwright/test';

// Tool contracts for src/scripts/webmcp.ts. Browsers with WebMCP are still
// behind a flag or origin trial, so a stand-in document.modelContext records
// what the page registers; the tests then call each tool as an agent would.

const EXPECTED = [
  'search_projects',
  'get_project',
  'list_skills',
  'search_blueprint_docs',
  'list_public_capabilities',
  'get_capability_details',
  'get_setup_instructions',
  'generate_setup_prompt',
];

async function withModelContext(page: Page, path = '/') {
  await page.addInitScript(() => {
    const tools: Record<string, unknown>[] = [];
    Object.defineProperty(document, 'modelContext', {
      value: {
        registerTool: (tool: Record<string, unknown>) => (tools.push(tool), Promise.resolve()),
      },
    });
    (window as unknown as { __tools: unknown }).__tools = tools;
  });
  await page.goto(path);
  await page.waitForFunction(
    () => (window as unknown as { __tools: unknown[] }).__tools.length > 0,
  );
}

const call = (page: Page, name: string, input: unknown) =>
  page.evaluate(
    async ([n, i]) => {
      const tools = (window as unknown as { __tools: { name: string; execute: Function }[] })
        .__tools;
      const tool = tools.find((t) => t.name === n)!;
      try {
        return { ok: JSON.parse(await tool.execute(i, { signal: new AbortController().signal })) };
      } catch (e) {
        return { error: String((e as Error).message) };
      }
    },
    [name, input] as const,
  );

test('registers only the eight read-only tools, with closed input schemas', async ({ page }) => {
  await withModelContext(page);
  const tools = await page.evaluate(() =>
    (window as unknown as { __tools: Record<string, any>[] }).__tools.map((t) => ({
      name: t.name,
      readOnly: t.annotations?.readOnlyHint,
      closed: t.inputSchema?.additionalProperties === false,
      described: typeof t.description === 'string' && t.description.length > 20,
    })),
  );
  expect(tools.map((t) => t.name)).toEqual(EXPECTED);
  for (const t of tools) expect(t).toMatchObject({ readOnly: true, closed: true, described: true });
});

test('tools return public data in the page language', async ({ page }) => {
  await withModelContext(page, '/bg');
  const all = await call(page, 'search_projects', { limit: 10 });
  expect(all.ok.length).toBeGreaterThan(3);
  expect(all.ok[0].url).toContain('/bg/work/');

  const one = await call(page, 'get_project', { slug: all.ok[0].slug, locale: 'en' });
  expect(one.ok.url).not.toContain('/bg/');
  expect(one.ok.stack.length).toBeGreaterThan(0);

  const skills = await call(page, 'list_skills', { status: 'verified', kind: 'practice' });
  expect(skills.ok.length).toBeGreaterThan(0);
  expect(skills.ok.every((s: { status: string }) => s.status === 'verified')).toBe(true);
  const byStatus = await call(page, 'list_skills', { status: 'verified' });
  expect(byStatus.ok.every((s: { kind: string }) => s.kind === 'practice')).toBe(true);
  const techs = await call(page, 'list_skills', { kind: 'technology' });
  expect(techs.ok.map((t: { name: string }) => t.name)).toContain('TypeScript');

  const docs = await call(page, 'search_blueprint_docs', { query: 'knowledge', limit: 3 });
  expect(docs.ok.length).toBeGreaterThan(0);
  for (const d of docs.ok) {
    // The match may sit past the returned snippet; path and section are never cut.
    expect(`${d.path} ${d.section} ${d.text}`.toLowerCase()).toContain('knowledge');
  }
  expect(docs.ok[0].url).toMatch(
    /^https:\/\/github\.com\/macmma322\/engineering-blueprint\/blob\/[0-9a-f]{40}\//,
  );
});

test('capability and setup tools answer from the public catalogue and generator', async ({
  page,
}) => {
  await withModelContext(page, '/open-source/setup');
  const list = await call(page, 'list_public_capabilities', {});
  expect(list.ok.length).toBeGreaterThan(50);
  const hidden = await call(page, 'list_public_capabilities', { availability: 'private' });
  expect(hidden.ok.length).toBeGreaterThan(0);

  const one = await call(page, 'get_capability_details', { id: hidden.ok[0].id });
  // A private part is described, never offered: no source and nothing to install.
  expect(one.ok).toMatchObject({ availability: 'private', install: 'private', url: null });
  expect((await call(page, 'get_capability_details', { id: 'nope' })).error).toMatch(
    /no capability/,
  );

  const input = { agent: 'codex', os: 'windows', scope: 'new' };
  const steps = await call(page, 'get_setup_instructions', input);
  expect(steps.ok.steps.some((s: { kind: string }) => s.kind === 'powershell')).toBe(true);
  expect(steps.ok.steps.some((s: { kind: string }) => s.kind === 'sh')).toBe(false);
  const prompt = await call(page, 'generate_setup_prompt', { ...input, profiles: 'backend,ai' });
  expect(prompt.ok.prompt).toContain(prompt.ok.source.commit);
  expect(prompt.ok.selection.profiles).toEqual(['backend', 'ai']);
  expect((await call(page, 'generate_setup_prompt', { ...input, profiles: 'nope' })).error).toMatch(
    /unknown profile/,
  );
});

test('untrusted arguments are rejected before any work', async ({ page }) => {
  await withModelContext(page);
  const fetched: string[] = [];
  page.on('request', (r) => r.url().includes('/webmcp.json') && fetched.push(r.url()));
  const cases: [string, unknown, RegExp][] = [
    ['get_project', {}, /missing argument: slug/],
    ['get_project', { slug: '../../etc' }, /invalid format/],
    ['search_projects', { query: 'x'.repeat(101) }, /at most 100/],
    ['search_projects', { limit: 1000 }, /from 1 to 10/],
    ['search_projects', { locale: 'de' }, /one of en, bg/],
    ['list_skills', { status: 'missing' }, /one of verified/],
    ['search_blueprint_docs', { query: 'a', extra: 1 }, /unknown argument: extra/],
    ['search_blueprint_docs', 'not an object', /must be an object/],
    ['get_capability_details', { id: '../x' }, /invalid format/],
    ['get_setup_instructions', { agent: 'claude', os: 'macos' }, /missing argument: scope/],
    ['generate_setup_prompt', { agent: 'cursor', os: 'macos', scope: 'new' }, /one of claude/],
    ['search_projects', { toString: 'x' }, /unknown argument: toString/],
    ['search_projects', { constructor: 'x' }, /unknown argument: constructor/],
  ];
  for (const [name, input, message] of cases) {
    expect((await call(page, name, input)).error, `${name} ${JSON.stringify(input)}`).toMatch(
      message,
    );
  }
  expect(fetched, 'invalid calls must not load the tool data').toEqual([]);
  // A well-formed call for a missing project does load it, then says so.
  expect((await call(page, 'get_project', { slug: 'nope' })).error).toMatch(/no public project/);
});

test('without WebMCP the page loads no tool data and logs no errors', async ({ page }) => {
  const errors: string[] = [];
  const fetched: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => r.url().includes('webmcp') && fetched.push(r.url()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
  expect(fetched).toEqual([]);
});

test('search reaches text deep inside long blueprint sections', async ({ page }) => {
  await withModelContext(page);
  const docs = await call(page, 'search_blueprint_docs', { query: 'playwright' });
  expect(docs.ok.length).toBeGreaterThan(0);
  expect(docs.ok.every((d: { text: string }) => d.text.length <= 300)).toBe(true);
});

test('cancelling one call does not fail another waiting on the same data', async ({ page }) => {
  await withModelContext(page);
  const result = await page.evaluate(async () => {
    const tools = (window as unknown as { __tools: { name: string; execute: Function }[] }).__tools;
    const tool = tools.find((t) => t.name === 'list_skills')!;
    const first = new AbortController();
    const a = tool.execute({}, { signal: first.signal });
    const b = tool.execute({}, { signal: new AbortController().signal });
    first.abort();
    const [ra, rb] = await Promise.allSettled([a, b]);
    return { a: ra.status, b: rb.status };
  });
  expect(result).toEqual({ a: 'rejected', b: 'fulfilled' });
});
