// Read-only WebMCP tools (https://webmachinelearning.github.io/webmcp/) for
// browser agents. A progressive enhancement: without document.modelContext
// nothing runs and the site behaves exactly as before. Every tool reads the
// public, build-time /webmcp.json; none writes, signs in or sees visitor data.
// Tool arguments come from an agent and are untrusted: each is checked against
// its schema before use, and results are capped in size.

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
        .map((d) => ({ ...d, text: d.text.slice(0, 300) })),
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
            const result = JSON.stringify(tool.run(input ?? {}, await load(signal)));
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
