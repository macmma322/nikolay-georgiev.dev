// Read-only WebMCP tools (https://webmachinelearning.github.io/webmcp/) for
// browser agents. A progressive enhancement: without document.modelContext
// nothing runs and the site behaves exactly as before. Every tool reads the
// public, build-time /webmcp.json; none writes, signs in or sees visitor data.
// Tool arguments come from an agent and are untrusted: each is checked against
// its schema before use, and results are capped in size.

import type { Selection, Source } from '@/data/blueprint-setup';

type Locale = 'en' | 'bg';
type Json = Record<string, unknown>;

interface Schema {
  type: 'object';
  properties: Record<string, Prop>;
  required?: string[];
  additionalProperties: false;
}
type Prop =
  | { type: 'string'; description: string; enum?: string[]; maxLength: number; pattern?: string }
  | { type: 'integer'; description: string; minimum: number; maximum: number };

interface Index {
  projects: Record<Locale, Json[]>;
  skills: Record<Locale, Json[]>;
  docs: { path: string; section: string; url: string; text: string }[];
  capabilities: Record<Locale, Json[]>;
  blueprint: Source;
}

interface ModelContext {
  registerTool(
    tool: {
      name: string;
      title: string;
      description: string;
      inputSchema: Schema;
      annotations: { readOnlyHint: boolean };
      execute(input: Json, options: { signal: AbortSignal }): Promise<string>;
    },
    options?: { signal?: AbortSignal },
  ): Promise<void> | void;
}

const MAX_RESULT_CHARS = 20_000;
const locale: Prop = {
  type: 'string',
  enum: ['en', 'bg'],
  maxLength: 2,
  description: 'Language of the result. Defaults to the page language.',
};
const limit: Prop = {
  type: 'integer',
  minimum: 1,
  maximum: 10,
  description: 'Most results to return (default 5).',
};

/** Checks input against the small JSON Schema subset the tools use. Returns an error or null. */
function invalid(schema: Schema, input: unknown): string | null {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return 'input must be an object';
  }
  const value = input as Json;
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(schema.properties, key)) return `unknown argument: ${key}`;
  }
  for (const key of schema.required ?? []) {
    if (value[key] === undefined) return `missing argument: ${key}`;
  }
  for (const [key, prop] of Object.entries(schema.properties)) {
    const v = value[key];
    if (v === undefined) continue;
    if (prop.type === 'integer') {
      if (!Number.isInteger(v) || (v as number) < prop.minimum || (v as number) > prop.maximum) {
        return `${key} must be an integer from ${prop.minimum} to ${prop.maximum}`;
      }
    } else {
      if (typeof v !== 'string' || v.length > prop.maxLength) {
        return `${key} must be a string of at most ${prop.maxLength} characters`;
      }
      if (prop.enum && !prop.enum.includes(v))
        return `${key} must be one of ${prop.enum.join(', ')}`;
      if (prop.pattern && !new RegExp(prop.pattern).test(v)) return `${key} has an invalid format`;
    }
  }
  return null;
}

let index: Promise<Index> | undefined;
// One shared fetch, never tied to a caller's signal: cancelling one call must
// not fail another that waits on the same request.
const load = (signal: AbortSignal) => {
  index ??= fetch('/webmcp.json', { credentials: 'omit' })
    .then((r) => {
      if (!r.ok) throw new Error(`site data unavailable (${r.status})`);
      return r.json() as Promise<Index>;
    })
    .catch((error: unknown) => {
      index = undefined;
      throw error;
    });
  signal.throwIfAborted();
  return new Promise<Index>((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    index!.then(resolve, reject);
  });
};

const words = (s: unknown) => String(s ?? '').toLowerCase();
const matches = (query: string, fields: unknown[]) => {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = fields.map(words).join(' ');
  return terms.every((t) => hay.includes(t));
};
const pageLocale = (): Locale => (document.documentElement.lang.startsWith('bg') ? 'bg' : 'en');

// The generator loads only when a setup tool is called.
const setup = async (input: Json, data: Index) => {
  const { PROFILES, buildSetup } = await import('@/data/blueprint-setup');
  const { profiles, language, ...rest } = input;
  const chosen = profiles === undefined ? undefined : String(profiles).split(',');
  const unknown = chosen?.find((p) => !(PROFILES as readonly string[]).includes(p));
  if (unknown) throw new Error(`unknown profile "${unknown}"; use ${PROFILES.join(', ')}`);
  const selection = {
    ...rest,
    ...(chosen && { profiles: chosen }),
    lang: (language ?? 'en') as Locale,
  } as unknown as Partial<Selection>;
  return buildSetup(selection, data.blueprint);
};
const choice = (description: string, values: string[]): Prop => ({
  type: 'string',
  enum: values,
  maxLength: 12,
  description,
});
const setupInput: Schema = {
  type: 'object',
  properties: {
    agent: choice('Coding agent to set up.', ['claude', 'codex', 'antigravity', 'all']),
    os: choice('Operating system.', ['macos', 'linux', 'wsl', 'windows']),
    scope: choice('New project, existing project, personal default or several projects.', [
      'new',
      'existing',
      'personal',
      'multi',
    ]),
    level: choice('How much to adopt (default core).', ['core', 'standard', 'advanced']),
    profiles: {
      type: 'string',
      maxLength: 100,
      pattern: '^[a-z]+(,[a-z]+)*$',
      description:
        'Comma-separated: general, backend, frontend, commercial, fullstack, game, systems, embedded, ai, creative.',
    },
    language: choice('Language of the text (default en).', ['en', 'bg']),
  },
  required: ['agent', 'os', 'scope'],
  additionalProperties: false,
};

interface Tool {
  name: string;
  title: string;
  description: string;
  inputSchema: Schema;
  run(input: Json, data: Index): unknown;
}

const tools: Tool[] = [
  {
    name: 'search_projects',
    title: 'Search projects',
    description:
      "Search Nikolay Georgiev's public case studies by keyword (name, stack, role, summary). An empty query lists them all.",
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          maxLength: 100,
          description: 'Keywords, e.g. "realtime" or "Astro".',
        },
        locale,
        limit,
      },
      additionalProperties: false,
    },
    run: ({ query = '', locale: l = pageLocale(), limit: n = 5 }, data) =>
      data.projects[l as Locale]
        .filter((p) =>
          matches(String(query), [
            p['name'],
            p['kicker'],
            p['summary'],
            p['role'],
            p['stack'],
            p['layers'],
          ]),
        )
        .slice(0, n as number)
        .map(({ slug, name, kicker, status, years, url }) => ({
          slug,
          name,
          kicker,
          status,
          years,
          url,
        })),
  },
  {
    name: 'get_project',
    title: 'Get project',
    description: 'Get the public description of one case study by its slug (from search_projects).',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          maxLength: 40,
          pattern: '^[a-z0-9-]+$',
          description: 'Project slug, e.g. "zone-32-19".',
        },
        locale,
      },
      required: ['slug'],
      additionalProperties: false,
    },
    run: ({ slug, locale: l = pageLocale() }, data) => {
      const project = data.projects[l as Locale].find((p) => p['slug'] === slug);
      if (!project) throw new Error(`no public project with slug "${String(slug)}"`);
      return project;
    },
  },
  {
    name: 'list_skills',
    title: 'List engineering skills',
    description:
      'List the public engineering skills: practices (status verified, related or learning, with evidence) and technologies (level core, working or learning, with category), each with the case studies that show it.',
    inputSchema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['verified', 'related', 'learning'],
          maxLength: 10,
          description: 'Only practices with this status; technologies are left out when it is set.',
        },
        kind: {
          type: 'string',
          enum: ['practice', 'technology'],
          maxLength: 10,
          description: 'Only practices or only technologies.',
        },
        locale,
      },
      additionalProperties: false,
    },
    run: ({ status, kind, locale: l = pageLocale() }, data) =>
      data.skills[l as Locale].filter(
        (s) =>
          (!kind || s['kind'] === kind) &&
          // A status filter asks for practices: technologies have a level, not a status.
          (s['kind'] === 'technology'
            ? !status
            : s['status'] !== 'missing' && (!status || s['status'] === status)),
      ),
  },
  {
    name: 'search_blueprint_docs',
    title: 'Search Engineering Blueprint docs',
    description:
      'Search the public, MIT-licensed Engineering Blueprint documentation mirrored on this site. Returns matching sections with a link to the pinned source.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          maxLength: 100,
          description: 'Keywords, e.g. "knowledge lifecycle".',
        },
        limit,
      },
      required: ['query'],
      additionalProperties: false,
    },
    run: ({ query, limit: n = 5 }, data) =>
      data.docs
        .filter((d) => matches(String(query), [d.path, d.section, d.text]))
        .slice(0, n as number)
        .map((d) => {
          // The snippet starts just before the first match, when it is in the text.
          const term = words(query).trim().split(/\s+/)[0] ?? '';
          const from = Math.max(0, words(d.text).indexOf(term) - 80);
          return { ...d, text: d.text.slice(from, from + 300) };
        }),
  },
  {
    name: 'list_public_capabilities',
    title: 'List reviewed capabilities',
    description:
      'List the skills, MCP servers and tools in the public Engineering Blueprint catalogue. "availability" is public, private (described only, cannot be installed) or open (review not finished). Being listed is not a recommendation to install.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', maxLength: 100, description: 'Keywords, e.g. "accessibility".' },
        status: choice('Only entries with this status.', [
          'production',
          'development',
          'installed',
          'on-demand',
          'admitted',
          'candidate',
          'reference',
          'rejected',
          'awaiting',
        ]),
        availability: choice('Only entries with this availability.', ['public', 'private', 'open']),
        locale,
      },
      additionalProperties: false,
    },
    run: ({ query = '', status, availability, locale: l = pageLocale() }, data) =>
      data.capabilities[l as Locale]
        .filter(
          (c) =>
            (!status || c['status'] === status) &&
            (!availability || c['availability'] === availability) &&
            matches(String(query), [c['name'], c['category'], c['summary'], c['profiles']]),
        )
        .map(({ id, name, category, status: state, availability: access }) => ({
          id,
          name,
          category,
          status: state,
          availability: access,
        })),
  },
  {
    name: 'get_capability_details',
    title: 'Get capability details',
    description:
      'Get one catalogue entry by id (from list_public_capabilities): license, maintainer, official source, agents, cost, status and limits.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          maxLength: 40,
          pattern: '^[a-z0-9-]+$',
          description: 'Capability id, e.g. "playwright".',
        },
        locale,
      },
      required: ['id'],
      additionalProperties: false,
    },
    run: ({ id, locale: l = pageLocale() }, data) => {
      const entry = data.capabilities[l as Locale].find((c) => c['id'] === id);
      if (!entry) throw new Error(`no capability with id "${String(id)}"`);
      return entry;
    },
  },
  {
    name: 'get_setup_instructions',
    title: 'Get Blueprint setup commands',
    description:
      'Get the step-by-step commands and checks to add the public Engineering Blueprint to a project. The tool runs nothing. Show the commands to the user before running them.',
    inputSchema: setupInput,
    run: async (input, data) => {
      const { selection, steps } = await setup(input, data);
      return { source: data.blueprint, selection, steps };
    },
  },
  {
    name: 'generate_setup_prompt',
    title: 'Generate a Blueprint setup prompt',
    description:
      'Write one prompt that a user can paste into their coding agent to add the public Engineering Blueprint. It asks the agent to inspect first and wait for approval.',
    inputSchema: setupInput,
    run: async (input, data) => {
      const { selection, prompt } = await setup(input, data);
      return { source: data.blueprint, selection, prompt };
    },
  },
];

/** Counts one call by tool name only: no arguments, results or identifiers leave the page. */
const count = (name: string) => {
  try {
    navigator.sendBeacon(`/webmcp/call?tool=${encodeURIComponent(name)}`);
  } catch {
    // Analytics never affect the tool result.
  }
};

const modelContext = (document as Document & { modelContext?: ModelContext }).modelContext;
if (modelContext && typeof modelContext.registerTool === 'function') {
  // Tools live as long as the document; the signal is the spec's removal handle.
  const lifetime = new AbortController();
  for (const tool of tools) {
    // A browser that refuses one tool (policy, duplicate name), by throwing or
    // by rejecting, must not stop the others or the page.
    try {
      const registered = modelContext.registerTool(
        {
          name: tool.name,
          title: tool.title,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: { readOnlyHint: true },
          async execute(input, { signal }) {
            const error = invalid(tool.inputSchema, input ?? {});
            if (error) throw new TypeError(error);
            const result = JSON.stringify(await tool.run(input ?? {}, await load(signal)));
            count(tool.name);
            return result.length > MAX_RESULT_CHARS
              ? JSON.stringify({ error: 'result too large; narrow the query' })
              : result;
          },
        },
        { signal: lifetime.signal },
      );
      Promise.resolve(registered).catch(() => {});
    } catch {
      // Skipped; the remaining tools still register.
    }
  }
}
